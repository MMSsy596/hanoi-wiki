import {validDate} from './evidence.ts';
import {priceUnits} from './pricing.ts';
export interface ReviewDecision {quoteId:string;evidenceId:string;label:string;sourceUrl:string;checkedAt:string;unit:string;branchId:string;reviewer:string;decision:'HOLD'|'REJECT'|'APPROVE';reason:string;reviewedAt:string}
// Chỉ kiểm tra hồ sơ, không tự chứng thực danh tính người ký hoặc xuất bản quote.
export function decisionErrors(input:unknown,today:string):string[] {
 if(!input||typeof input!=='object'||Array.isArray(input))return ['Quyết định không phải object'];
 const raw=input as Record<string,unknown>;
 const r:ReviewDecision={
  quoteId:typeof raw.quoteId==='string'?raw.quoteId:'',
  evidenceId:typeof raw.evidenceId==='string'?raw.evidenceId:'',
  label:typeof raw.label==='string'?raw.label:'',
  sourceUrl:typeof raw.sourceUrl==='string'?raw.sourceUrl:'',
  checkedAt:typeof raw.checkedAt==='string'?raw.checkedAt:'',
  unit:typeof raw.unit==='string'?raw.unit:'',
  branchId:typeof raw.branchId==='string'?raw.branchId:'',
  reviewer:typeof raw.reviewer==='string'?raw.reviewer:'',
  decision:raw.decision as ReviewDecision['decision'],
  reason:typeof raw.reason==='string'?raw.reason:'',
  reviewedAt:typeof raw.reviewedAt==='string'?raw.reviewedAt:'',
 };
 const errors:string[]=[];
 if(!r.quoteId||!r.label||!r.reason)errors.push('Thiếu quote, nhãn hoặc lý do');
 if(!r.evidenceId)errors.push('Thiếu định danh chứng cứ');
 if(!['HOLD','REJECT','APPROVE'].includes(r.decision))errors.push('Quyết định không hợp lệ');
 try{const u=new URL(r.sourceUrl);if(u.protocol!=='https:'||u.username||u.password)throw Error();}catch{errors.push('Nguồn cần HTTPS hợp lệ');}
 if(r.decision==='APPROVE'){
  if(!r.reviewer.trim()||!validDate(today)||!validDate(r.reviewedAt)||r.reviewedAt>today||!validDate(r.checkedAt)||r.checkedAt>r.reviewedAt)errors.push('APPROVE cần người duyệt và ngày ký hợp lệ');
  if(r.unit==='unknown'||!priceUnits.includes(r.unit as typeof priceUnits[number])||r.quoteId.split('--')[0]!==r.branchId)errors.push('APPROVE cần đơn vị và chi nhánh khớp quote');
 }
 return errors;
}
