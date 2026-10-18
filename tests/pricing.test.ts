import {it,expect} from 'vitest';
import {estimateStopCost,quoteErrors,splitEvenly,groupBudget} from '../src/domain/pricing';
import type {PriceQuote,PriceSelection,PricingContext} from '../src/domain/pricing';
const q:PriceQuote={quoteId:'ticket',venueId:'v',serviceId:'admission',displayName:'Vé',unit:'per_ticket',minVnd:70000,maxVnd:70000,sourceUrl:'https://example.org/ticket',checkedAt:'2026-10-18',reviewAfterDays:30,provenance:'official_publication',publishState:'approved_reference',applicableBranchId:'v',ticketClass:'standard',notes:[],reviewedBy:'fixture',reviewedAt:'2026-10-18'};
const c:PricingContext={venueId:'v',people:4,ticketCounts:{standard:4,student:0,child:0,senior:0,unspecified:0},date:'2026-10-20',start:600,duration:90,calendar:'ordinary',today:'2026-10-18'};
const s:PriceSelection={id:'s',quoteId:'ticket',quantity:4};
const cost=(quote:PriceQuote=q,sel:PriceSelection=s,ctx:PricingContext=c)=>estimateStopCost([sel],[quote],ctx);
it('P1-03 no active selection remains unknown rather than free',()=>{
 for(const selections of [[],[{id:'zero',quantity:0,manual:{label:'Nhóm nhập',unit:'per_item' as const,minVnd:100000,maxVnd:100000}}]]){
  const result=estimateStopCost(selections,[],c);
  expect(result.knownMaxVnd).toBe(0);expect(result.completeness).toBe('unknown');expect(result.unknownItems.length).toBeGreaterThan(0);
 }
});
it('P1-03 inactive selections preserve partial scope while approved zero prices remain known',()=>{
 const zero={id:'skipped',quantity:0,manual:{label:'Chưa chọn',unit:'per_item' as const,minVnd:50000,maxVnd:50000}};
 const result=estimateStopCost([s,zero],[q],c);
 expect(result.knownMaxVnd).toBe(280000);expect(result.completeness).toBe('partial');expect(result.unknownItems.length).toBeGreaterThan(0);
 const free=cost({...q,minVnd:0,maxVnd:0},{...s,quantity:4});expect(free.completeness).toBe('complete_reference_only');expect(free.unknownItems).toEqual([]);
});
it('P2-04 approval rejects unknown source, branch, unit and missing hourly block',()=>{
 for(const patch of [{provenance:'unknown' as const},{applicableBranchId:undefined},{unit:'unknown' as const},{unit:'per_room_hour' as const,billingBlockMinutes:undefined}])expect(quoteErrors({...q,...patch},c.today)).not.toEqual([]);
 expect(quoteErrors(q,c.today)).toEqual([]);
});
it('P2-03 holds otherwise identical room prices with different blocks',()=>{
 const room={...q,unit:'per_room_hour' as const,billingBlockMinutes:30,minVnd:100000,maxVnd:100000};
 const other={...room,quoteId:'other-block',billingBlockMinutes:60};
 const result=estimateStopCost([{...s,quantity:1,resourcesConfirmed:true}],[room,other],c);
 expect(result.knownMaxVnd).toBe(0);expect(result.unknownItems[0].reason).toContain('xung đột');
});
it('P2-03 holds resource multiplicity and overlapping tiers; disjoint tiers stay usable',()=>{
 const room={...q,unit:'per_room_hour' as const,billingBlockMinutes:60,minPeople:1,maxPeople:6};
 for(const other of [{...room,quoteId:'multiple',allowsMultipleResources:true},{...room,quoteId:'tier',maxPeople:8}])expect(estimateStopCost([{...s,quantity:1,resourcesConfirmed:true}],[room,other],c).unknownItems[0].reason).toContain('xung đột');
 expect(estimateStopCost([{...s,quantity:1,resourcesConfirmed:true}],[room,{...room,quoteId:'large',minPeople:7,maxPeople:10}],c).unknownItems).toEqual([]);
});
it('T01 four standard tickets use actual allocated people',()=>expect(cost().knownMaxVnd).toBe(280000));
it('T02 mixed cohorts require explicit eligibility',()=>{
 const student={...q,quoteId:'sv',minVnd:35000,maxVnd:35000,ticketClass:'student' as const,eligibility:'Có thẻ'};
 const result=estimateStopCost([{...s,quantity:2},{id:'sv',quoteId:'sv',quantity:2,eligibilityConfirmed:true}],[q,student],{...c,ticketCounts:{...c.ticketCounts!,standard:2,student:2}});
 expect(result.knownMaxVnd).toBe(210000);
 expect(cost(student,{...s,quoteId:'sv',quantity:2},{...c,ticketCounts:{...c.ticketCounts!,standard:2,student:2}}).unknownItems).toHaveLength(1);
});
for(const unit of ['per_room_hour','per_court_hour','per_table_hour'] as const) it('T03/T08 bills confirmed blocks '+unit,()=>{
 const room={...q,unit,billingBlockMinutes:60,minVnd:100000,maxVnd:100000,maxPeople:6};
 expect(cost(room,{...s,quantity:1,resourcesConfirmed:true},{...c,people:6,ticketCounts:undefined}).knownMaxVnd).toBe(200000);
 expect(cost({...room,billingBlockMinutes:undefined},{...s,quantity:1,resourcesConfirmed:true}).unknownItems).toHaveLength(1);
});
it('T04 refuses automatic multiple rooms or oversized tier',()=>{
 const room={...q,unit:'per_room_hour' as const,billingBlockMinutes:60,maxPeople:6};
 expect(cost(room,{...s,quantity:1,resourcesConfirmed:true},{...c,people:7,ticketCounts:undefined}).unknownItems).toHaveLength(1);
 expect(cost(room,{...s,quantity:2,resourcesConfirmed:true}).unknownItems).toHaveLength(1);
});
it('T05 group service is charged once alongside tickets',()=>{
 const ticket={...q,minVnd:40000,maxVnd:40000};const guide={...q,quoteId:'guide',serviceId:'guide',unit:'per_group_service' as const,minVnd:200000,maxVnd:200000};
 expect(estimateStopCost([{...s,quantity:6},{id:'g',quoteId:'guide',quantity:1}],[ticket,guide],{...c,people:6,ticketCounts:{...c.ticketCounts!,standard:6}}).knownMaxVnd).toBe(440000);
});
it('T06 rejects overlapping combo rights instead of counting twice',()=>{
 const combo={...q,quoteId:'combo',serviceId:'combo',includedServiceIds:['admission'],minVnd:280000,maxVnd:280000};
 const r=estimateStopCost([{...s,quantity:2},{id:'c',quoteId:'combo',quantity:2}],[q,combo],c);
 expect(r.completeness).not.toBe('complete_reference_only');expect(r.unknownItems).not.toHaveLength(0);
});
it('T07 equivalent group and per person budgets',()=>expect(groupBudget(200000,'per_person',6)).toBe(groupBudget(1200000,'group',6)));
it('T09 item quantities are explicit and zero is unselected',()=>{
 const item={...q,unit:'per_item' as const,minVnd:59000,maxVnd:59000};
 expect(cost(item,{...s,quantity:2}).knownMaxVnd).toBe(118000);
 expect(cost(item,{...s,quantity:0}).breakdown).toHaveLength(0);
});
it('T10 promo needs date and explicit condition',()=>{
 const promo={...q,validFrom:'2026-10-20',validUntil:'2026-10-20',eligibility:'Ưu đãi đúng đối tượng',minVnd:184000,maxVnd:184000};
 expect(cost(promo).unknownItems).toHaveLength(1);
 expect(cost(promo,{...s,eligibilityConfirmed:true}).knownMaxVnd).toBe(736000);
 expect(cost(promo,{...s,eligibilityConfirmed:true},{...c,date:'2026-10-21'}).unknownItems).toHaveLength(1);
});
for(const patch of [{publishState:'candidate'},{unit:'unknown'},{applicableBranchId:'other'},{checkedAt:'2023-01-01'},{checkedAt:'2026-02-30'}]) it('T11 holds unsupported quote '+JSON.stringify(patch),()=>expect(cost({...q,...patch} as PriceQuote).unknownItems).toHaveLength(1));
it('T12 known subtotal is not a complete outing',()=>{
 const r=estimateStopCost([s,{id:'food',quantity:1}],[q],c);
 expect(r.knownMaxVnd).toBe(280000);expect(r.completeness).toBe('partial');expect(r.unknownItems).toHaveLength(1);
});
it('T16 per-person scales, group fee does not',()=>{
 const fee={...q,unit:'per_group_service' as const};
 expect(cost(fee,{...s,quantity:1},{...c,people:10,ticketCounts:undefined}).knownMaxVnd).toBe(70000);
 expect(cost({...q,unit:'per_person'},{...s,quantity:1},{...c,people:10,ticketCounts:undefined}).knownMaxVnd).toBe(700000);
});
it('allows an evidenced zero but never unknown as free',()=>{
 expect(cost({...q,minVnd:0,maxVnd:0}).completeness).toBe('complete_reference_only');
 expect(estimateStopCost([s],[],c).completeness).toBe('unknown');
});
it('weekday rates do not assume a holiday calendar',()=>{
 const weekday={...q,dayClass:'weekday' as const};
 expect(cost(weekday,s,{...c,calendar:'unknown'}).unknownItems).toHaveLength(1);
 expect(cost(weekday,s,{...c,date:'2026-10-24'}).unknownItems).toHaveLength(1);
});
for(const value of [-1,NaN,Infinity,1.5,Number.MAX_SAFE_INTEGER]) it('rejects invalid price '+value,()=>expect(quoteErrors({...q,minVnd:value},'2026-10-18')).not.toEqual([]));
it('rejects invalid counts, cohort totals and insecure source',()=>{
 expect(cost(q,{...s,quantity:-1}).unknownItems).toHaveLength(1);
 expect(cost(q,s,{...c,ticketCounts:{...c.ticketCounts!,standard:2}}).unknownItems).toHaveLength(1);
 expect(quoteErrors({...q,sourceUrl:'javascript:alert(1)'},'2026-10-18')).not.toEqual([]);
});
it('split conserves every VND with deterministic remainder',()=>{expect(splitEvenly(10,3)).toEqual([4,3,3]);expect(splitEvenly(100,6).reduce((a,b)=>a+b,0)).toBe(100)});
it('conflicting published rates are held even when only one is selected',()=>{
 const r=estimateStopCost([s],[q,{...q,quoteId:'conflict',minVnd:80000,maxVnd:80000}],c);
 expect(r.unknownItems[0].reason).toContain('xung đột');expect(r.completeness).toBe('unknown');
});
