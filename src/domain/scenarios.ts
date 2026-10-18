import type { Context, Entry } from "./types";
import { recommend } from "./engine.ts";
export const scenarios = [
  {
    id: "rain",
    title: "Ngày mưa",
    description: "Hoạt động trong nhà, không phụ thuộc thời tiết.",
    ids: ["boardgame", "clay-home", "two-truths", "movie-home"],
    space: "indoor",
  },
  {
    id: "reunion",
    title: "Họp lớp",
    description: "Trò chuyện, trò nhóm và karaoke qua các thế hệ.",
    ids: ["karaoke-night", "bingo", "music-quiz", "cafe-talk"],
    space: "any",
  },
  {
    id: "birthday",
    title: "Sinh nhật",
    description: "Tự chuẩn bị một buổi gặp vừa sức với cả nhóm.",
    ids: ["cook-together", "charades", "draw-guess", "cafe-talk"],
    space: "any",
  },
  {
    id: "first-date",
    title: "Buổi hẹn đầu",
    description: "Ít áp lực, có quyền bỏ qua câu hỏi riêng tư.",
    ids: ["cafe-talk", "museum-date", "photowalk", "would-you"],
    space: "any",
  },
  {
    id: "new-friends",
    title: "Nhóm mới gặp",
    description: "Làm quen bằng những trò không cần biết nhau từ trước.",
    ids: ["two-truths", "bingo", "count-together", "would-you"],
    space: "any",
  },
] as const;
export interface WikiRelation {
  fromId: string;
  toId: string;
  type: "activityVenue" | "scenarioActivity" | "activitySong" | "related";
}
export function outlinePlan(
  entries: Entry[],
  c: Context,
  scenarioId: string,
  explore: boolean,
) {
  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const candidates = recommend(entries, {
    ...c,
    kind: "any",
    space: scenario.space === "indoor" ? "indoor" : c.space,
    strictBudget: !explore,
    exploreUnknownCapacity: explore,
  });
  const ordered = [...candidates].sort(
    (a, b) =>
      Number((scenario.ids as readonly string[]).includes(b.entry.id)) -
      Number((scenario.ids as readonly string[]).includes(a.entry.id)),
  );
  const stops: Entry[] = [];
  let minutes = 0,
    cost = 0;
  const buffer = 15;
  for (const { entry } of ordered) {
    if (stops.length >= 3) break;
    if (minutes + entry.duration + (stops.length ? buffer : 0) > c.minutes)
      continue;
    if (entry.cost && cost + entry.cost[1] > c.budget) continue;
    if (stops.some((e) => e.id === entry.id)) continue;
    stops.push(entry);
    minutes += entry.duration + (stops.length > 1 ? buffer : 0);
    cost += entry.cost?.[1] ?? 0;
  }
  return {
    stops,
    warnings: [
      "Đây là phác thảo, chưa đặt chỗ. Nhóm tự chọn nơi tổ chức cho hoạt động chưa gắn quán. Khoảng đệm 15 phút tự chọn, thời gian di chuyển chưa xác minh.",
      ...(stops.some((e) => e.cost === null)
        ? ["Có điểm chưa rõ giá/sức chứa; cần liên hệ trước."]
        : []),
      ...(stops.length < 2
        ? ["Chưa đủ hai điểm phù hợp; thử đổi bối cảnh hoặc quỹ thời gian."]
        : []),
    ],
  };
}
export function entryRelations(entries: Entry[]): WikiRelation[] {
  const result: WikiRelation[] = [];
  for (const s of scenarios)
    for (const id of s.ids)
      result.push({ fromId: s.id, toId: id, type: "scenarioActivity" });
  const categoryMap: Record<string, string[]> = {
    "karaoke-night": ["music-box"],
    boardgame: [],
    "cafe-talk": ["ca-phe"],
    sunset: ["view-dep"],
    thrift: ["ngam-hang"],
  };
  for (const [id, categories] of Object.entries(categoryMap))
    for (const e of entries)
      if (
        e.kind === "venue" &&
        e.categoryIds?.some((c) => categories.includes(c))
      )
        result.push({ fromId: id, toId: e.id, type: "activityVenue" });
  for (const e of entries)
    if (e.kind === "song")
      result.push({
        fromId: "karaoke-night",
        toId: e.id,
        type: "activitySong",
      });
  return result;
}
