import {expect,it} from 'vitest';
import {decisionErrors,type ReviewDecision} from '../src/domain/quoteReview';
const record:ReviewDecision={quoteId:'v--q',evidenceId:'e-1',label:'Vé',sourceUrl:'https://example.org/price',checkedAt:'2026-10-18',unit:'per_ticket',branchId:'v',reviewer:'',decision:'HOLD',reason:'Chưa được người duyệt ký',reviewedAt:''};
it('permits an unsigned HOLD record, rejects forged approval without signoff',()=>{
 expect(decisionErrors(record,'2026-10-18')).toEqual([]);
 expect(decisionErrors({...record,decision:'APPROVE'},'2026-10-18')).toContain('APPROVE cần người duyệt và ngày ký hợp lệ');
});
it('rejects missing evidence, unknown unit and wrong branch for approval',()=>{
 const errors=decisionErrors({...record,decision:'APPROVE',reviewer:'Human',reviewedAt:'2026-10-18',evidenceId:'',unit:'unknown',branchId:'other'},'2026-10-18');
 expect(errors).toContain('Thiếu định danh chứng cứ');expect(errors).toContain('APPROVE cần đơn vị và chi nhánh khớp quote');
});

it('returns validation errors instead of crashing on malformed research decisions',()=>{
 for(const record of [null,{}, {decision:'APPROVE',reviewer:null,quoteId:null,unit:null,sourceUrl:null,reviewedAt:null,checkedAt:null}]){
  expect(()=>decisionErrors(record,'2026-10-27')).not.toThrow();
  expect(decisionErrors(record,'2026-10-27').length).toBeGreaterThan(0);
 }
});
