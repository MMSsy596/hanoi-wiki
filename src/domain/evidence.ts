import type { Entry, Source, SourceEvidence, GeoVerification } from "./types";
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

export function geoClaimErrors(g: GeoVerification, venueId: string, today = localToday()): string[] {
  const errors: string[] = [];
  if (!g || g.venueId !== venueId || !Array.isArray(g.point) || g.point.length !== 2 || !g.point.every(Number.isFinite) || g.point[0] < 20.8 || g.point[0] > 21.2 || g.point[1] < 105.65 || g.point[1] > 105.95) errors.push('Claim sai địa điểm hoặc tọa độ Hà Nội');
  if (!g || !['candidate','review_required','verified','rejected'].includes(g.status) || !['entrance','specific_poi','address_point','building','area_centroid'].includes(g.pointType) || !['on_site','operator_location','official_map','osm_candidate','geocoded_address'].includes(g.method) || !Number.isInteger(g.reviewAfterDays) || g.reviewAfterDays < 1 || g.reviewAfterDays > 365) errors.push('Claim sai phân loại/hạn review');
  if (!g || !Array.isArray(g.evidence) || !g.evidence.length) return [...errors,'Thiếu hồ sơ bằng chứng'];
  const urls = new Set<string>();
  for (const s of g.evidence) {
    if(!s || typeof s!=='object' || typeof s.url!=='string') {errors.push('Bằng chứng claim không hợp lệ');continue;}
    let validUrl = false;
    try { const u=new URL(s.url); validUrl=u.protocol==='https:' && !u.username && !u.password; } catch { /* URL sai được trả về validator. */ }
    if (!validUrl || urls.has(s.url) || !validDate(s.checkedAt) || s.checkedAt > today || !['exact_point','address','entrance','building'].includes(s.supports)) errors.push('Bằng chứng claim không hợp lệ');
    urls.add(s.url);
  }
  if (g.status === 'verified') {
    if (!validDate(g.reviewedAt) || g.reviewedAt > today || typeof g.reviewer!=='string' || !g.reviewer.trim() || typeof g.reviewNotes!=='string' || !g.reviewNotes.trim() || g.reviewer.length > 80 || !Number.isFinite(g.precisionMeters) || g.precisionMeters! < 1 || g.precisionMeters! > 100 || !['on_site','operator_location','official_map'].includes(g.method) || !g.evidence.some(s=>s && s.supports==='exact_point' && typeof s.note==='string' && !!s.note.trim()) || g.evidence.some(s=>!s || !validDate(s.checkedAt) || s.checkedAt > g.reviewedAt!)) errors.push('Thiếu quyết định review tọa độ cụ thể');
  }
  return errors;
}
function currentGeoReview(g:GeoVerification,today:string) {
 const now=new Date(today+'T00:00:00Z').getTime();
 return new Date(g.reviewedAt!+'T00:00:00Z').getTime()+g.reviewAfterDays*86400000>=now && g.evidence.some(s=>s.supports==='exact_point' && new Date(s.checkedAt+'T00:00:00Z').getTime()+g.reviewAfterDays*86400000>=now);
}
export function trustedGeo(e: Entry, today = localToday()) {
  const g=e.geoVerification;
  return (
    !!g && !geoClaimErrors(g,e.id,today).length && g.status === 'verified' &&
    ['entrance','specific_poi','address_point'].includes(g.pointType) &&
    currentGeoReview(g,today) &&
    e.geoQuality === "verified" &&
    e.pointQuality === "address" &&
    Number.isFinite(e.precisionMeters) &&
    e.precisionMeters! >= 1 &&
    e.precisionMeters! <= 100 &&
    !!e.point &&
    e.point.every((n,i)=>n===g.point[i]) && e.precisionMeters===g.precisionMeters
  );
}

export function geoLabel(e: Entry,today=localToday()) {
  const g=e.geoVerification;
  if(g?.status==='rejected') return 'Pin xấp xỉ · hồ sơ bị từ chối';
  if(g?.status==='review_required') return 'Pin xấp xỉ · hồ sơ cần duyệt lại';
  if(g?.status==='candidate') return 'Pin xấp xỉ · ứng viên chưa duyệt';
  if(g?.status==='verified' && !geoClaimErrors(g,e.id,today).length && !currentGeoReview(g,today)) return 'Pin xấp xỉ · hồ sơ hết hạn';
  if (trustedGeo(e,today)) return e.geoVerification?.pointType==='entrance' ? 'Lối vào đã xác minh' : 'Điểm địa chỉ đã xác minh';
  if (e.geoVerification?.pointType==='building' && e.geoVerification.status==='verified' && !geoClaimErrors(e.geoVerification,e.id,today).length && currentGeoReview(e.geoVerification,today)) return 'Điểm tòa nhà · chưa xác minh lối vào';
  return 'Pin xấp xỉ · chưa đủ hồ sơ còn hạn';
}

export const sourceTypeLabels = {
  official: "Nguồn chính thức",
  operator: "Đơn vị vận hành",
  directory: "Danh bạ / nguồn thứ cấp",
  editorial: "Biên tập",
  firsthand: "Khảo sát trực tiếp",
};
