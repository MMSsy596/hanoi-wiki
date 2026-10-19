import {it,expect} from 'vitest';
import {emptyBudget,planFingerprint,budgetSummary,budgetForAppend,appendedBudgetGate} from '../src/domain/budget';
import {validBudgetDraft,parseBudgetJSON,cloneBudget} from '../src/domain/budgetStorage';
import {packBudget,unpackBudget} from '../src/domain/budgetShare';
import {validPlan,totals} from '../src/domain/engine';
import type {Plan} from '../src/domain/types';
const p:Plan={version:1,title:'Kèo test',date:'2026-10-20',people:6,stops:[{id:'s',entryId:'v',title:'Stop',start:600,duration:120,cost:[70000,70000],note:''}]};
it('P1-03 a zero quantity override cannot clear unknown costs or pass strict append',async()=>{
 const plan={...p,stops:p.stops.map(s=>({...s,cost:null}))};
 const draft={...emptyBudget(plan),stops:[{stopId:'s',entryId:'v',selections:[{id:'zero',quantity:0,manual:{label:'Dự trù',unit:'per_item' as const,minVnd:50000,maxVnd:50000}}]}]};
 expect(validBudgetDraft(draft,plan)).toBe(true);
 const summary=budgetSummary(plan,draft,[]);expect(summary.max).toBe(0);expect(summary.unknown.length).toBeGreaterThan(0);
 expect(appendedBudgetGate(plan,draft,plan,draft,[],true).allowed).toBe(false);
 expect(appendedBudgetGate(plan,draft,plan,draft,[],false).allowed).toBe(true);
 const shared=await unpackBudget(await packBudget({schema:'chot-keo-budget-v1',plan,budget:draft}));
 expect(budgetSummary(shared!.plan,shared!.budget,[]).unknown.length).toBeGreaterThan(0);
});
it('P1-01 exact intent replaces an empty draft and survives detailed transfers',async()=>{
 const old={...p,people:4,stops:[]};const next={...p,people:3,constraints:{budgetPerPerson:333333}};
 for(const initial of [undefined,{...emptyBudget(old),budgetValue:123}]) {
  const {budget}=budgetForAppend(old,initial,next,{}, {budgetValue:1000001,budgetBasis:'group',strictBudget:true});
  expect(budgetSummary(next,budget,[]).budget).toBe(1000001);
  const envelope={schema:'chot-keo-budget-v1' as const,plan:next,budget};
  expect(parseBudgetJSON(JSON.stringify(envelope))).toEqual(envelope);
  expect(await unpackBudget(await packBudget(envelope))).toEqual(envelope);
 }
});
it('P1-01 occupied plan preserves original group envelope with an explicit warning',()=>{
 const d={...emptyBudget(p),budgetValue:1000001,budgetMode:'group' as const};
 const next={...p,people:3};const {budget,warning}=budgetForAppend(p,d,next,{}, {budgetValue:99,budgetBasis:'group',strictBudget:true});
 expect(warning).toContain('Giữ nguyên quỹ');expect(budgetSummary(next,budget,[]).budget).toBe(1000001);
});
it('preserves even the largest valid per-person envelope when group size changes',()=>{
 const old={...p,people:100};const d={...emptyBudget(old),budgetValue:1000000000};const next={...old,people:3};
 const {budget}=budgetForAppend(old,d,next);expect(validBudgetDraft(budget,next)).toBe(true);expect(budgetSummary(next,budget,[]).budget).toBe(100000000000);
});
it('P1-02 atomic append gate uses current spend, extras, people and selections',()=>{
 const d={...emptyBudget(p),budgetValue:300000,budgetMode:'group' as const,stops:[{stopId:'s',entryId:'v',selections:[{id:'fixed',quantity:1,manual:{label:'Phí nhóm',unit:'per_group_service' as const,minVnd:250000,maxVnd:250000}}]}]};
 for(const [cost,allowed] of [[100000,false],[50000,true]] as const){
  const next={...p,people:1,stops:[...p.stops,{...p.stops[0],id:'new',entryId:'new',cost:[cost,cost] as [number,number]}]};
  const {budget}=budgetForAppend(p,d,next);const gate=appendedBudgetGate(p,d,next,budget,[],true);
  expect(gate.allowed).toBe(allowed);expect(gate.existingKnown).toEqual([250000,250000]);expect(gate.combinedKnown[1]).toBe(250000+cost);
  const changed={...budget,extras:[{id:'extra',quantity:1,manual:{label:'Phí thêm',unit:'per_group_service' as const,minVnd:1,maxVnd:1}}]};
  expect(appendedBudgetGate(p,d,next,changed,[],true).allowed).toBe(false);
 }
});
it('v1 totals retain per-person meaning',()=>{expect(validPlan(p)).toBe(true);expect(totals(p).max).toBe(420000)});
it('budget basis roundtrip preserves non-divisible group funds',()=>{
 const d={...emptyBudget(p),budgetValue:1200001,budgetMode:'group' as const,budgetBasis:'group' as const};
 expect(budgetSummary(p,{...d,budgetMode:'per_person'},[]).budget).toBe(1200001);
 expect(budgetSummary(p,d,[]).budget).toBe(1200001);
});
it('rejects foreign stops, GPS fields and invalid values',()=>{
 const d=emptyBudget(p);expect(validBudgetDraft(d,p)).toBe(true);
 for(const v of [{...d,gps:[21,105]},{...d,budgetValue:-1},{...d,stops:[{stopId:'foreign',entryId:'v',selections:[]}]},{...d,extras:[{id:'a',quantity:NaN}]},{...d,extras:[{id:'a',quantity:1,manual:{label:'x',unit:'per_item',minVnd:2,maxVnd:1}}]}])expect(validBudgetDraft(v,p)).toBe(false);
 expect(parseBudgetJSON('x'.repeat(100001))).toBeNull();
});
it('b1 shares read-only snapshots and clone remaps selections',async()=>{
 const d={...emptyBudget(p),stops:[{stopId:'s',entryId:'v',selections:[{id:'manual',quantity:1,manual:{label:'Phí nhóm',unit:'per_group_service' as const,minVnd:100000,maxVnd:100000}}]}]};
 const envelope={schema:'chot-keo-budget-v1' as const,plan:p,budget:d};
 expect(await unpackBudget(await packBudget(envelope))).toEqual(envelope);
 const next={...p,stops:p.stops.map(s=>({...s,id:'copy'}))};
 const clone=cloneBudget(d,p,next);expect(clone.stops[0].stopId).toBe('copy');expect(clone.fingerprint).toBe(planFingerprint(next));expect(validBudgetDraft(clone,next)).toBe(true);
 expect(budgetSummary({...p,people:10},d,[]).max).toBe(100000);
});
it('rejects huge b1 and malformed tokens',async()=>{
 expect(await unpackBudget('b1.'+'a'.repeat(4000))).toBeNull();expect(await unpackBudget('b1.nope')).toBeNull();
 const d={...emptyBudget(p),extras:Array.from({length:60},(_,i)=>({id:'x'+i,quantity:1,manual:{label:'Dự trù'.repeat(15),unit:'per_item' as const,minVnd:1,maxVnd:1}}))};
 await expect(packBudget({schema:'chot-keo-budget-v1',plan:p,budget:d})).rejects.toThrow(/quá dài/);
});
