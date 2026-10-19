import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalog} from '../src/data/catalog.ts';
import {reviewContent,probeSource} from '../src/domain/contentReview.ts';
import {localToday} from '../src/domain/evidence.ts';
import {priceQuotes} from '../src/data/priceQuotes.ts';
import {quoteErrors,quoteConflicts} from '../src/domain/pricing.ts';
const asOf=process.env.REVIEW_DATE??localToday();
const report=reviewContent(catalog,asOf);
report.priceQuotes=priceQuotes.map(q=>({quoteId:q.quoteId,sourceUrl:q.sourceUrl,checkedAt:q.checkedAt,errors:quoteErrors(q,asOf),conflicts:quoteConflicts(q,priceQuotes).map(o=>o.quoteId),stale:new Date(q.checkedAt+'T00:00:00Z').getTime()+q.reviewAfterDays*86400000<new Date(asOf+'T00:00:00Z').getTime()}));
const candidates=JSON.parse(await readFile('src/data/geoReviewCandidates.json','utf8'));
report.geoCandidates={license:candidates.license,licenseUrl:candidates.licenseUrl,venueIds:candidates.candidates.map(c=>c.venueId).sort()};
// Chọn đa dạng khu vực/danh mục từ mức ưu tiên, không suy đoán độ phổ biến.
const selected=[];const seen=new Set();
for(const row of report.reviewDue) {const group=row.area+':'+row.categories[0];if(!seen.has(group)){selected.push(row.id);seen.add(group);}if(selected.length===20)break;}
for(const row of report.reviewDue) {if(selected.length===20)break;if(!selected.includes(row.id))selected.push(row.id);}
report.priorityTwenty=selected;
report.coverage={areas:Object.fromEntries([...new Set(report.reviewDue.map(r=>r.area))].sort().map(a=>[a,report.reviewDue.filter(r=>r.area===a).length])),categories:Object.fromEntries([...new Set(report.reviewDue.flatMap(r=>r.categories))].sort().map(c=>[c,report.reviewDue.filter(r=>r.categories.includes(c)).length]))};
if(process.argv.includes('--probe')) {
 let cache={};try{cache=JSON.parse(await readFile('output/source-probe-cache.json','utf8'));}catch{/* Lần đầu chưa có cache. */}
 const urls=[...new Set(report.sources.map(s=>s.url))];let cursor=0;const probes={};
 await Promise.all(Array.from({length:2},async()=>{while(cursor<urls.length){const url=urls[cursor++];const cached=cache[url];const value=cached && Date.now()-cached.checkedAtMs<86400000?cached:{...await probeSource(url),checkedAtMs:Date.now()};cache[url]=value;probes[url]=value;}}));
 report.probes=Object.fromEntries(Object.entries(probes).sort());
 await mkdir('output',{recursive:true});await writeFile('output/source-probe-cache.json',JSON.stringify(cache,null,2));
}
report.fingerprint=createHash('sha256').update(JSON.stringify(report)).digest('hex');
await mkdir('output',{recursive:true});
await writeFile('output/content-review.json',JSON.stringify(report,null,2));
await writeFile('output/content-review.md',`# Đối chiếu nội dung ${asOf}\n\nFingerprint: ${report.fingerprint}\n\nChỉ phát hiện vấn đề, không xác minh lại cơ sở. HTTP 200 không xác nhận đang mở; 403/429 không có nghĩa đã đóng.\n\n`+report.reviewDue.map(r=>`- ${r.title} (${r.id}) — ưu tiên ${r.priorityScore}; thiếu: ${r.missingEvidence.join(', ')}`).join('\n'));
console.log(`Content review: ${report.sources.length} sources, ${report.reviewDue.length} venues, ${report.duplicates.length} duplicate candidates; ${report.fingerprint}`);
