import {it,expect} from 'vitest';
import {catalog} from '../src/data/catalog';
import {scenarioProposals,proposalEntries} from '../src/domain/proposals';
import type {Context,Entry} from '../src/domain/types';
import type {PriceQuote} from '../src/domain/pricing';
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
