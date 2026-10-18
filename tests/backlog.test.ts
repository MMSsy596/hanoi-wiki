import { expect, it } from "vitest";
import { catalog } from "../src/data/catalog";
import {
  calendar,
  makeStop,
  recommend,
  validPlan,
  validateEntry,
} from "../src/domain/engine";
import type { Context, Plan } from "../src/domain/types";
import {
  planWarnings,
  reorderStops,
  nextStopStart,
} from "../src/domain/planSafety";
import { recommendationGroups } from "../src/domain/discovery";
import { toWikiEntry, toDisplayEntry } from "../src/domain/wikiAdapter";
const ctx: Context = {
  people: 10,
  budget: 300000,
  minutes: 180,
  area: "all",
  space: "any",
  mood: "all",
  kind: "venue",
  age: 20,
  strictBudget: true,
};
it('rejects fractional groups before creating an outline or recommendations',()=>{
 expect(recommend(catalog,{...ctx,people:6.5,strictBudget:false})).toEqual([]);
});
it("keeps song and venue facts separate through legacy display adapters", () => {
  const song = toWikiEntry(catalog.find((e) => e.kind === "song")!);
  expect(song.kind).toBe("song");
  expect("people" in song).toBe(false);
  expect("cost" in song).toBe(false);
  expect("space" in song).toBe(false);
  expect(toDisplayEntry(song).id).toBe(song.id);
  const venue = toWikiEntry(catalog.find((e) => e.kind === "venue")!);
  if (venue.kind !== "venue") throw Error("wrong kind");
  expect(venue.verifiedCapacity).toBeNull();
  expect(venue.suggestedGroupSize).toBeDefined();
});
it("separates unknown venues from strict results and allows big groups to explore", () => {
  const groups = recommendationGroups(catalog, ctx);
  expect(groups.strict).toHaveLength(0);
  expect(groups.exploratory.length).toBeGreaterThan(0);
  expect(
    groups.exploratory.every((r) => r.reasons.join(" ").includes("sức chứa")),
  ).toBe(true);
  const venue = {
    ...catalog.find((e) => e.kind === "venue")!,
    verifiedCapacity: 8,
  };
  expect(
    recommend([venue], {
      ...ctx,
      strictBudget: false,
      exploreUnknownCapacity: true,
    }),
  ).toHaveLength(0);
});
it("keeps v1 imports and warns about total budget, capacity and manual travel", () => {
  const venue = catalog.find((e) => e.kind === "venue")!;
  const p: Plan = {
    version: 1,
    title: "Kèo",
    date: "2026-10-18",
    people: 12,
    stops: [90000, 120000, 150000].map((n, i) => ({
      ...makeStop(venue, 600 + i * 100),
      duration: 60,
      cost: [n, n],
    })),
    constraints: { budgetPerPerson: 300000, bufferMinutes: 15 },
  };
  expect(validPlan(p)).toBe(true);
  expect(planWarnings(p, catalog).join(" ")).toMatch(/360.000/);
  expect(planWarnings(p, catalog).join(" ")).toMatch(/sức chứa/);
  expect(planWarnings(p, catalog).join(" ")).toMatch(/di chuyển/);
  const next = reorderStops(p.stops, 0, 1);
  expect(next.map((s) => s.start)).toEqual([700, 600, 800]);
});
it("appends after the latest end even when manual ordering is nonchronological", () => {
  const first = { ...makeStop(catalog[0], 600), duration: 60 };
  const second = { ...makeStop(catalog[0], 675), duration: 60 };
  const reordered = reorderStops([first, second], 0, 1);
  expect(nextStopStart(reordered, 20)).toBe(755);
  expect(reordered.map((s) => s.start)).toEqual([675, 600]);
});
it("sanitizes ICS UIDs and folds unicode lines without property injection", () => {
  const p: Plan = {
    version: 1,
    title: "Kèo",
    date: "2026-10-18",
    people: 4,
    stops: [
      {
        ...makeStop(catalog[0], 600),
        id: "x\r\nATTENDEE:evil",
        title: "Tiếng Việt ".repeat(25),
        note: "a\rb\r\nc\nd",
      },
    ],
  };
  const ics = calendar(p);
  expect(ics).not.toContain("\r\nATTENDEE:");
  for (const line of ics.split("\r\n"))
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(ics).toContain("DESCRIPTION:a\\nb\\nc\\nd");
});
it("rejects invalid dates, duplicate sources and verified geo without evidence", () => {
  const e = catalog.find((e) => e.kind === "venue")!;
  expect(
    validateEntry({
      ...e,
      sources: [{ ...e.sources[0], checked: "2035-01-01" }],
    }),
  ).not.toEqual([]);
  expect(
    validateEntry({ ...e, sources: [e.sources[0], e.sources[0]] }),
  ).not.toEqual([]);
  expect(validateEntry({ ...e, geoQuality: "verified" })).not.toEqual([]);
});
it("uses evidence-backed address points for strict radius and rejects approximate matches", () => {
  const e = catalog.find((e) => e.kind === "venue")!;
  const source = {
    ...e.sources[0],
    evidence: {
      sourceType: "operator" as const,
      checkedAt: e.sources[0].checked,
      supportsFacts: ["name", "address", "geo", "capacity"] as (
        | "name"
        | "address"
        | "geo"
        | "capacity"
      )[],
      verification: "sourced" as const,
      reviewAfterDays: 30,
    },
  };
  const point = {
    ...e,
    verifiedCapacity: 20,
    point: [21.03, 105.8] as [number, number],
    geoQuality: "verified" as const,
    pointQuality: "address" as const,
    precisionMeters: 20,
    sources: [source],
  };
  expect(validateEntry(point)).not.toEqual([]);
  const near = {
    ...ctx,
    strictBudget: false,
    origin: [21.03, 105.8] as [number, number],
    radius: 0.2,
  };
  expect(recommend([point], near)).toHaveLength(0);
  expect(recommend([{ ...point, point: [21.04, 105.8] }], near)).toHaveLength(
    0,
  );
  expect(
    recommend([{ ...point, geoQuality: "approximate" }], near),
  ).toHaveLength(0);
  expect(recommend([{ ...point, sources: e.sources }], near)).toHaveLength(0);
});
