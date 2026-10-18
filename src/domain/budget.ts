import type {Plan} from './types';
import type {PriceQuote,PriceSelection,TicketClass,CostEstimate} from './pricing';
import {estimateStopCost,groupBudget} from './pricing.ts';
export interface BudgetDraft {
 version:1;fingerprint:string;budgetMode:'group'|'per_person';budgetBasis?:'group'|'per_person';budgetValue:number;calendar:'ordinary'|'holiday'|'unknown';
 ticketCounts?:Record<TicketClass,number>;
 stops:{stopId:string;entryId:string;selections:PriceSelection[]}[];
 extras:PriceSelection[];
}
export const planFingerprint=(p:Plan)=>JSON.stringify(p.stops.map(s=>[s.id,s.entryId]).sort((a,b)=>a[0].localeCompare(b[0])));
export const emptyBudget=(p:Plan):BudgetDraft=>({version:1,fingerprint:planFingerprint(p),budgetMode:'per_person',budgetValue:p.constraints?.budgetPerPerson??150000,calendar:'unknown',stops:[],extras:[]});
export function budgetSummary(p:Plan,d:BudgetDraft,quotes:PriceQuote[]) {
 if(!Number.isSafeInteger(p.people)||p.people<1||p.people>100) return {min:0,max:0,unknown:[{label:'Số người',reason:'Cần số nguyên 1–100'}],budget:0,remaining:0,perPerson:[0,0],breakdown:[],warnings:['Sửa số người trước khi tính dự trù.']};
 const estimates:CostEstimate[]=p.stops.map(stop=>{
  const choice=d.stops.find(s=>s.stopId===stop.id&&s.entryId===stop.entryId);
  if(choice) return estimateStopCost(choice.selections.length?choice.selections:[{id:'missing',quantity:1}],quotes,{venueId:stop.entryId,people:p.people,ticketCounts:d.ticketCounts,date:p.date,start:stop.start,duration:stop.duration,calendar:d.calendar});
  return {knownMinVnd:(stop.cost?.[0]??0)*p.people,knownMaxVnd:(stop.cost?.[1]??0)*p.people,unknownItems:stop.cost?[]:[{label:stop.title,reason:'Chưa có giá hoặc dự trù'}],conditionalItems:[],breakdown:stop.cost?[{label:stop.title+' · dự trù cũ/người',unit:'per_person',quantity:p.people,lineMinVnd:stop.cost[0]*p.people,lineMaxVnd:stop.cost[1]*p.people,provenance:'editorial_estimate'}]:[],completeness:stop.cost?'complete_reference_only':'unknown',warnings:[]} satisfies CostEstimate;
 });
 if(d.extras.length)estimates.push(estimateStopCost(d.extras,quotes,{venueId:'extras',people:p.people,date:p.date,start:0,duration:1,calendar:d.calendar}));
 const min=estimates.reduce((n,e)=>n+e.knownMinVnd,0),max=estimates.reduce((n,e)=>n+e.knownMaxVnd,0);
 const unknown=estimates.flatMap(e=>e.unknownItems);let budget=0;
 try{budget=groupBudget(d.budgetValue,d.budgetBasis??d.budgetMode,p.people);}catch{unknown.push({label:'Ngân sách',reason:'Cần số nguyên VND hợp lệ trong giới hạn'});}
 return {min,max,unknown,budget,remaining:budget-max,perPerson:[Math.ceil(min/p.people),Math.ceil(max/p.people)],breakdown:estimates.flatMap(e=>e.breakdown),warnings:[...new Set(estimates.flatMap(e=>e.warnings))]};
}
