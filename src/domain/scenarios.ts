import type { Context, Entry } from "./types";
import {scenarioProposals,proposalEntries} from "./proposals.ts";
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
  const proposal=scenarioProposals(entries,c,scenarioId,explore)[0];
  return proposal?{stops:proposalEntries(proposal,entries),warnings:proposal.warnings}:{stops:[],warnings:['Chưa đủ dữ liệu đáp ứng đồng thời bối cảnh và bộ lọc.']};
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
