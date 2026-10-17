import { it, expect } from "vitest";
import { catalog } from "../src/data/catalog";
import {
  categories,
  matchesCategory,
  matchesTopic,
} from "../src/data/taxonomy";
it("covers every new category with at least three sourced venues", () => {
  for (const c of categories) {
    const entries = catalog.filter(
      (e) => e.kind === "venue" && matchesCategory(e, c.id),
    );
    expect(entries.length, c.name).toBeGreaterThanOrEqual(3);
    for (const e of entries) expect(e.sources.length, e.id).toBeGreaterThan(0);
  }
});
it("supports multiple categories without duplicating a venue", () => {
  const gogi = catalog.find((e) => e.id === "gogi-times-city")!;
  expect(gogi).toBeDefined();
  expect(matchesCategory(gogi, "nuong")).toBe(true);
  expect(matchesCategory(gogi, "han")).toBe(true);
  expect(matchesCategory(gogi, "pho")).toBe(false);
  expect(matchesTopic(gogi, "food")).toBe(true);
});
it("preserves old topic browsing and rejects unknown categories", () => {
  const cafe = catalog.find((e) => e.id === "cong-truc-bach")!;
  expect(matchesTopic(cafe, "chill")).toBe(true);
  expect(matchesTopic(cafe, "drinks")).toBe(true);
  expect(matchesCategory(cafe, "missing-category")).toBe(false);
});
it("only refers to known, nonrepeated category ids", () => {
  for (const e of catalog) {
    const ids = e.categoryIds ?? [];
    expect(new Set(ids).size, e.id).toBe(ids.length);
    expect(
      ids.every((id) => categories.some((c) => c.id === id)),
      e.id,
    ).toBe(true);
  }
});

import { recommend, validateEntry } from "../src/domain/engine";
import type { Context, Entry } from "../src/domain/types";
const context: Context = {
  people: 4,
  budget: 150000,
  minutes: 240,
  area: "all",
  space: "any",
  mood: "all",
  kind: "any",
  age: 18,
  strictBudget: false,
};
it("keeps category and budget constraints in recommendations", () => {
  const results = recommend(catalog, { ...context, categoryId: "lau" });
  expect(results.length).toBeGreaterThan(0);
  expect(results.every((r) => matchesCategory(r.entry, "lau"))).toBe(true);
  expect(
    recommend(catalog, { ...context, categoryId: "lau", strictBudget: true }),
  ).toEqual([]);
  expect(recommend(catalog, { ...context, categoryId: "unknown" })).toEqual([]);
});
it("keeps seasonal flower markets browsable but out of automatic suggestions", () => {
  const seasonal = catalog.find((e) => e.id === "cho-hoa-hang-luoc")!;
  expect(seasonal.availability).toBe("seasonal");
  expect(matchesCategory(seasonal, "cho-hoa")).toBe(true);
  expect(recommend([seasonal], context)).toEqual([]);
});
it("validates taxonomy in editorial imports while retaining old entries", () => {
  const entry = catalog[0];
  expect(validateEntry({ ...entry, categoryIds: undefined })).toEqual([]);
  expect(validateEntry({ ...entry, categoryIds: ["unknown"] })).toContain(
    "Danh mục không hợp lệ hoặc bị trùng",
  );
  expect(validateEntry({ ...entry, categoryIds: ["lau", "lau"] })).toContain(
    "Danh mục không hợp lệ hoặc bị trùng",
  );
  expect(
    validateEntry({ ...entry, categoryIds: 23 } as unknown as Entry),
  ).toContain("Danh mục không hợp lệ hoặc bị trùng");
});

it("covers requested entertainment categories with sourced choices and booking context", () => {
  for (const id of ["bida", "music-box", "cau-long", "gaming"]) {
    expect(
      categories.some((c) => c.id === id && c.group === "outing"),
      id,
    ).toBe(true);
    const venues = catalog.filter(
      (e) => e.kind === "venue" && matchesCategory(e, id),
    );
    expect(venues.length, id).toBeGreaterThanOrEqual(3);
    for (const venue of venues) {
      expect(venue.cost, venue.id).toBeNull();
      expect(venue.sources[0].scope, venue.id).toBeTruthy();
      expect(venue.tips.length, venue.id).toBeGreaterThan(0);
    }
  }
});
