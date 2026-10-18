import type { Entry, Source, SourceEvidence } from "./types";
export const localToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export function validDate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const date = new Date(s + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s
  );
}
// Chuyển dữ liệu cũ thành provenance có phạm vi hẹp; tuyệt đối không nâng thành xác nhận trực tiếp.
export function legacyEvidence(s: Source, venue: boolean): SourceEvidence {
  const secondary =
    /vietnamairlines|vinwonders|sports\.be5|sapo\.vn|lool\.vn|fabtcg/.test(
      s.url,
    );
  return {
    sourceType: secondary ? "directory" : venue ? "operator" : "editorial",
    checkedAt: s.checked,
    supportsFacts: venue ? ["name", "address"] : ["name"],
    verification: "sourced",
    reviewAfterDays: secondary ? 30 : 90,
  };
}
export function hasFact(
  e: Entry,
  fact: SourceEvidence["supportsFacts"][number],
) {
  return (
    Array.isArray(e.sources) &&
    e.sources.some(
      (s) =>
        s?.evidence &&
        Array.isArray(s.evidence.supportsFacts) &&
        s.evidence.supportsFacts.includes(fact) &&
        s.evidence.verification !== "unknown" &&
        ["operator", "official", "firsthand"].includes(s.evidence.sourceType),
    )
  );
}
export function evidenceWarnings(e: Entry, today = localToday()) {
  return e.sources.flatMap((s) => {
    const ev = s.evidence;
    if (!ev) return [`${s.label}: chưa phân loại bằng chứng`];
    if (!validDate(ev.checkedAt))
      return [`${s.label}: ngày đối chiếu không hợp lệ`];
    const due = new Date(ev.checkedAt + "T00:00:00Z");
    due.setUTCDate(due.getUTCDate() + ev.reviewAfterDays);
    return due.toISOString().slice(0, 10) < today
      ? [`${s.label}: đã tới hạn đối chiếu lại`]
      : [];
  });
}
export function sourceErrors(s: Source, today = localToday()) {
  const errors: string[] = [];
  try {
    const u = new URL(s.url);
    if (u.protocol !== "https:" || u.username || u.password)
      errors.push("URL nguồn không hợp lệ");
  } catch {
    errors.push("URL nguồn không hợp lệ");
  }
  if (!validDate(s.checked) || s.checked > today)
    errors.push("Ngày đối chiếu không hợp lệ hoặc ở tương lai");
  const ev = s.evidence;
  if (
    ev &&
    (!validDate(ev.checkedAt) ||
      ev.checkedAt > today ||
      ev.checkedAt !== s.checked ||
      !["official", "operator", "directory", "editorial", "firsthand"].includes(
        ev.sourceType,
      ) ||
      !["unknown", "sourced", "directly_confirmed"].includes(ev.verification) ||
      !Number.isInteger(ev.reviewAfterDays) ||
      ev.reviewAfterDays < 1 ||
      ev.reviewAfterDays > 365 ||
      !Array.isArray(ev.supportsFacts) ||
      !ev.supportsFacts.length ||
      new Set(ev.supportsFacts).size !== ev.supportsFacts.length ||
      ev.supportsFacts.some(
        (f) =>
          ![
            "name",
            "address",
            "service",
            "price",
            "hours",
            "geo",
            "capacity",
          ].includes(f),
      ))
  )
    errors.push("Bằng chứng nguồn không hợp lệ");
  if (
    ev?.verification === "directly_confirmed" &&
    !["official", "operator", "firsthand"].includes(ev.sourceType)
  )
    errors.push("Nguồn thứ cấp không thể xác nhận trực tiếp");
  return errors;
}

export function trustedGeo(e: Entry) {
  return (
    e.geoQuality === "verified" &&
    e.pointQuality === "address" &&
    Number.isFinite(e.precisionMeters) &&
    e.precisionMeters! >= 1 &&
    e.precisionMeters! <= 100 &&
    !!e.point &&
    hasFact(e, "geo")
  );
}

export const sourceTypeLabels = {
  official: "Nguồn chính thức",
  operator: "Đơn vị vận hành",
  directory: "Danh bạ / nguồn thứ cấp",
  editorial: "Biên tập",
  firsthand: "Khảo sát trực tiếp",
};
