import type { Context, Entry } from "./types";
import { recommend } from "./engine.ts";
export function recommendationGroups(entries: Entry[], c: Context) {
  const strict = recommend(entries, {
    ...c,
    strictBudget: true,
    exploreUnknownCapacity: false,
  });
  const exploratory = recommend(entries, {
    ...c,
    strictBudget: false,
    exploreUnknownCapacity: true,
  }).filter(
    (r) =>
      (r.entry.cost === null ||
        (r.entry.kind === "venue" && r.entry.verifiedCapacity == null)) &&
      (!r.entry.cost || r.entry.cost[1]*(c.budgetMode==='group'?c.people:1) <= c.budget),
  );
  return { strict, exploratory };
}
