import type { Entry, Plan, Stop } from "./types";
import { money, totals } from "./engine.ts";
export function nextStopStart(stops: Stop[], bufferMinutes = 15) {
  return stops.length
    ? Math.max(...stops.map((s) => s.start + s.duration)) + bufferMinutes
    : 600;
}
export function reorderStops(stops: Stop[], index: number, delta: number) {
  const next = [...stops];
  if (index + delta < 0 || index + delta >= next.length) return next;
  [next[index], next[index + delta]] = [next[index + delta], next[index]];
  return next;
}
export function planWarnings(p: Plan, entries: Entry[]) {
  const out: string[] = [];
  const total = totals(p);
  if (
    p.constraints?.budgetPerPerson !== undefined &&
    total.max / p.people > p.constraints.budgetPerPerson
  )
    out.push(
      `Dự trù đã biết ${money(total.max / p.people)}/người vượt ngân sách ${money(p.constraints.budgetPerPerson)}/người.`,
    );
  if (total.unknown)
    out.push(
      `${total.unknown} điểm chưa rõ chi phí; tổng hiện tại chưa phải giá trọn buổi.`,
    );
  for (const s of p.stops) {
    const e = entries.find((e) => e.id === s.entryId);
    if (!e) {
      out.push(
        `“${s.title}”: nội dung gốc không còn trong kho, cần kiểm tra lại.`,
      );
      continue;
    }
    if (e.kind === "venue")
      out.push(
        e.verifiedCapacity == null
          ? `“${s.title}”: chưa xác nhận sức chứa cho nhóm ${p.people} người.`
          : p.people > e.verifiedCapacity
            ? `“${s.title}”: nhóm vượt sức chứa đã xác nhận ${e.verifiedCapacity} người.`
            : "",
      );
    else if (p.people < e.people[0] || p.people > e.people[1])
      out.push(
        `“${s.title}”: nhóm ${p.people} người ngoài khoảng gợi ý ${e.people.join("–")}.`,
      );
    if (e.availability === "seasonal")
      out.push(
        `“${s.title}”: hoạt động theo mùa, cần xác nhận lịch ngày ${p.date}.`,
      );
  }
  if (p.stops.length > 1)
    out.push(
      "Thời gian di chuyển chưa xác minh; khoảng đệm tự nhập không phải ETA.",
    );
  if (p.stops.some((s, i) => i > 0 && s.start < p.stops[i - 1].start))
    out.push(
      "Thứ tự điểm dừng khác thứ tự giờ; dùng sắp theo giờ hoặc chỉnh lại lịch.",
    );
  if (
    p.constraints?.minutes &&
    p.stops.length &&
    Math.max(...p.stops.map((s) => s.start + s.duration)) -
      Math.min(...p.stops.map((s) => s.start)) >
      p.constraints.minutes
  )
    out.push("Tổng thời lượng lịch trình vượt quỹ thời gian đã chọn.");
  return out.filter(Boolean);
}
