import { it, expect } from "vitest";
import { catalog, collections } from "../src/data/catalog";
import { validateEntry, recommend } from "../src/domain/engine";
it("validates all public content and unique ids", () => {
  expect(new Set(catalog.map((e) => e.id)).size).toBe(catalog.length);
  for (const e of catalog) {
    expect(validateEntry(e), e.id).toEqual([]);
    expect(e.status).toBe("published");
  }
});
it("resolves curated references", () => {
  for (const c of collections)
    for (const id of c.ids)
      expect(
        catalog.some((e) => e.id === id),
        id,
      ).toBe(true);
});
it("keeps venue unknown costs and approximate pins honest", () => {
  for (const e of catalog.filter((e) => e.kind === "venue")) {
    expect(e.sources.length).toBeGreaterThan(0);
    expect(e.cost).toBeNull();
    expect(e.geoQuality).toBe("approximate");
  }
});
it("has suggestions for core contexts and never exceeds hard budget", () => {
  for (const people of [2, 4, 6, 10])
    for (const budget of [0, 50000, 150000, 300000]) {
      const result = recommend(catalog, {
        people,
        budget,
        minutes: 180,
        area: "all",
        space: "indoor",
        mood: "all",
        kind: "any",
        age: 18,
        strictBudget: true,
      });
      expect(result.length).toBeGreaterThan(2);
      for (const r of result)
        expect(r.entry.cost![1]).toBeLessThanOrEqual(budget);
    }
});
