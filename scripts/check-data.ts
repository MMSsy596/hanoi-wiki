import { evidenceWarnings } from "../src/domain/evidence.ts";
import {priceQuotes} from '../src/data/priceQuotes.ts';
import {quoteErrors,quoteConflicts} from '../src/domain/pricing.ts';
import { geoClaimErrors } from '../src/domain/evidence.ts';
import { geoVerifications } from '../src/data/geoVerifications.ts';
import { entryRelations, scenarios } from "../src/domain/scenarios.ts";
import { catalog, collections } from "../src/data/catalog.ts";
import { validateEntry } from "../src/domain/engine.ts";
const errors: string[] = [];
const ids = new Set<string>();
const quoteIds=new Set<string>();
for(const q of priceQuotes) {
 if(quoteIds.has(q.quoteId)||!catalog.some(e=>e.id===q.venueId&&e.kind==='venue'))errors.push('Quote trùng hoặc thiếu venue: '+q.quoteId);
 quoteIds.add(q.quoteId);errors.push(...quoteErrors(q).map(s=>q.quoteId+': '+s));
 if(quoteConflicts(q,priceQuotes).length)errors.push(q.quoteId+': quote giá xung đột cùng điều kiện');
}
const claimIds = new Set<string>();
for (const g of geoVerifications) {
 if (claimIds.has(g.venueId) || !catalog.some(e=>e.id===g.venueId && e.kind==='venue')) errors.push('Claim trùng hoặc thiếu venue: '+g.venueId);
 claimIds.add(g.venueId);
 errors.push(...geoClaimErrors(g,g.venueId).map(s=>g.venueId+': '+s));
}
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
for (const relation of entryRelations(catalog)) {
  if (
    !ids.has(relation.toId) ||
    (!ids.has(relation.fromId) &&
      !scenarios.some((s) => s.id === relation.fromId))
  )
    errors.push(
      "Quan hệ nội dung thiếu tham chiếu: " +
        relation.fromId +
        " -> " +
        relation.toId,
    );
}
for (const e of catalog) {
  if (e.parentVenueId && !ids.has(e.parentVenueId))
    errors.push(e.id + ": thiếu tòa nhà cha");
  const warnings = evidenceWarnings(e);
  if (warnings.length) console.warn(e.id + ": " + warnings.join("; "));
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Content gate passed: ${catalog.length} entries, ${collections.length} collections. ${catalog.filter((e) => e.kind === "venue").length} venues have source references; coordinates approximate, venue prices unknown.`,
  );
