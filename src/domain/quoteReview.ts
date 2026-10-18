import {validDate} from './evidence.ts';
import {priceUnits} from './pricing.ts';
export interface ReviewDecision {quoteId:string;evidenceId:string;label:string;sourceUrl:string;checkedAt:string;unit:string;branchId:string;reviewer:string;decision:'HOLD'|'REJECT'|'APPROVE';reason:string;reviewedAt:string}
// Chỉ kiểm tra hồ sơ, không tự chứng thực danh tính người ký hoặc xuất bản quote.
export function decisionErrors(r:ReviewDecision,today:string):string[] {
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
