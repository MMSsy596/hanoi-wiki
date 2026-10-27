import {it,expect} from 'vitest';
import {ingestCandidates} from '../src/domain/quoteIngestion';
import {catalog} from '../src/data/catalog';
const offer={id:'fixture',label:'Vé',unit:'per_ticket',priceVnd:70000,sourceUrl:'https://example.org/ticket',eligibility:'standard',conditions:[]};
const packet=(patch={})=>({schema:'hanoi-wiki-research-candidate-v1',researchedOn:'2026-10-18',venues:[{venueId:'van-mieu',name:'Văn Miếu',catalogStatus:'existing',sourceUrls:[offer.sourceUrl],offers:[{...offer,...patch}]}],promotions:[]});
it('never promotes research packet even when an input says approved',()=>{
 const r=ingestCandidates(packet({publishState:'approved_reference'}),catalog,'2026-10-18');
 expect(r.quotes[0].quote.publishState).toBe('candidate');expect(r.quotes[0].humanReview).toBe('REQUIRED');
});
it('P2-04 untrusted provenance cannot claim operator publication',()=>{
 expect(ingestCandidates(packet({provenance:'operator_published',reviewedBy:'feed'}),catalog,'2026-10-18').quotes[0].quote.provenance).toBe('unknown');
});
for(const [patch,state] of [[{unit:'unconfirmed'},'HOLD_UNIT'],[{sourceUrl:'https://example.org/2023/old-price'},'HOLD_STALE'],[{sourceUrl:'javascript:evil'},'REJECTED'],[{priceVnd:-1},'HOLD_PRICE'],[{quoteStatus:'HOLD_BRANCH_APPLICABILITY'},'HOLD_BRANCH']] as const)it('holds unsafe research '+state,()=>expect(ingestCandidates(packet(patch),catalog,'2026-10-18').quotes[0].states).toContain(state));
it('detects duplicate quote keys and missing live venue',()=>{
 const p=packet();p.venues[0].offers.push({...offer,priceVnd:80000});
 expect(ingestCandidates(p,catalog,'2026-10-18').quotes.every(q=>q.states.includes('HOLD_PRICE'))).toBe(true);
 p.venues[0].venueId='new-venue';expect(ingestCandidates(p,catalog,'2026-10-18').quotes[0].states).toContain('HOLD_BRANCH');
});
it('packet research date never substitutes for a missing fact check date',()=>{
 const row=ingestCandidates(packet(),catalog,'2026-10-18').quotes[0];
 expect(row.quote.checkedAt).toBe('');
 expect(row.states).toContain('HOLD_EVIDENCE');
 expect(row.states).not.toContain('APPROVABLE_REFERENCE');
});
for(const evidenceStatus of ['HTTP_403','HTTP_404','JS_ONLY','SCREENSHOT_ONLY','CONFLICTING_FACTS'])it('keeps incomplete source evidence on hold: '+evidenceStatus,()=>{
 const row=ingestCandidates(packet({checkedAt:'2026-10-18',evidenceStatus}),catalog,'2026-10-18').quotes[0];
 expect(row.states).toContain('HOLD_EVIDENCE');
 expect(row.evidence.humanReviewed).toBe(false);
 expect(row.evidence.operatorEvidence).toBe(false);
});
it('expired promotions remain explicitly expired, never applied',()=>{
 const p={...packet(),promotions:[{id:'old',venueId:'van-mieu',sourceUrl:offer.sourceUrl,startDate:'2023-01-01',endDate:'2023-02-01'}]};
 expect(ingestCandidates(p,catalog,'2026-10-18').promotions[0]).toMatchObject({state:'HOLD_EXPIRED',autoApplied:false});
});
it('catalog membership alone does not establish source branch applicability',()=>{
 expect(ingestCandidates(packet({checkedAt:'2026-10-18'}),catalog,'2026-10-18').quotes[0].states).toContain('HOLD_BRANCH');
});
it('field coverage stays false for a mismatched branch',()=>{
 const row=ingestCandidates(packet({branchId:'other-branch',checkedAt:'2026-10-18'}),catalog,'2026-10-18').quotes[0];
 expect(row.evidence.coverage.branch).toBe(false);
 expect(row.states).toContain('HOLD_BRANCH');
});
