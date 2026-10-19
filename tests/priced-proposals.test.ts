import {it,expect} from 'vitest';
import {catalog} from '../src/data/catalog';
import {scenarioProposals,proposalEntries,swapProposalLeg} from '../src/domain/proposals';
import type {Context,Entry} from '../src/domain/types';
import type {PriceQuote} from '../src/domain/pricing';
import type {Plan} from '../src/domain/types';
import {emptyBudget} from '../src/domain/budget';
const activity={...catalog.find(e=>e.id==='cafe-talk')!,people:[1,12] as [number,number],cost:[0,0] as [number,number],duration:45};
const venue:Entry={...catalog.find(e=>e.kind==='venue')!,id:'fixture-venue',categoryIds:['ca-phe'],verifiedCapacity:10,cost:null,duration:45};
const q:PriceQuote={quoteId:'fee',venueId:venue.id,serviceId:'cafe',displayName:'Fixture phí nhóm',unit:'per_group_service',minVnd:120000,maxVnd:120000,sourceUrl:'https://example.org/rate',checkedAt:'2026-10-18',reviewAfterDays:30,provenance:'operator_published',publishState:'approved_reference',applicableBranchId:venue.id,reviewedBy:'fixture',reviewedAt:'2026-10-18',notes:[]};
const c:Context={people:6,budget:200000,minutes:180,area:'all',space:'indoor',mood:'all',kind:'venue',age:20,strictBudget:true};
const opts={quotes:[q],selectionsByVenue:{[venue.id]:[{id:'s',quoteId:'fee',quantity:1}]},date:'2026-10-20',start:600,calendar:'ordinary' as const,today:'2026-10-18'};
it('priced proposals use explicit reviewed selections and preserve fixed group units',()=>{
 const a=scenarioProposals([activity,venue],c,'first-date',false,15,opts);
 expect(a[0].knownTotalGroup).toEqual([120000,120000]);
 expect(proposalEntries(a[0],[activity,venue])[0].cost).toBeNull();
 expect(scenarioProposals([activity,venue],{...c,budget:1200000,budgetMode:'group'},'first-date',false,15,opts)).toEqual(a);
 expect(scenarioProposals([activity,venue],{...c,budget:100000,budgetMode:'group'},'first-date',false,15,opts)).toEqual([]);
});
it('candidate quotes cannot pass strict selection and room tiers do not fit seven',()=>{
 expect(scenarioProposals([activity,venue],c,'first-date',false,15,{...opts,quotes:[{...q,publishState:'candidate'}]})).toEqual([]);
 const room={...q,unit:'per_room_hour' as const,billingBlockMinutes:60,maxPeople:6};
 const pricing={...opts,quotes:[room],selectionsByVenue:{[venue.id]:[{id:'s',quoteId:'fee',quantity:1,resourcesConfirmed:true}]}};
 expect(scenarioProposals([activity,venue],{...c,people:7},'first-date',false,15,pricing)).toEqual([]);
 expect(scenarioProposals([activity,venue],{...c,people:7},'first-date',true,15,pricing)[0].unknownCostLegs).toBe(1);
});
const existingPlan:Plan={version:1,title:'Kèo đã có',date:'2026-10-20',people:3,stops:[{id:'old',entryId:'old',title:'Đã chọn',start:480,duration:30,cost:null,note:''}]};
const existingDraft={...emptyBudget(existingPlan),budgetMode:'group' as const,budgetBasis:'group' as const,budgetValue:300000,stops:[{stopId:'old',entryId:'old',selections:[{id:'fixed',quantity:1,manual:{label:'Phí nhóm',unit:'per_group_service' as const,minVnd:250000,maxVnd:250000}}]}]};
it('P1-02 rejects 250k existing plus 100k proposed against a 300k group fund',()=>{
 const pricing={...opts,quotes:[{...q,minVnd:100000,maxVnd:100000}],existing:{plan:existingPlan,draft:existingDraft}};
 expect(scenarioProposals([activity,venue],{...c,people:3,budget:300000,budgetMode:'group'},'first-date',false,15,pricing)).toEqual([]);
});
it('P1-02 includes existing extras and unknown lines in strict feasibility',()=>{
 const draft={...existingDraft,extras:[{id:'extra',quantity:1,manual:{label:'Gửi xe',unit:'per_group_service' as const,minVnd:50000,maxVnd:50000}}]};
 const pricing={...opts,quotes:[{...q,minVnd:50000,maxVnd:50000}],existing:{plan:existingPlan,draft}};
 expect(scenarioProposals([activity,venue],{...c,people:3,budget:300000,budgetMode:'group'},'first-date',false,15,pricing)).toEqual([]);
 expect(scenarioProposals([activity,venue],{...c,people:3,budget:300000,budgetMode:'group'},'first-date',false,15,{...pricing,existing:{plan:existingPlan,draft:{...existingDraft,extras:[{id:'unknown',quantity:1}]}}})).toEqual([]);
});
it('P1-02 passes 250k plus 50k exactly; swap and preview match final append calculation',()=>{
 const pricing={...opts,quotes:[{...q,minVnd:50000,maxVnd:50000}],existing:{plan:existingPlan,draft:existingDraft}};
 const context={...c,people:3,budget:999999,budgetMode:'group' as const};
 const proposal=scenarioProposals([activity,venue],context,'first-date',false,15,pricing)[0];
 expect(proposal.budgetGate).toMatchObject({existingKnown:[250000,250000],proposedKnown:[50000,50000],combinedKnown:[300000,300000],budget:300000,remainingBudget:0,unknown:0});
 expect(swapProposalLeg(proposal,0,proposal.legs[0],context,15,{...pricing,existing:{plan:existingPlan,draft:{...existingDraft,extras:[{id:'extra',quantity:1}]}}})).toBeNull();
});
it('P1-02 rechecks the existing plan date and duration with the same price engine',()=>{
 const pricing={...opts,quotes:[{...q,minVnd:50000,maxVnd:50000,timeSlot:{start:'08:45',end:'10:00'}}],existing:{plan:existingPlan,draft:existingDraft}};
 const context={...c,people:3,budget:300000,budgetMode:'group' as const};
 expect(scenarioProposals([activity,venue],context,'first-date',false,15,pricing)).toHaveLength(1);
 for(const plan of [{...existingPlan,date:'2026-12-20'},{...existingPlan,stops:existingPlan.stops.map(s=>({...s,duration:120}))}])expect(scenarioProposals([activity,venue],context,'first-date',false,15,{...pricing,existing:{plan,draft:existingDraft}})).toEqual([]);
});
