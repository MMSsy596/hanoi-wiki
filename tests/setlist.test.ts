import { expect, it } from "vitest";
import { catalog } from "../src/data/catalog";
import { buildSetlist } from "../src/domain/setlist";
import { outlinePlan } from "../src/domain/scenarios";
import { packPlan, unpackPlan } from "../src/domain/share";
import { timerRemaining } from "../src/domain/timer";
import type { Context, Plan } from "../src/domain/types";
it("counts individual singers across duet credits", () => {
  const songs = catalog.filter((e) =>
    [
      "dua-nhau-di-tron",
      "bai-nay-chill-phet",
      "di-theo-bong-mat-troi",
    ].includes(e.id),
  );
  const result = buildSetlist(songs, {
    eras: [],
    mode: "all",
    mood: "all",
    count: 3,
    maxMinutes: 90,
    maxPerArtist: 1,
  });
  expect(result.tracks).toHaveLength(1);
});
it("generates a mixed era set in three phases with no duplicates and honest unknowns", () => {
  const result = buildSetlist(catalog, {
    eras: ["8x", "9x", "2k"],
    mode: "all",
    mood: "all",
    count: 12,
    maxMinutes: 90,
    maxPerArtist: 2,
  });
  expect(result.tracks).toHaveLength(12);
  expect(new Set(result.tracks.map((t) => t.entry.id)).size).toBe(12);
  expect(new Set(result.tracks.map((t) => t.phase)).size).toBe(3);
  expect(new Set(result.tracks.map((t) => t.entry.era))).toEqual(
    new Set(["8x", "9x", "2k"]),
  );
  expect(
    result.tracks.every((t) => t.reasons.join(" ").includes("chưa xác minh")),
  ).toBe(true);
  for (const artist of new Set(result.tracks.map((t) => t.entry.artist)))
    expect(
      result.tracks.filter((t) => t.entry.artist === artist).length,
    ).toBeLessThanOrEqual(2);
  expect(
    buildSetlist(catalog, {
      eras: ["9x"],
      mode: "song ca",
      mood: "all",
      count: 5,
      maxMinutes: 30,
      maxPerArtist: 2,
    }).tracks.every((t) => t.entry.mode === "song ca"),
  ).toBe(true);
});
it("produces a bounded multi stop outline without inventing availability or costs", () => {
  const ctx: Context = {
    people: 6,
    budget: 300000,
    minutes: 180,
    area: "Cầu Giấy",
    space: "any",
    mood: "all",
    kind: "any",
    age: 18,
    strictBudget: true,
  };
  const result = outlinePlan(catalog, ctx, "rain", false);
  expect(result.stops.length).toBeGreaterThanOrEqual(2);
  expect(
    result.stops.reduce((n, e) => n + e.duration, 0) +
      (result.stops.length - 1) * 15,
  ).toBeLessThanOrEqual(180);
  expect(result.stops.every((e) => e.kind !== "venue")).toBe(true);
  expect(result.warnings.join(" ")).toContain("di chuyển");
});
it("roundtrips compressed snapshots and accepts legacy tokens", async () => {
  const p: Plan = {
    version: 1,
    title: "Kèo tiếng Việt",
    date: "2026-10-18",
    people: 4,
    stops: [],
  };
  expect(await unpackPlan(await packPlan(p))).toEqual(p);
  expect(await unpackPlan("z1.invalid")).toBeNull();
});
it("derives timer from a deadline despite missed ticks", () => {
  expect(timerRemaining(60000, 30000)).toBe(30);
  expect(timerRemaining(60000, 61000)).toBe(0);
});
