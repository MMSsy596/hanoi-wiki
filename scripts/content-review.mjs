import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalog} from '../src/data/catalog.ts';
import {reviewContent,probeSource} from '../src/domain/contentReview.ts';
import {localToday} from '../src/domain/evidence.ts';
import {priceQuotes} from '../src/data/priceQuotes.ts';
import {quoteErrors,quoteConflicts} from '../src/domain/pricing.ts';
import {ingestCandidates} from '../src/domain/quoteIngestion.ts';
import {decisionErrors} from '../src/domain/quoteReview.ts';
const asOf=process.env.REVIEW_DATE??localToday();
const report=reviewContent(catalog,asOf);
report.priceQuotes=priceQuotes.map(q=>({quoteId:q.quoteId,sourceUrl:q.sourceUrl,checkedAt:q.checkedAt,errors:quoteErrors(q,asOf),conflicts:quoteConflicts(q,priceQuotes).map(o=>o.quoteId),stale:new Date(q.checkedAt+'T00:00:00Z').getTime()+q.reviewAfterDays*86400000<new Date(asOf+'T00:00:00Z').getTime()}));
// Queue nghiên cứu chỉ phục vụ báo cáo offline; không cấp quyền xuất bản từ quyết định trong file.
report.researchQueues=[];
for(const [batch,file] of [['01','seed-candidates-2026-10-18.json'],['02','batch-02-candidates.json']]){
 let packet;try{packet=JSON.parse(await readFile('docs/research/'+file,'utf8'));}catch(error){if(error.code==='ENOENT')continue;throw error;}
 const staged=ingestCandidates(packet,catalog,asOf);
 let observations=packet.sourceObservations??[];
 if(!packet.sourceObservations){try{observations=JSON.parse(await readFile(`docs/research/batch-${batch}-source-observations.json`,'utf8')).observations??[];}catch(error){if(error.code!=='ENOENT')throw error;}}
 let decisions=[];try{decisions=JSON.parse(await readFile(`docs/research/batch-${batch}-decisions.json`,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
 report.researchQueues.push({batch,publicationStatus:'RESEARCH_ONLY',venues:staged.venues,quotes:staged.quotes.map(r=>({...r,reviewDueOn:r.quote.checkedAt?new Date(new Date(r.quote.checkedAt+'T00:00:00Z').getTime()+r.quote.reviewAfterDays*86400000).toISOString().slice(0,10):null})),promotions:staged.promotions,brandOnly:staged.brandOnly,decisionErrors:decisions.flatMap(r=>decisionErrors(r,asOf).map(error=>({quoteId:typeof r?.quoteId==='string'?r.quoteId:'invalid-decision',error}))),unsigned:decisions.filter(r=>!r.reviewer||r.decision==='HOLD').length,observations,missingBranchPrice:staged.venues.filter(v=>!v.offers).map(v=>v.venueId),coverage:{category:Object.fromEntries([...new Set(packet.venues.map(v=>v.category??'unclassified'))].map(k=>[k,packet.venues.filter(v=>(v.category??'unclassified')===k).length])),area:Object.fromEntries([...new Set(packet.venues.map(v=>v.area??'unconfirmed'))].map(k=>[k,packet.venues.filter(v=>(v.area??'unconfirmed')===k).length]))}});
}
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
await writeFile('output/content-review.md',`# Đối chiếu nội dung ${asOf}\n\nFingerprint: ${report.fingerprint}\n\nChỉ phát hiện vấn đề, không xác minh lại cơ sở. HTTP 200 không xác nhận đang mở; 403/429 không có nghĩa đã đóng.\n\n`+report.researchQueues.map(q=>`- Batch ${q.batch}: ${q.venues.length} địa điểm, ${q.quotes.length} giá chờ duyệt, ${q.unsigned} quyết định chưa ký; ${q.missingBranchPrice.length} địa điểm chưa có giá. Lỗi hồ sơ: ${q.decisionErrors.length}. Promo: ${q.promotions.map(p=>p.id+' '+p.state).join(', ')||'không có'}. Xem JSON để đối chiếu ngày fact, xung đột và phạm vi từng dòng.`).join('\n')+'\n\n'+report.reviewDue.map(r=>`- ${r.title} (${r.id}) — ưu tiên ${r.priorityScore}; thiếu: ${r.missingEvidence.join(', ')}`).join('\n'));
console.log(`Content review: ${report.sources.length} sources, ${report.reviewDue.length} venues, ${report.duplicates.length} duplicate candidates; ${report.fingerprint}`);
