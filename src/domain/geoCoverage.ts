import type {Entry,GeoVerification} from './types';
import {geoClaimErrors,trustedGeo,localToday,geoLabel} from './evidence.ts';
export function geoCoverage(entries:Entry[],claims:GeoVerification[],candidateIds:string[],today=localToday()) {
 const rows=entries.filter(e=>e.kind==='venue').map(e=>{
  const g=claims.find(g=>g.venueId===e.id);
  const trusted=trustedGeo(e,today);
  const errors=g?geoClaimErrors(g,e.id,today):[];
  const state=trusted?'verified':g?.status==='rejected'?'rejected':g?.status==='verified' && errors.length?'invalid':g?.status==='verified' && geoLabel(e,today).startsWith('Điểm tòa nhà')?'building':g?.status==='verified' && geoLabel(e,today).includes('hết hạn')?'expired':g?.status==='verified'?'review_required':g?.status==='review_required'?'review_required':g?.status==='candidate'||candidateIds.includes(e.id)?'candidate':'unreviewed';
  return {id:e.id,title:e.title,area:e.area??'unknown',categoryIds:e.categoryIds??[],state,label:geoLabel(e,today),sources:e.sources.map(s=>s.url),errors:g?geoClaimErrors(g,e.id,today):[]};
 }).sort((a,b)=>a.id.localeCompare(b.id));
 const summary=Object.fromEntries(['verified','building','review_required','candidate','expired','invalid','rejected','unreviewed'].map(state=>[state,rows.filter(r=>r.state===state).length]));
 const group=(keys:string[])=>Object.fromEntries([...new Set(keys)].sort().map(key=>[key,{total:rows.filter(r=>r.area===key||r.categoryIds.includes(key)).length,verified:rows.filter(r=>(r.area===key||r.categoryIds.includes(key))&&r.state==='verified').length}]));
 return {asOf:today,summary,byArea:group(rows.map(r=>r.area)),byCategory:group(rows.flatMap(r=>r.categoryIds)),venues:rows};
}
