import type {Plan} from './types';
import type {PriceQuote,PriceSelection,TicketClass,CostEstimate} from './pricing';
import {estimateStopCost,groupBudget} from './pricing.ts';
export interface BudgetDraft {
 version:1;fingerprint:string;budgetMode:'group'|'per_person';budgetBasis?:'group'|'per_person';budgetValue:number;calendar:'ordinary'|'holiday'|'unknown';
 ticketCounts?:Record<TicketClass,number>;
 stops:{stopId:string;entryId:string;selections:PriceSelection[]}[];
 extras:PriceSelection[];
}
export interface PlannerBudgetRequest {
 budgetValue:number;budgetBasis:'group'|'per_person';strictBudget:boolean;revision?:string;
}
export interface BudgetGate {
 existingKnown:[number,number];proposedKnown:[number,number];combinedKnown:[number,number];
 budget:number;remainingBudget:number;unknown:number;allowed:boolean;warning?:string;
}
export const budgetRevision=(plan:Plan,draft?:BudgetDraft)=>JSON.stringify([plan,draft??null]);
export function budgetForAppend(plan:Plan,draft:BudgetDraft|undefined,next:Plan,selections:Record<string,PriceSelection[]>={},request?:PlannerBudgetRequest) {
 const base=draft?.fingerprint===planFingerprint(plan)?draft:emptyBudget(plan);
 const occupied=plan.stops.length>0||base.extras.length>0;
 // Kèo đã có khoản giữ nguyên quỹ nhóm trước khi đổi số người; quỹ v1 chỉ là dữ liệu tương thích.
 const envelope=occupied?{budgetValue:groupBudget(base.budgetValue,base.budgetBasis??base.budgetMode,plan.people),budgetBasis:'group' as const,budgetMode:base.budgetMode}:
  request?{budgetValue:request.budgetValue,budgetBasis:request.budgetBasis,budgetMode:request.budgetBasis}:{};
 const budget:BudgetDraft={...base,...envelope,fingerprint:planFingerprint(next),stops:[
  ...base.stops.filter(s=>next.stops.some(p=>p.id===s.stopId&&p.entryId===s.entryId)),
  ...next.stops.filter(s=>!plan.stops.some(p=>p.id===s.id)&&selections[s.entryId]).map(s=>({stopId:s.id,entryId:s.entryId,selections:selections[s.entryId].map(choice=>({...choice,id:crypto.randomUUID()}))})),
 ]};
 const warning=occupied&&request?'Giữ nguyên quỹ của kèo đã có. Muốn thay quỹ, chỉnh tại Kèo của mình rồi tạo lại gợi ý.':undefined;
 return {budget,warning};
}
export function appendedBudgetGate(plan:Plan,draft:BudgetDraft|undefined,next:Plan,budget:BudgetDraft,quotes:PriceQuote[],strict:boolean,warning?:string,today?:string):BudgetGate {
 const existing=budgetSummary({...plan,people:next.people},draft??emptyBudget(plan),quotes,today);
 const combined=budgetSummary(next,budget,quotes,today);
 const proposedPlan={...next,stops:next.stops.filter(s=>!plan.stops.some(p=>p.id===s.id))};
 const proposed=budgetSummary(proposedPlan,{...budget,extras:[]},quotes,today);
 return {existingKnown:[existing.min,existing.max],proposedKnown:[proposed.min,proposed.max],combinedKnown:[combined.min,combined.max],budget:combined.budget,remainingBudget:combined.remaining,unknown:combined.unknown.length,allowed:!strict||(combined.remaining>=0&&combined.unknown.length===0),warning};
}
export const planFingerprint=(p:Plan)=>JSON.stringify(p.stops.map(s=>[s.id,s.entryId]).sort((a,b)=>a[0].localeCompare(b[0])));
export const emptyBudget=(p:Plan):BudgetDraft=>({version:1,fingerprint:planFingerprint(p),budgetMode:'per_person',budgetValue:p.constraints?.budgetPerPerson??150000,calendar:'unknown',stops:[],extras:[]});
export function budgetSummary(p:Plan,d:BudgetDraft,quotes:PriceQuote[],today?:string) {
 if(!Number.isSafeInteger(p.people)||p.people<1||p.people>100) return {min:0,max:0,unknown:[{label:'Số người',reason:'Cần số nguyên 1–100'}],budget:0,remaining:0,perPerson:[0,0],breakdown:[],warnings:['Sửa số người trước khi tính dự trù.']};
 const estimates:CostEstimate[]=p.stops.map(stop=>{
  const choice=d.stops.find(s=>s.stopId===stop.id&&s.entryId===stop.entryId);
  if(choice) return estimateStopCost(choice.selections.length?choice.selections:[{id:'missing',quantity:1}],quotes,{venueId:stop.entryId,people:p.people,ticketCounts:d.ticketCounts,date:p.date,start:stop.start,duration:stop.duration,calendar:d.calendar,today});
  return {knownMinVnd:(stop.cost?.[0]??0)*p.people,knownMaxVnd:(stop.cost?.[1]??0)*p.people,unknownItems:stop.cost?[]:[{label:stop.title,reason:'Chưa có giá hoặc dự trù'}],conditionalItems:[],breakdown:stop.cost?[{label:stop.title+' · dự trù cũ/người',unit:'per_person',quantity:p.people,lineMinVnd:stop.cost[0]*p.people,lineMaxVnd:stop.cost[1]*p.people,provenance:'editorial_estimate'}]:[],completeness:stop.cost?'complete_reference_only':'unknown',warnings:[]} satisfies CostEstimate;
 });
 if(d.extras.length)estimates.push(estimateStopCost(d.extras,quotes,{venueId:'extras',people:p.people,date:p.date,start:0,duration:1,calendar:d.calendar,today}));
 let min=estimates.reduce((n,e)=>n+e.knownMinVnd,0),max=estimates.reduce((n,e)=>n+e.knownMaxVnd,0);
 // Không để một estimate chưa đủ thông tin trở thành miễn phí khi tổng hợp/gate strict.
 const unknown=estimates.flatMap(e=>e.unknownItems.length?e.unknownItems:e.completeness!=='complete_reference_only'?[{label:'Chi phí',reason:'Chưa đủ dữ liệu để xác định chi phí'}]:[]);let budget=0;
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)){min=0;max=0;unknown.push({label:'Tổng nhóm',reason:'Vượt giới hạn số nguyên an toàn; không xuất tổng làm tròn sai'});}
 try{budget=groupBudget(d.budgetValue,d.budgetBasis??d.budgetMode,p.people);}catch{unknown.push({label:'Ngân sách',reason:'Cần số nguyên VND hợp lệ trong giới hạn'});}
 return {min,max,unknown,budget,remaining:budget-max,perPerson:[Math.ceil(min/p.people),Math.ceil(max/p.people)],breakdown:estimates.flatMap(e=>e.breakdown),warnings:[...new Set(estimates.flatMap(e=>e.warnings))]};
}
