import { hasFact, sourceErrors, trustedGeo } from "./evidence.ts";
import { categories, matchesCategory } from "../data/taxonomy.ts";
import type { Context, Entry, Plan, Stop } from "./types";
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
export const money = (n: number) =>
  new Intl.NumberFormat("vi-VN").format(n) + "đ";
export const time = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const searchAliases: [RegExp, string][] = [
  [/\bdi hat\b/g, "karaoke"],
  [/\bca phe\b/g, "cafe"],
  [/\bboardgame\b/g, "board game"],
];
const searchNormalize = (value: string) =>
  searchAliases.reduce(
    (s, [pattern, replacement]) => s.replace(pattern, replacement),
    normalize(value),
  );
const kindSearch = {
  song: "bai hat karaoke",
  game: "tro choi game",
  activity: "hoat dong trai nghiem",
  venue: "dia diem quan",
};
// Chỉ nới một ký tự ở từ dài; từ ngắn và mọi bộ lọc vẫn giữ điều kiện chính xác.
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0,
    j = 0,
    edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length >= b.length) i++;
    if (b.length >= a.length) j++;
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
export function searchEntries(entries: Entry[], query: string) {
  const terms = searchNormalize(query).split(" ").filter(Boolean);
  return entries.filter((e) => {
    if (e.status !== "published") return false;
    const hay = searchNormalize(
      [
        e.title,
        e.summary,
        e.artist,
        e.era,
        e.mode,
        e.area,
        e.address,
        kindSearch[e.kind],
        ...e.tags,
      ].join(" "),
    );
    const words = hay.split(/[^a-z0-9]+/);
    return terms.every(
      (t) =>
        hay.includes(t) || (t.length >= 5 && words.some((w) => oneEdit(t, w))),
    );
  });
}
export function distanceKm(a: [number, number], b: [number, number]) {
  const r = (n: number) => (n * Math.PI) / 180;
  const d =
    Math.sin(r(b[0] - a[0]) / 2) ** 2 +
    Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(d), Math.sqrt(1 - d));
}
export function recommend(entries: Entry[], c: Context) {
  if (
    ![c.people, c.budget, c.minutes, c.age].every(Number.isSafeInteger) ||
    c.people < 1 ||
    c.people > 100 ||
    c.budget < 0 ||
    c.budget > 100000000 ||
    c.minutes < 1 ||
    c.minutes > 1440 ||
    c.age < 0 ||
    c.age > 100
  )
    return [];
  return entries
    .filter(
      (e) =>
        e.status === "published" &&
        e.availability !== "seasonal" &&
        matchesCategory(e, c.categoryId ?? "all") &&
        (e.kind === "venue"
          ? e.verifiedCapacity != null
            ? c.people <= e.verifiedCapacity
            : (c.exploreUnknownCapacity ?? !c.strictBudget)
          : c.people >= e.people[0] && c.people <= e.people[1]) &&
        e.minAge <= c.age &&
        e.duration <= c.minutes &&
        (c.kind === "any" ? e.kind !== "song" : c.kind === e.kind) &&
        (c.space === "any" || e.space === "either" || e.space === c.space) &&
        (c.area === "all" || !e.area || e.area === c.area) &&
        (!c.strictBudget || (e.cost !== null && e.cost[1] <= c.budget)) &&
        (!c.origin ||
          !c.radius ||
          e.kind !== "venue" ||
          (trustedGeo(e) &&
            !!e.point &&
            distanceKm(c.origin, e.point) <= c.radius)),
    )
    .map((e) => {
      const reasons = [
        e.kind === "venue" && e.verifiedCapacity == null
          ? `Chưa xác nhận sức chứa cho ${c.people} người — liên hệ trước`
          : `Hợp nhóm ${c.people} người`,
        e.cost
          ? `Ngân sách dự kiến ${money(e.cost[0])}–${money(e.cost[1])}/người`
          : "Chi phí chưa rõ — hỏi địa điểm trước",
      ];
      let score = 50;
      if (c.mood !== "all" && e.tags.includes(c.mood)) {
        score += 25;
        reasons.push(`Đúng mood ${c.mood}`);
      }
      if (e.space === "indoor") {
        score += 3;
        reasons.push("Trong nhà, có phương án ngày mưa");
      }
      if (e.cost && e.cost[1] <= c.budget) score += 10;
      if (c.origin && e.point && (trustedGeo(e) || c.exploreUnknownCapacity)) {
        const km = distanceKm(c.origin, e.point);
        score += Math.max(0, 10 - km);
        reasons.push(
          `~${km.toFixed(1)} km đường chim bay${trustedGeo(e) ? "" : " tới pin xấp xỉ, chưa xác minh"}`,
        );
      }
      return { entry: e, score, reasons: reasons.slice(0, 3) };
    })
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
}
export function makeStop(e: Entry, start: number): Stop {
  return {
    id: crypto.randomUUID(),
    entryId: e.id,
    title: e.title,
    start,
    duration: e.duration,
    cost: e.cost,
    note: "",
  };
}
export function totals(p: Plan) {
  return p.stops.reduce(
    (a, s) =>
      s.cost
        ? {
            ...a,
            min: a.min + s.cost[0] * p.people,
            max: a.max + s.cost[1] * p.people,
          }
        : { ...a, unknown: a.unknown + 1 },
    { min: 0, max: 0, unknown: 0 },
  );
}
export function planErrors(p: Plan) {
  if (!validPlan(p))
    return [
      "Lịch trình có ngày hẹn hoặc số liệu không hợp lệ. Hãy sửa trước khi chia sẻ hoặc xuất lịch.",
    ];
  const errors: string[] = [];
  const sorted = [...p.stops].sort((a, b) => a.start - b.start);
  sorted.forEach((s, i) => {
    if (s.start + s.duration > 1440)
      errors.push(`“${s.title}” kết thúc sang ngày hôm sau.`);
    if (i && s.start < sorted[i - 1].start + sorted[i - 1].duration)
      errors.push(`“${s.title}” bị trùng thời gian với điểm trước.`);
  });
  return errors;
}
export function validPlan(v: unknown): v is Plan {
  if (!v || typeof v !== "object") return false;
  const p = v as Plan;
  // Từ chối trường lạ để tệp nhập không thể đưa GPS hoặc dữ liệu riêng vào link chia sẻ.
  const exactKeys = (o: object, allowed: string[]) =>
    Object.keys(o).every((k) => allowed.includes(k));
  if (
    !exactKeys(p, [
      "version",
      "title",
      "date",
      "people",
      "stops",
      "constraints",
    ]) ||
    typeof p.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(p.date)
  )
    return false;
  if (p.constraints !== undefined) {
    const c = p.constraints;
    if (
      !c ||
      typeof c !== "object" ||
      Array.isArray(c) ||
      !exactKeys(c, ["budgetPerPerson", "bufferMinutes", "minutes"]) ||
      Object.entries(c).some(
        ([key, value]) =>
          value !== undefined &&
          (!Number.isSafeInteger(value) ||
            value < 0 ||
            value > (key === "budgetPerPerson" ? 100000000 : 1440)),
      )
    )
      return false;
  }
  const parsedDate = new Date(p.date + "T00:00:00Z");
  if (
    !Number.isFinite(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== p.date
  )
    return false;
  if (
    Array.isArray(p.stops) &&
    (new Set(p.stops.map((s) => s?.id)).size !== p.stops.length ||
      p.stops.some(
        (s) =>
          !s ||
          !exactKeys(s, [
            "id",
            "entryId",
            "title",
            "start",
            "duration",
            "cost",
            "note",
          ]),
      ))
  )
    return false;
  return (
    p.version === 1 &&
    typeof p.title === "string" &&
    p.title.length <= 120 &&
    typeof p.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
    Number.isInteger(p.people) &&
    p.people >= 1 &&
    p.people <= 100 &&
    Array.isArray(p.stops) &&
    p.stops.length <= 30 &&
    p.stops.every(
      (s) =>
        s &&
        typeof s.id === "string" &&
        s.id.length < 100 &&
        typeof s.entryId === "string" &&
        s.entryId.length < 100 &&
        typeof s.title === "string" &&
        s.title.length < 200 &&
        typeof s.note === "string" &&
        s.note.length <= 1000 &&
        Number.isInteger(s.start) &&
        s.start >= 0 &&
        s.start < 1440 &&
        Number.isInteger(s.duration) &&
        s.duration > 0 &&
        s.duration <= 1440 &&
        (s.cost === null ||
          (Array.isArray(s.cost) &&
            s.cost.length === 2 &&
            s.cost.every(
              (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100000000,
            ) &&
            s.cost[0] <= s.cost[1])),
    )
  );
}
// Link chỉ mang dữ liệu lịch trình đã chọn, không kèm vị trí GPS hay quyền ghi dữ liệu thiết bị.
export function encodePlan(p: Plan) {
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(p)), (b) =>
      String.fromCharCode(b),
    ).join(""),
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
export function decodePlan(encoded: string): Plan | null {
  try {
    if (encoded.length > 24000) return null;
    const raw = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(
          atob(encoded.replace(/-/g, "+").replace(/_/g, "/")),
          (c) => c.charCodeAt(0),
        ),
      ),
    );
    return validPlan(raw) ? raw : null;
  } catch {
    return null;
  }
}
export function validateEntry(e: Entry) {
  const out: string[] = [];
  const text = (v: unknown): v is string =>
    typeof v === "string" && v.trim().length > 0;
  const strings = (v: unknown): v is string[] =>
    Array.isArray(v) && v.every(text);
  const range = (v: unknown, min: number): v is [number, number] =>
    Array.isArray(v) &&
    v.length === 2 &&
    v.every((n) => Number.isSafeInteger(n) && n >= min) &&
    v[0] <= v[1];
  if (!e || typeof e !== "object") return ["Nội dung không hợp lệ"];
  if (
    !text(e.id) ||
    !text(e.title) ||
    !text(e.summary) ||
    !text(e.topic) ||
    !text(e.emoji) ||
    !text(e.color) ||
    !text(e.updated) ||
    !strings(e.steps) ||
    e.steps.length < 2 ||
    !strings(e.tips)
  )
    out.push("Thiếu mã, tên, tóm tắt hoặc hướng dẫn");
  if (
    e.categoryIds !== undefined &&
    (!strings(e.categoryIds) ||
      new Set(e.categoryIds).size !== e.categoryIds.length ||
      !e.categoryIds.every((id) => categories.some((c) => c.id === id)))
  )
    out.push("Danh mục không hợp lệ hoặc bị trùng");
  if (e.availability !== undefined && e.availability !== "seasonal")
    out.push("Lịch hoạt động không hợp lệ");
  if (!strings(e.tags) || !e.tags.length) out.push("Thiếu nhãn");
  if (
    !["activity", "game", "song", "venue"].includes(e.kind) ||
    !["published", "draft", "closed"].includes(e.status) ||
    !["indoor", "outdoor", "either"].includes(e.space)
  )
    out.push("Loại nội dung, trạng thái hoặc không gian không hợp lệ");
  if (
    !range(e.people, 1) ||
    !Number.isInteger(e.duration) ||
    e.duration <= 0 ||
    !Number.isInteger(e.minAge) ||
    e.minAge < 0
  )
    out.push("Số người/thời lượng/độ tuổi không hợp lệ");
  if (e.cost !== null && !range(e.cost, 0)) out.push("Chi phí không hợp lệ");
  if (e.kind === "venue" && e.cost !== null && !hasFact(e, "price"))
    out.push("Giá địa điểm thiếu bằng chứng theo người");
  if (
    !Array.isArray(e.sources) ||
    e.sources.some(
      (s) =>
        !s ||
        !text(s.label) ||
        !text(s.url) ||
        !/^https:\/\//.test(s.url) ||
        !text(s.checked) ||
        !text(s.scope),
    )
  )
    out.push("Nguồn không hợp lệ");
  if (Array.isArray(e.sources)) {
    if (new Set(e.sources.map((s) => s?.url)).size !== e.sources.length)
      out.push("URL nguồn bị trùng");
    for (const source of e.sources)
      if (source && typeof source === "object")
        out.push(...sourceErrors(source));
  }
  if (
    e.kind === "venue" &&
    e.verifiedCapacity != null &&
    (!Number.isInteger(e.verifiedCapacity) ||
      e.verifiedCapacity < 1 ||
      !hasFact(e, "capacity"))
  )
    out.push("Sức chứa thiếu bằng chứng");
  if (
    e.geoQuality === "verified" &&
    (!hasFact(e, "geo") ||
      e.pointQuality !== "address" ||
      !Number.isFinite(e.precisionMeters) ||
      e.precisionMeters! < 1 ||
      e.precisionMeters! > 100)
  )
    out.push("Tọa độ kiểm chứng thiếu bằng chứng vị trí/độ chính xác");
  if (
    e.kind === "venue" &&
    (!text(e.address) ||
      !text(e.area) ||
      !e.point ||
      !["approximate", "verified"].includes(e.geoQuality ?? "") ||
      !e.sources?.length)
  )
    out.push("Địa điểm thiếu địa chỉ, tọa độ hoặc nguồn");
  if (
    e.point &&
    (!Array.isArray(e.point) ||
      e.point.length !== 2 ||
      !e.point.every(Number.isFinite) ||
      e.point[0] < 20.8 ||
      e.point[0] > 21.2 ||
      e.point[1] < 105.65 ||
      e.point[1] > 105.95)
  )
    out.push("Tọa độ ngoài phạm vi nội thành");
  return out;
}
export function download(
  name: string,
  content: string,
  type = "application/json",
) {
  const u = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
const escapeIcs = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
export function calendar(p: Plan) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ChotKeo//VI",
    "CALSCALE:GREGORIAN",
    ...p.stops.flatMap((s) => {
      const dt = (n: number) => {
        const date = new Date(`${p.date}T00:00:00+07:00`);
        date.setUTCMinutes(date.getUTCMinutes() + n);
        return date
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "");
      };
      return [
        "BEGIN:VEVENT",
        `UID:${Array.from(new TextEncoder().encode(s.id), (b) => b.toString(16).padStart(2, "0")).join("")}@chotkeo.local`,
        `DTSTAMP:${new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "")}`,
        `DTSTART:${dt(s.start)}`,
        `DTEND:${dt(s.start + s.duration)}`,
        `SUMMARY:${escapeIcs(s.title)}`,
        `DESCRIPTION:${escapeIcs(s.note)}`,
        "END:VEVENT",
      ];
    }),
    "END:VCALENDAR",
  ]
    .map((line) => {
      const parts: string[] = [];
      let part = "";
      let bytes = 0;
      for (const char of line) {
        const n = new TextEncoder().encode(char).length;
        if (bytes + n > 75) {
          parts.push(part);
          part = " ";
          bytes = 1;
        }
        part += char;
        bytes += n;
      }
      parts.push(part);
      return parts.join("\r\n");
    })
    .join("\r\n");
}
