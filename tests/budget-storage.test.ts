import {it,expect} from 'vitest';
import {emptyBudget,planFingerprint,budgetSummary} from '../src/domain/budget';
import {validBudgetDraft,parseBudgetJSON,cloneBudget} from '../src/domain/budgetStorage';
import {packBudget,unpackBudget} from '../src/domain/budgetShare';
import {validPlan,totals} from '../src/domain/engine';
import type {Plan} from '../src/domain/types';
const p:Plan={version:1,title:'Kèo test',date:'2026-10-20',people:6,stops:[{id:'s',entryId:'v',title:'Stop',start:600,duration:120,cost:[70000,70000],note:''}]};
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
