import type { Entry } from './types';
import { trustedGeo, evidenceWarnings } from './evidence.ts';
export function verificationQueue(entries: Entry[], data: {license:string;licenseUrl:string;candidates:{venueId:string;osmUrl:string;scope:string}[]},today?:string) {
 return data.candidates.map(c=>{
  const e=entries.find(e=>e.id===c.venueId);
  if(!e || e.kind!=='venue') throw Error('Ứng viên không khớp venue: '+c.venueId);
  return {id:e.id,title:e.title,address:e.address,mapCandidate:c,source:c.osmUrl,license:data.license,licenseUrl:data.licenseUrl,
   candidateReason:c.scope,missingEvidence:['Tọa độ đúng cơ sở/lối vào','Sai số có giải thích','Quyết định duyệt còn hạn'],
   reviewPriority:e.parentVenueId ? 'building_match_required' : 'exact_point_required',sourceUrls:e.sources.map(s=>s.url),
   geoQuality:trustedGeo(e,today)?'verified':'approximate',warnings:evidenceWarnings(e,today)};
 }).sort((a,b)=>a.id.localeCompare(b.id));
}
