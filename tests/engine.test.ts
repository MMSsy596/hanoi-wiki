import { describe, it, expect } from "vitest";
import {
  normalize,
  searchEntries,
  recommend,
  distanceKm,
  totals,
  planErrors,
  encodePlan,
  decodePlan,
  makeStop,
  validateEntry,
} from "../src/domain/engine";
import type { Context, Entry, Plan } from "../src/domain/types";
const e: Entry = {
  id: "test",
  kind: "activity",
  title: "Đi bộ Hồ Tây",
  summary: "Nhóm bạn",
  topic: "chill",
  tags: ["ngoài trời"],
  emoji: "🌿",
  color: "green",
  people: [2, 8],
  duration: 60,
  cost: [0, 50000],
  space: "outdoor",
  minAge: 12,
  status: "published",
  steps: ["Chuẩn bị", "Đi bộ"],
  tips: ["Uống nước"],
  sources: [],
  updated: "2026-10-17",
};
const ctx: Context = {
  people: 4,
  budget: 100000,
  minutes: 120,
  area: "all",
  space: "any",
  mood: "all",
  kind: "any",
  age: 20,
  strictBudget: true,
};
describe("search and recommendation", () => {
  it("understands familiar aliases and a single typo in long words", () => {
    const song = {
      ...e,
      kind: "song" as const,
      title: "Bài hát",
      tags: ["karaoke", "9x", "song ca"],
    };
    expect(searchEntries([song], "di hat 9x song ca")).toHaveLength(1);
    expect(searchEntries([song], "karoke 9x")).toHaveLength(1);
  });
  it("indexes content types and normalizes cafe aliases", () => {
    expect(
      searchEntries([{ ...e, title: "Cà phê nhóm", kind: "venue" }], "cafe"),
    ).toHaveLength(1);
    expect(searchEntries([{ ...e, kind: "game" }], "tro choi")).toHaveLength(1);
  });
  it("searches venue street addresses with and without accents", () => {
    const venue = {
      ...e,
      kind: "venue" as const,
      address: "36 Lý Thường Kiệt",
    };
    expect(searchEntries([venue], "ly thuong kiet")).toHaveLength(1);
    expect(searchEntries([venue], "Lý Thường Kiệt")).toHaveLength(1);
  });
  it("normalizes đ, accents, whitespace", () =>
    expect(normalize("  ĐI BỘ  Hồ Tây ")).toBe("di bo ho tay"));
  it("matches all query terms and excludes drafts", () => {
    expect(
      searchEntries([e, { ...e, id: "hidden", status: "draft" }], "di bo"),
    ).toHaveLength(1);
    expect(searchEntries([e], "di karaoke")).toHaveLength(0);
  });
  it("enforces people, space, duration and budget before scoring", () => {
    for (const change of [
      { people: 9 },
      { space: "indoor" as const },
      { minutes: 20 },
      { budget: 10000 },
    ])
      expect(recommend([e], { ...ctx, ...change })).toHaveLength(0);
  });
  it("does not treat unknown price as free", () =>
    expect(recommend([{ ...e, cost: null }], ctx)).toHaveLength(0));
  it("explains unknown costs when user allows them", () =>
    expect(
      recommend([{ ...e, cost: null }], {
        ...ctx,
        strictBudget: false,
      })[0].reasons.join(" "),
    ).toContain("chưa rõ"));
  it("does not recommend closed venues or unsafe ages", () => {
    expect(recommend([{ ...e, status: "closed" }], ctx)).toHaveLength(0);
    expect(recommend([e], { ...ctx, age: 8 })).toHaveLength(0);
  });
  it("rejects invalid numeric context", () =>
    expect(recommend([e], { ...ctx, people: NaN })).toHaveLength(0));
  it("only uses verified geo with strict radius", () =>
    expect(
      recommend(
        [
          {
            ...e,
            kind: "venue",
            point: [21.03, 105.8],
            geoQuality: "approximate",
          },
        ],
        { ...ctx, origin: [21.03, 105.8], radius: 5 },
      ),
    ).toHaveLength(0));
  it("calculates distance", () => {
    expect(distanceKm([21, 105], [21, 105])).toBe(0);
    expect(distanceKm([21, 105], [22, 105])).toBeCloseTo(111.19, 0);
  });
});
describe("plan safety and costs", () => {
  it("blocks sharing or calendar export when date/number fields are invalid", () => {
    expect(
      planErrors({ version: 1, title: "Kèo", date: "", people: 4, stops: [] }),
    ).not.toEqual([]);
    expect(
      planErrors({
        version: 1,
        title: "Kèo",
        date: "2026-10-18",
        people: 2.5,
        stops: [],
      }),
    ).not.toEqual([]);
  });
  const plan: Plan = {
    version: 1,
    title: "Kèo của nhóm",
    date: "2026-10-18",
    people: 4,
    stops: [makeStop(e, 600)],
  };
  it("sums per-person costs without inventing unknowns", () =>
    expect(
      totals({
        ...plan,
        stops: [...plan.stops, { ...makeStop(e, 700), cost: null }],
      }),
    ).toEqual({ min: 0, max: 200000, unknown: 1 }));
  it("detects overlaps", () =>
    expect(
      planErrors({ ...plan, stops: [...plan.stops, makeStop(e, 620)] }).join(
        " ",
      ),
    ).toContain("trùng"));
  it("roundtrips unicode share snapshots", () =>
    expect(decodePlan(encodePlan(plan))).toEqual(plan));
  it("rejects malformed, oversized and malicious imports", () => {
    expect(decodePlan("oops")).toBeNull();
    expect(decodePlan("x".repeat(30000))).toBeNull();
    expect(decodePlan(encodePlan({ ...plan, people: -1 }))).toBeNull();
    expect(
      decodePlan(
        encodePlan({ ...plan, stops: [{ ...plan.stops[0], duration: -5 }] }),
      ),
    ).toBeNull();
  });
  it("requires provenance for venues", () =>
    expect(validateEntry({ ...e, kind: "venue" }).length).toBeGreaterThan(0));
  it("rejects extra private fields in shared/imported plans", () =>
    expect(
      decodePlan(encodePlan({ ...plan, origin: [21, 105] } as Plan)),
    ).toBeNull());
  it("rejects impossible calendar dates and duplicate stop identifiers", () => {
    expect(decodePlan(encodePlan({ ...plan, date: "2026-02-31" }))).toBeNull();
    expect(
      decodePlan(
        encodePlan({ ...plan, stops: [plan.stops[0], plan.stops[0]] }),
      ),
    ).toBeNull();
  });
  it("rejects non-numeric or malformed content fields", () => {
    expect(
      validateEntry({ ...e, people: ["2", "8"] } as unknown as Entry).length,
    ).toBeGreaterThan(0);
    expect(
      validateEntry({ ...e, duration: undefined } as unknown as Entry).length,
    ).toBeGreaterThan(0);
  });
});
