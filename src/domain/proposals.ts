import type {Context,Entry} from './types';
import {recommend,distanceKm} from './engine.ts';
import {trustedGeo} from './evidence.ts';
import {scenarios,entryRelations} from './scenarios.ts';
export interface ProposalLeg {
 activityId?:string; venueId?:string; buildingId?:string; title:string; durationMinutes:number;
 budgetKnownPerPerson:[number,number]|null; budgetUnknownReason?:string;
 locationConfidence:'unknown'|'approximate'|'verified'; rationale:string[];
}
export interface ScenarioProposal {
 scenarioId:string;legs:ProposalLeg[];knownTotalPerPerson:[number,number];unknownCostLegs:number;
 totalMinutes:number;travelTimeStatus:'unknown';warnings:string[];
}
const legKey=(l:ProposalLeg)=>[l.activityId,l.venueId].join(':');
export const proposalKey=(p:ScenarioProposal)=>p.legs.map(legKey).join('|');
function compose(legs:ProposalLeg[],scenarioId:string,buffer:number):ScenarioProposal {
 const knownTotalPerPerson:[number,number]=[0,0];
 for(const l of legs) if(l.budgetKnownPerPerson) {knownTotalPerPerson[0]+=l.budgetKnownPerPerson[0];knownTotalPerPerson[1]+=l.budgetKnownPerPerson[1];}
 const unknownCostLegs=legs.filter(l=>!l.budgetKnownPerPerson).length;
 return {scenarioId,legs,knownTotalPerPerson,unknownCostLegs,totalMinutes:legs.reduce((n,l)=>n+l.durationMinutes,0)+Math.max(0,legs.length-1)*buffer,travelTimeStatus:'unknown',warnings:[
  `Khoảng đệm ${buffer} phút do nhóm chọn, không phải thời gian di chuyển. Chưa đặt chỗ hoặc xác nhận giờ mở cửa.`,
  ...(unknownCostLegs?[`${unknownCostLegs} khoản cần xác nhận; tổng chỉ là phần đã biết, chưa bảo đảm đủ ngân sách.`]:[]),
  ...(legs.some(l=>!l.venueId)?['Hoạt động tự tổ chức cần nhóm chọn nơi phù hợp; dự trù chưa bao gồm thuê địa điểm.']:[]),
  ...(legs.length<2?['Chưa đủ dữ liệu ghép hai điểm phù hợp.']:[]),
 ]};
}
export function swapProposalLeg(p:ScenarioProposal,index:number,leg:ProposalLeg,c:Context,buffer:number):ScenarioProposal|null {
 if(!p.legs[index]) return null;
 const next=compose(p.legs.map((l,i)=>i===index?leg:l),p.scenarioId,buffer);
 const buildings=next.legs.filter(l=>l.venueId).map(l=>l.buildingId??l.venueId);
 if(new Set(buildings).size!==buildings.length) return null;
 if(next.totalMinutes>c.minutes || next.knownTotalPerPerson[1]>c.budget || new Set(next.legs.map(l=>l.activityId)).size!==next.legs.length || new Set(next.legs.filter(l=>l.venueId).map(l=>l.venueId)).size!==next.legs.filter(l=>l.venueId).length) return null;
 return next;
}
export function scenarioProposals(entries:Entry[],c:Context,scenarioId:string,explore:boolean,buffer=15):ScenarioProposal[] {
 const scenario=scenarios.find(s=>s.id===scenarioId);
 if(!scenario || !Number.isInteger(buffer) || buffer<0 || buffer>180) return [];
 // Giữ nguyên bộ lọc loại nội dung. Quan hệ danh mục là gợi ý biên tập, không chứng minh dịch vụ/giá trọn gói.
 const effective={...c,space:scenario.space==='indoor'?'indoor' as const:c.space,strictBudget:!explore,exploreUnknownCapacity:explore};
 if(scenario.space==='indoor' && c.space==='outdoor') return [];
 const eligible=recommend(entries,{...effective,kind:'any'}).map(r=>r.entry);
 const activities=eligible.filter(e=>e.kind!=='venue' && (scenario.ids as readonly string[]).includes(e.id) && (c.kind==='any' || c.kind==='venue' || c.kind===e.kind));
 const relations=entryRelations(entries);
 const candidates:ProposalLeg[]=[];
 for(const a of activities) {
  const venues=eligible.filter(v=>v.kind==='venue' && relations.some(r=>r.type==='activityVenue' && r.fromId===a.id && r.toId===v.id));
  if(c.kind!=='venue') candidates.push({activityId:a.id,title:a.title,durationMinutes:a.duration,budgetKnownPerPerson:a.cost,locationConfidence:'unknown',rationale:['Phù hợp bối cảnh '+scenario.title,'Tự tổ chức; nhóm cần chọn nơi']});
  for(const v of venues) {
   // Chỉ lấy giá venue khi hoạt động không có khoản riêng; chưa biết bao gồm gì thì cả leg vẫn unknown.
   const cost=a.cost?.[1]===0?v.cost:null;
   candidates.push({activityId:a.id,venueId:v.id,buildingId:v.parentVenueId??v.id,title:a.title+' — '+v.title,durationMinutes:a.duration,budgetKnownPerPerson:cost,budgetUnknownReason:cost?undefined:'Cần xác nhận giá và phạm vi dịch vụ; không cộng hai lần dự trù hoạt động/quán.',locationConfidence:trustedGeo(v)?'verified':'approximate',rationale:[`Quan hệ biên tập theo chủ đề; liên hệ xác nhận ${v.title}`,v.verifiedCapacity==null?`Chưa xác nhận sức chứa cho ${c.people} người`:`Giới hạn công bố ${v.verifiedCapacity} người`,v.area===c.area?'Cùng khu vực đã chọn; chưa xác minh tuyến đường':'Vị trí cần đối chiếu trước khi đi']});
  }
 }
 const allowed=candidates.filter(l=>explore || l.budgetKnownPerPerson!==null).sort((a,b)=>Number(!!b.venueId)-Number(!!a.venueId)||legKey(a).localeCompare(legKey(b)));
 const results:ScenarioProposal[]=[];const seen=new Set<string>();
 for(let offset=0;offset<allowed.length && results.length<3;offset++) {
  const legs:ProposalLeg[]=[];const usedActivities=new Set<string>();const usedBuildings=new Set<string>();
  const rotated=[...allowed.slice(offset),...allowed.slice(0,offset)];
  const anchor=entries.find(e=>e.id===rotated[0]?.venueId);
  const nearby=(l:ProposalLeg)=>{
   const v=entries.find(e=>e.id===l.venueId);
   if(!anchor || !v) return 0;
   return (v.area===anchor.area?100:0)+(trustedGeo(anchor)&&trustedGeo(v)?Math.max(0,10-distanceKm(anchor.point!,v.point!)):0);
  };
  const order=[rotated[0],...rotated.slice(1).sort((a,b)=>nearby(b)-nearby(a))];
  for(const l of order) {
   if(legs.length>=3) break;
   const venue=entries.find(e=>e.id===l.venueId);const building=venue?.parentVenueId??l.venueId;
   if(usedActivities.has(l.activityId!) || (building && usedBuildings.has(building))) continue;
   const p=compose([...legs,l],scenarioId,buffer);
   if(p.totalMinutes>c.minutes || p.knownTotalPerPerson[1]>c.budget) continue;
   legs.push(l);usedActivities.add(l.activityId!);if(building) usedBuildings.add(building);
  }
  if(!legs.length) continue;
  const p=compose(legs,scenarioId,buffer);const key=proposalKey(p);
  if(!seen.has(key)) {results.push(p);seen.add(key);}
 }
 return results;
}
export function proposalEntries(p:ScenarioProposal,entries:Entry[]):Entry[] {
 return p.legs.map(l=>{
  const source=entries.find(e=>e.id===(l.venueId??l.activityId));
  if(!source) throw Error('Phương án thiếu nội dung gốc');
  return {...source,title:l.title,duration:l.durationMinutes,cost:l.budgetKnownPerPerson};
 });
}
