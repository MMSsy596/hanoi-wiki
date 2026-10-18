import type { Entry, WikiEntry, WikiBase } from "./types";
export function toWikiEntry(e: Entry): WikiEntry {
  const common: WikiBase = {
    id: e.id,
    title: e.title,
    summary: e.summary,
    topic: e.topic,
    tags: e.tags,
    emoji: e.emoji,
    color: e.color,
    status: e.status,
    sources: e.sources,
    updated: e.updated,
    categoryIds: e.categoryIds,
  };
  if (e.kind === "song")
    return {
      ...common,
      kind: "song",
      artist: e.artist ?? "",
      era: e.era ?? "",
      mode: e.mode ?? "solo",
      difficulty: "unknown",
      estimatedMinutes: e.duration,
    };
  if (e.kind === "venue")
    return {
      ...common,
      kind: "venue",
      address: e.address ?? "",
      area: e.area ?? "",
      suggestedGroupSize: e.suggestedGroupSize ?? e.people,
      verifiedCapacity: e.verifiedCapacity ?? null,
      categoryIds: e.categoryIds ?? [],
      point: e.point,
      geoVerification: e.geoVerification,
      buildingPoint: e.buildingPoint,
      geoQuality: e.geoQuality ?? "approximate",
      pointQuality: e.pointQuality ?? "neighborhood",
      precisionMeters: e.precisionMeters,
      parentVenueId: e.parentVenueId,
      availability: e.availability,
      suggestedMinutes: e.duration,
      pricePerPerson: e.cost,
      space: e.space,
      minAge: e.minAge,
      tips: e.tips,
    };
  const activity = {
    ...common,
    groupSize: e.people,
    estimatedMinutes: e.duration,
    budgetPerPerson: e.cost,
    space: e.space,
    minAge: e.minAge,
    instructions: e.steps,
    tips: e.tips,
  };
  return e.kind === "game"
    ? { ...activity, kind: "game", props: e.props ?? [] }
    : { ...activity, kind: "activity" };
}
// Giữ cấu trúc v1 ở biên giao diện; giá/sức chứa thật của venue không lấy từ mặc định hiển thị.
export function toDisplayEntry(e: WikiEntry): Entry {
  const common = {
    ...e,
    people: [1, 30] as [number, number],
    duration: 5,
    cost: null,
    space: "indoor" as const,
    minAge: 0,
    steps: ["Tìm bản phát hợp pháp.", "Thử tông và thêm vào setlist."],
    tips: ["Độ khó/âm vực chưa xác minh."],
  };
  if (e.kind === "song") return { ...common, duration: e.estimatedMinutes };
  if (e.kind === "venue")
    return {
      ...common,
      people: e.suggestedGroupSize,
      duration: e.suggestedMinutes,
      cost: e.pricePerPerson,
      space: e.space,
      minAge: e.minAge,
      tips: e.tips,
      steps: [
        "Xem nguồn tham khảo và liên hệ trước.",
        "Xác nhận giá, sức chứa và lối vào.",
      ],
    };
  return {
    ...common,
    people: e.groupSize,
    duration: e.estimatedMinutes,
    cost: e.budgetPerPerson,
    space: e.space,
    minAge: e.minAge,
    steps: e.instructions,
    tips: e.tips,
  };
}
