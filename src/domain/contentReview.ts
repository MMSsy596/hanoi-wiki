import type {Entry} from './types';
import {hasFact,validDate} from './evidence.ts';
const normalized=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
export function reviewContent(entries:Entry[],today:string) {
 if(!validDate(today)) throw Error('Ngày báo cáo không hợp lệ');
 const sources=entries.flatMap(e=>e.sources.map(s=>{
  const checked=s.evidence?.checkedAt??s.checked;const days=s.evidence?.reviewAfterDays??30;
  const due=validDate(checked)?new Date(new Date(checked+'T00:00:00Z').getTime()+days*86400000).toISOString().slice(0,10):'';
  return {id:e.id,url:s.url,checkedAt:checked,dueAt:due,freshness:!due?'invalid':due<today?'stale':due===today?'due':'fresh',weakEvidence:!s.evidence || ['directory','editorial'].includes(s.evidence.sourceType)};
 })).sort((a,b)=>a.id.localeCompare(b.id)||a.url.localeCompare(b.url));
 const venues=entries.filter(e=>e.kind==='venue');
 const duplicates:{ids:string[];reason:string}[]=[];
 for(let i=0;i<venues.length;i++) for(let j=i+1;j<venues.length;j++) {
  const a=venues[i],b=venues[j];
  if(normalized(a.title)===normalized(b.title) || (!!a.address && normalized(a.address)===normalized(b.address??''))) duplicates.push({ids:[a.id,b.id].sort(),reason:a.parentVenueId===b.id || b.parentVenueId===a.id || (!!a.parentVenueId && a.parentVenueId===b.parentVenueId)?'Cùng tòa nhà; có thể là hai cơ sở khác nhau':'Tên/địa chỉ gần như trùng; cần đối chiếu'});
 }
 const reviewDue=venues.map(e=>{
  const missingEvidence=['geo','price','capacity','hours'].filter(f=>!hasFact(e,f as 'geo'|'price'|'capacity'|'hours'));
  const missingClaim=[...(e.cost!==null && !hasFact(e,'price')?['price']:[]),...(e.verifiedCapacity!=null && !hasFact(e,'capacity')?['capacity']:[]),...(e.geoQuality==='verified' && !e.geoVerification?['geo']:[])];
  const stale=sources.filter(s=>s.id===e.id && ['stale','due','invalid'].includes(s.freshness)).length;
  return {id:e.id,title:e.title,area:e.area,categories:e.categoryIds??[],missingEvidence,missingClaim,priorityScore:missingClaim.length*10+stale*3+missingEvidence.length,reason:'Ưu tiên theo thiếu bằng chứng và hạn review; không có số liệu độ phổ biến'};
 }).sort((a,b)=>b.priorityScore-a.priorityScore||a.id.localeCompare(b.id));
 return {asOf:today,sources,duplicates:duplicates.sort((a,b)=>a.ids.join().localeCompare(b.ids.join())),reviewDue};
}
export async function probeSource(url:string,fetcher:typeof fetch=fetch,delayMs=250) {
 for(let attempt=0;attempt<2;attempt++) {
  try {
   const r=await fetcher(url,{signal:AbortSignal.timeout(8000),headers:{'User-Agent':'ChotKeoWiki-SourceReview/1.0 (source health only)','Range':'bytes=0-0'}});
   await r.body?.cancel();
   if((r.status===429 || r.status>=500) && attempt===0) {await new Promise(r=>setTimeout(r,delayMs));continue;}
   const state=r.status===403?'blocked':r.status===429?'rate_limited':r.status===404||r.status===410?'not_found':r.status>=500?'server_error':r.ok?'reachable':'http_error';
   return {state,status:r.status};
  } catch(error) {
   if(attempt===0) {await new Promise(r=>setTimeout(r,delayMs));continue;}
   return {state:(error as Error).name==='TimeoutError'?'timeout':'network_error',status:null};
  }
 }
 throw Error('Probe không có kết quả');
}
