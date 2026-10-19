import type {Plan} from './types';
import type {BudgetDraft} from './budget';
import {planFingerprint} from './budget.ts';
import {validPlan} from './engine.ts';
import {integer,priceUnits,ticketClasses} from './pricing.ts';
export const budgetStorageKey='ck:budget:v1';
const object=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const keys=(o:Record<string,unknown>,allowed:string[])=>Object.keys(o).every(k=>allowed.includes(k));
const str=(s:unknown,max:number)=>typeof s==='string'&&s.length>0&&s.length<=max;
export function validSelection(s:unknown):boolean {
 if(!object(s)||!keys(s,['id','quoteId','quantity','eligibilityConfirmed','resourcesConfirmed','manual'])||!str(s.id,100)||!integer(s.quantity,10000)||[s.eligibilityConfirmed,s.resourcesConfirmed].some(b=>b!==undefined&&typeof b!=='boolean')||(s.quoteId!==undefined&&!str(s.quoteId,100))||(s.quoteId!==undefined&&s.manual!==undefined))return false;
 if(s.manual!==undefined) {
  const m=s.manual;
  if(!object(m)||!keys(m,['label','unit','minVnd','maxVnd','billingBlockMinutes'])||!str(m.label,120)||!priceUnits.includes(m.unit as never)||!integer(m.minVnd)||!integer(m.maxVnd)||m.minVnd>m.maxVnd||(m.billingBlockMinutes!==undefined&&(!integer(m.billingBlockMinutes,1440)||m.billingBlockMinutes<1)))return false;
 }
 return true;
}
export function validBudgetDraft(v:unknown,p:Plan):v is BudgetDraft {
 if(!validPlan(p)||!object(v)||!keys(v,['version','fingerprint','budgetMode','budgetBasis','budgetValue','calendar','ticketCounts','stops','extras'])||v.version!==1||v.fingerprint!==planFingerprint(p)||!['group','per_person'].includes(String(v.budgetMode))||(v.budgetBasis!==undefined&&!['group','per_person'].includes(String(v.budgetBasis)))||!integer(v.budgetValue,(v.budgetBasis??v.budgetMode)==='group'?100000000000:1000000000)||!['ordinary','holiday','unknown'].includes(String(v.calendar))||!Array.isArray(v.stops)||v.stops.length>30||!Array.isArray(v.extras)||v.extras.length>60)return false;
 if(v.ticketCounts!==undefined&&(!object(v.ticketCounts)||!keys(v.ticketCounts,[...ticketClasses])||!ticketClasses.every(k=>integer((v.ticketCounts as Record<string,unknown>)[k],100))))return false;
 const ids=new Set<string>();const stopIds=new Set<string>();let count=0;
 const check=(rows:unknown[])=>rows.every(s=>{count++;if(!validSelection(s)||ids.has((s as {id:string}).id))return false;ids.add((s as {id:string}).id);return true;});
 for(const stop of v.stops) {
  if(!object(stop)||!keys(stop,['stopId','entryId','selections'])||!str(stop.stopId,100)||!str(stop.entryId,100)||stopIds.has(String(stop.stopId))||!p.stops.some(s=>s.id===stop.stopId&&s.entryId===stop.entryId)||!Array.isArray(stop.selections)||stop.selections.length>30||!check(stop.selections))return false;
  stopIds.add(String(stop.stopId));
 }
 return check(v.extras)&&count<=120;
}
export interface BudgetEnvelope {schema:'chot-keo-budget-v1';plan:Plan;budget:BudgetDraft;}
export function parseBudgetJSON(text:string):BudgetEnvelope|null {
 try{if(new TextEncoder().encode(text).length>100000)return null;const v:unknown=JSON.parse(text);return object(v)&&keys(v,['schema','plan','budget'])&&v.schema==='chot-keo-budget-v1'&&validPlan(v.plan)&&validBudgetDraft(v.budget,v.plan)?v as unknown as BudgetEnvelope:null;}catch{return null;}
}
export function cloneBudget(old:BudgetDraft,from:Plan,to:Plan):BudgetDraft {
 return {...old,fingerprint:planFingerprint(to),stops:old.stops.flatMap(choice=>{
  const index=from.stops.findIndex(s=>s.id===choice.stopId&&s.entryId===choice.entryId);
  return index>=0&&to.stops[index]?.entryId===choice.entryId?[{...choice,stopId:to.stops[index].id}]:[];
 })};
}
