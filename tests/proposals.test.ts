import {expect,it} from 'vitest';
import {scenarioProposals,proposalEntries,swapProposalLeg} from '../src/domain/proposals';
import {catalog} from '../src/data/catalog';
import type {Context,Entry} from '../src/domain/types';
const c:Context={people:6,budget:300000,minutes:180,area:'Cầu Giấy',space:'any',mood:'all',kind:'any',age:20,strictBudget:true};
const game=catalog.find(e=>e.id==='two-truths')!;
const activity=catalog.find(e=>e.id==='cafe-talk')!;
const venue:Entry={...catalog.find(e=>e.kind==='venue')!,id:'fixture-cafe',area:'Cầu Giấy',duration:60,cost:[50000,80000],verifiedCapacity:8,categoryIds:['ca-phe'],space:'indoor'};
const entries=[{...game,duration:20,cost:[0,0] as [number,number]},{...activity,duration:40,cost:[0,0] as [number,number]},venue];
it('composes an activity and venue once and respects whole proposal constraints',()=>{
 const options=scenarioProposals(entries,c,'new-friends',false,15);
 expect(options.length).toBeGreaterThan(0);
 // Nhóm mới chưa có quan hệ cafe: chỉ nhận trò thuộc bối cảnh, không tự suy đoán địa điểm.
 expect(options[0].legs.every(l=>!!l.activityId)).toBe(true);
 const date=scenarioProposals(entries,c,'first-date',false,15)[0];
 const pair=date.legs.find(l=>l.venueId);
 expect(pair?.activityId).toBe('cafe-talk'); expect(pair?.durationMinutes).toBe(40);
 expect(pair?.budgetKnownPerPerson).toEqual([50000,80000]);
 expect(date.knownTotalPerPerson[1]).toBeLessThanOrEqual(c.budget);
 expect(date.totalMinutes).toBeLessThanOrEqual(180);
 expect(proposalEntries(date,entries)).toHaveLength(date.legs.length);
});
it('keeps unknown prices and capacity explicit; opt in required, capacity 8 rejects 10',()=>{
 const unknown={...venue,cost:null,verifiedCapacity:null};
 const result=scenarioProposals([entries[1],unknown],c,'first-date',true,15);
 expect(result.some(p=>p.unknownCostLegs===1)).toBe(true);
 expect(scenarioProposals([entries[1],unknown],c,'first-date',false,15).every(p=>p.legs.every(l=>!l.venueId))).toBe(true);
 expect(scenarioProposals([entries[1],venue],{...c,people:10},'first-date',true,15).every(p=>p.legs.every(l=>!l.venueId))).toBe(true);
});
it('is deterministic, obeys kind conflict and golden five scenarios',()=>{
 for(const id of ['rain','reunion','birthday','first-date','new-friends']) {
  const a=scenarioProposals(catalog,{...c,area:'all'},id,false,15);
  expect(a).toEqual(scenarioProposals(catalog,{...c,area:'all'},id,false,15));
  expect(a.length).toBeGreaterThan(0);
  expect(a.every(p=>p.totalMinutes<=c.minutes && p.knownTotalPerPerson[1]<=c.budget)).toBe(true);
  if(id==='rain') expect(proposalEntries(a[0],catalog).every(e=>e.space!=='outdoor')).toBe(true);
 }
 expect(scenarioProposals([game],{...c,kind:'venue'},'rain',false,15)).toEqual([]);
 expect(scenarioProposals(catalog,{...c,people:6.5},'rain',false,15)).toEqual([]);
});
it('rechecks swaps and never uses approximate pins for a radius',()=>{
 const p=scenarioProposals(entries,c,'first-date',false,15)[0];
 expect(swapProposalLeg(p,0,{...p.legs[0],budgetKnownPerPerson:[400000,500000]},c,15)).toBeNull();
 expect(scenarioProposals(entries,{...c,kind:'venue',origin:[21.03,105.8],radius:5},'first-date',true,15)).toEqual([]);
});
it('rejects a swap that repeats a building even with distinct venue IDs',()=>{
 const p={scenarioId:'rain',legs:[{activityId:'a',venueId:'v1',buildingId:'mall',title:'a',durationMinutes:20,budgetKnownPerPerson:[0,0] as [number,number],locationConfidence:'approximate' as const,rationale:[]},{activityId:'b',venueId:'v2',buildingId:'other',title:'b',durationMinutes:20,budgetKnownPerPerson:[0,0] as [number,number],locationConfidence:'approximate' as const,rationale:[]}],knownTotalPerPerson:[0,0] as [number,number],unknownCostLegs:0,totalMinutes:55,travelTimeStatus:'unknown' as const,warnings:[]};
 expect(swapProposalLeg(p,1,{...p.legs[1],buildingId:'mall'},c,15)).toBeNull();
});
