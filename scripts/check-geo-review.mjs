import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {catalog} from '../src/data/catalog.ts';
import {geoVerifications} from '../src/data/geoVerifications.ts';
import {geoClaimErrors,localToday} from '../src/domain/evidence.ts';
import {geoCoverage} from '../src/domain/geoCoverage.ts';
const today=process.env.REVIEW_DATE??localToday();
const ids=new Set();const errors=[];
for(const g of geoVerifications) {
 if(ids.has(g.venueId)||!catalog.some(e=>e.id===g.venueId&&e.kind==='venue')) errors.push('Claim trùng/không có venue: '+g.venueId);
 ids.add(g.venueId);errors.push(...geoClaimErrors(g,g.venueId,today).map(e=>g.venueId+': '+e));
}
const candidates=JSON.parse(await readFile('src/data/geoReviewCandidates.json','utf8'));
const report=geoCoverage(catalog,geoVerifications,candidates.candidates.map(c=>c.venueId),today);
await mkdir('output',{recursive:true});await writeFile('output/geo-review-coverage.json',JSON.stringify({...report,license:candidates.license,licenseUrl:candidates.licenseUrl},null,2));
console.log(JSON.stringify(report.summary));
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('Geo schema PASS; validator không chứng minh sự thật và không nâng hạng pin.');
