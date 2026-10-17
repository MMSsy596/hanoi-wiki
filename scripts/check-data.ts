import { catalog, collections } from "../src/data/catalog.ts";
import { validateEntry } from "../src/domain/engine.ts";
const errors: string[] = [];
const ids = new Set<string>();
for (const e of catalog) {
  if (ids.has(e.id)) errors.push(`${e.id}: mã trùng`);
  ids.add(e.id);
  errors.push(...validateEntry(e).map((s) => `${e.id}: ${s}`));
  if (e.status !== "published")
    errors.push(`${e.id}: bản nháp không được đưa vào catalog công khai`);
}
for (const c of collections)
  for (const id of c.ids)
    if (!ids.has(id)) errors.push(`Collection ${c.id}: thiếu ${id}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Content gate passed: ${catalog.length} entries, ${collections.length} collections. ${catalog.filter((e) => e.kind === "venue").length} venues have source references; coordinates approximate, venue prices unknown.`,
  );
