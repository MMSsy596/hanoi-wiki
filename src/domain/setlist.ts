import type { Entry } from "./types";
const creditedArtists = (e: Entry) => [
  ...new Set(
    (e.artist ?? "Chưa rõ nghệ sĩ")
      .split(/,|\s+&\s+|\s+feat\.\s+/i)
      .map((s) => s.trim().toLocaleLowerCase("vi"))
      .filter(Boolean),
  ),
];
export interface SongRecommendContext {
  eras: string[];
  mode: string;
  mood: string;
  count: number;
  maxMinutes: number;
  maxPerArtist: number;
}
export type SetlistTrack = {
  entry: Entry;
  phase: "warm-up" | "peak" | "closer";
  reasons: string[];
};
export function buildSetlist(entries: Entry[], c: SongRecommendContext) {
  const tracks: SetlistTrack[] = [];
  const artists = new Map<string, number>();
  const seen = new Set<string>();
  if (
    !Number.isSafeInteger(c.count) ||
    c.count < 1 ||
    c.count > 50 ||
    !Number.isFinite(c.maxMinutes) ||
    c.maxMinutes < 1 ||
    !Number.isSafeInteger(c.maxPerArtist) ||
    c.maxPerArtist < 1
  )
    return { tracks, warnings: ["Số bài/thời lượng không hợp lệ."] };
  const candidates = entries.filter(
    (e) =>
      e.kind === "song" &&
      e.status === "published" &&
      (!c.eras.length || c.eras.includes(e.era ?? "")) &&
      (c.mode === "all" || e.mode === c.mode) &&
      (c.mood === "all" || e.tags.includes(c.mood)),
  );
  let minutes = 0;
  for (let i = 0; i < c.count; i++) {
    const phase =
      i < Math.ceil(c.count / 3)
        ? "warm-up"
        : i < Math.ceil((c.count * 2) / 3)
          ? "peak"
          : "closer";
    const preferredEra = c.eras.length ? c.eras[i % c.eras.length] : undefined;
    const scored = candidates
      .filter(
        (e) =>
          !seen.has(e.id) &&
          creditedArtists(e).every(
            (name) => (artists.get(name) ?? 0) < c.maxPerArtist,
          ) &&
          minutes + e.duration <= c.maxMinutes,
      )
      .map((e) => ({
        e,
        score:
          (e.era === preferredEra ? 100 : 0) +
          (phase === "peak" && e.tags.includes("sôi động")
            ? 20
            : phase !== "peak" &&
                e.tags.some((t) => ["chill", "hoài niệm", "tâm sự"].includes(t))
              ? 20
              : 0),
      }))
      .sort((a, b) => b.score - a.score || a.e.id.localeCompare(b.e.id));
    const entry = scored[0]?.e;
    if (!entry) break;
    seen.add(entry.id);
    for (const name of creditedArtists(entry))
      artists.set(name, (artists.get(name) ?? 0) + 1);
    minutes += entry.duration;
    tracks.push({
      entry,
      phase,
      reasons: [
        `Gợi ý biên tập ${entry.era}, ${entry.mode} · pha ${phase}`,
        "Độ khó/âm vực chưa xác minh; thời lượng là dự trù.",
      ],
    });
  }
  return {
    tracks,
    warnings:
      tracks.length < c.count
        ? [
            `Chỉ có ${tracks.length}/${c.count} bài đáp ứng bộ lọc và giới hạn ca sĩ/thời lượng; không tự nới lựa chọn.`,
          ]
        : [],
  };
}
