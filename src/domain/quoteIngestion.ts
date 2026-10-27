import type {Entry} from './types';
import type {PriceQuote,PriceUnit,TicketClass} from './pricing';
import {integer,priceUnits} from './pricing.ts';
import {validDate} from './evidence.ts';
type State='APPROVABLE_REFERENCE'|'HOLD_EVIDENCE'|'HOLD_UNIT'|'HOLD_BRANCH'|'HOLD_STALE'|'HOLD_PRICE'|'HOLD_GEO'|'REJECTED';
type Obj=Record<string,unknown>;
const obj=(v:unknown):v is Obj=>!!v&&typeof v==='object'&&!Array.isArray(v);
const string=(v:unknown)=>typeof v==='string'?v.slice(0,500).replace(/[\r\n]/g,' '):'';
const https=(url:string)=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
export function ingestCandidates(input:unknown,catalog:Entry[],today:string) {
 if(!obj(input)||input.schema!=='hanoi-wiki-research-candidate-v1'||!validDate(input.researchedOn)||input.researchedOn>today||!validDate(today)||!Array.isArray(input.venues)||input.venues.length>200)throw Error('Packet nghiên cứu không hợp lệ');
 const quotes:{quote:PriceQuote;states:State[];humanReview:'REQUIRED';sourceStatus:string;evidence:{httpReachable:'UNVERIFIED';pageReadable:'UNVERIFIED';factExtracted:'UNVERIFIED';operatorEvidence:false;humanReviewed:false;coverage:Record<string,boolean>}}[]=[];
 const venues:{venueId:string;name:string;existing:boolean;states:State[];sourceUrls:string[];offers:number}[]=[];
 for(const raw of input.venues) {
  if(!obj(raw)||!Array.isArray(raw.offers)||raw.offers.length>100)throw Error('Venue/offer không hợp lệ');
  const venueId=string(raw.venueId),existing=catalog.some(e=>e.id===venueId&&e.kind==='venue');
  const sourceUrls=Array.isArray(raw.sourceUrls)?raw.sourceUrls.map(string):[];
  venues.push({venueId,name:string(raw.name),existing,states:[...(existing?[]:['HOLD_BRANCH' as const]),'HOLD_GEO',...(raw.offers.length?[]:['HOLD_PRICE' as const])],sourceUrls,offers:raw.offers.length});
  for(const offer of raw.offers) {
   if(!obj(offer))throw Error('Offer không phải object');
   const states:State[]=[];const sourceUrl=string(offer.sourceUrl),unit=priceUnits.includes(offer.unit as PriceUnit)?offer.unit as PriceUnit:'unknown';
   const price=offer.priceVnd;
   if(!https(sourceUrl)||!venueId||!string(offer.id)||!string(offer.label))states.push('REJECTED');
   if(unit==='unknown'||(unit.endsWith('_hour')&&!integer(offer.billingBlockMinutes,1440))||string(offer.quoteStatus).includes('UNIT'))states.push('HOLD_UNIT');
   if(!existing||string(offer.branchId)!==venueId||string(offer.quoteStatus).includes('BRANCH'))states.push('HOLD_BRANCH');
   // Ngày tạo packet không chứng minh ngày đối chiếu từng giá; feed không được tự nhận đã duyệt nguồn.
   const checkedAt=validDate(offer.checkedAt)?offer.checkedAt:'';
   if(!checkedAt||/403|404|JS_ONLY|SCREENSHOT|CONFLICT|BLOCKED|UNREADABLE/i.test(string(offer.evidenceStatus)))states.push('HOLD_EVIDENCE');
   if(checkedAt>today||/\/20(0\d|1\d|2[0-5])\//.test(sourceUrl)||new Date(checkedAt+'T00:00:00Z').getTime()+30*86400000<new Date(today+'T00:00:00Z').getTime())states.push('HOLD_STALE');
   if(!integer(price))states.push('HOLD_PRICE');
   const eligibility=string(offer.eligibility);let ticketClass:TicketClass='unspecified';
   if(/adult_standard/.test(eligibility))ticketClass='standard';else if(/student|pupil/.test(eligibility))ticketClass='student';else if(/child/.test(eligibility))ticketClass='child';
   const q:PriceQuote={quoteId:venueId+'--'+string(offer.id),venueId,serviceId:string(offer.serviceId)||string(offer.id),displayName:string(offer.label),unit,minVnd:integer(price)?price:0,maxVnd:integer(price)?price:0,sourceUrl,checkedAt,reviewAfterDays:30,provenance:'unknown',publishState:'candidate',notes:[...(Array.isArray(offer.conditions)?offer.conditions.map(string):[]),'Research-only; đơn vị/chi nhánh/điều kiện phải được reviewer duyệt.'],eligibility,ticketClass,...(integer(offer.billingBlockMinutes,1440)?{billingBlockMinutes:offer.billingBlockMinutes}:{}),...(integer(offer.serviceLimitPeople,100)?{maxPeople:offer.serviceLimitPeople}:{}),...(Array.isArray(offer.includes)?{includedServiceIds:offer.includes.map(string)}:{})};
   if(['weekday','weekend_or_holiday','all'].includes(String(offer.dayClass)))q.dayClass=offer.dayClass as PriceQuote['dayClass'];
   if(obj(offer.timeSlot)&&typeof offer.timeSlot.start==='string'&&typeof offer.timeSlot.end==='string')q.timeSlot={start:offer.timeSlot.start,end:offer.timeSlot.end};
   quotes.push({quote:q,states:states.length?[...new Set(states)]:['APPROVABLE_REFERENCE'],humanReview:'REQUIRED',sourceStatus:string(offer.evidenceStatus),evidence:{httpReachable:'UNVERIFIED',pageReadable:'UNVERIFIED',factExtracted:'UNVERIFIED',operatorEvidence:false,humanReviewed:false,coverage:{sourceUrl:https(sourceUrl),checkedAt:!!checkedAt,unit:unit!=='unknown',price:integer(price),branch:existing&&string(offer.branchId)===venueId,conditions:Array.isArray(offer.conditions)}}});
  }
 }
 const keys=new Map<string,typeof quotes>();
 for(const row of quotes) {
  const q=row.quote;const key=[q.venueId,q.serviceId,q.dayClass??'all',JSON.stringify(q.timeSlot??null),q.eligibility??''].join('|');
  keys.set(key,[...(keys.get(key)??[]),row]);
 }
 for(const rows of keys.values())if(rows.length>1)for(const row of rows)row.states=[...new Set([...row.states.filter(s=>s!=='APPROVABLE_REFERENCE'),'HOLD_PRICE' as const])];
 const promotions=Array.isArray(input.promotions)?input.promotions.filter(obj).map(p=>({id:string(p.id),venueId:string(p.venueId),sourceUrl:string(p.sourceUrl),startDate:string(p.startDate),endDate:string(p.endDate),state:!https(string(p.sourceUrl))||!validDate(p.startDate)||!validDate(p.endDate)||p.startDate>p.endDate?'HOLD_EVIDENCE':p.endDate<today?'HOLD_EXPIRED':'HUMAN_REVIEW_REQUIRED',autoApplied:false})):[];
 const brandOnly=Array.isArray(input.unmatchedBrandPrices)?input.unmatchedBrandPrices.filter(obj).map(b=>({name:string(b.name??b.brand),sourceUrl:string(b.sourceUrl),state:'HOLD_BRANCH'})):[];
 return {schema:'chot-keo-quote-review-v1',researchedOn:input.researchedOn,asOf:today,publicationStatus:'RESEARCH_ONLY',quotes:quotes.sort((a,b)=>a.quote.quoteId.localeCompare(b.quote.quoteId)),venues,promotions,brandOnly};
}
