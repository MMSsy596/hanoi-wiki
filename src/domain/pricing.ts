import {validDate,localToday} from './evidence.ts';
export const priceUnits=['per_ticket','per_person','per_room_hour','per_court_hour','per_table_hour','per_item','per_group_service','unknown'] as const;
export type PriceUnit=typeof priceUnits[number];
export const ticketClasses=['standard','student','child','senior','unspecified'] as const;
export type TicketClass=typeof ticketClasses[number];
export interface PriceQuote {
 quoteId:string;venueId:string;serviceId:string;displayName:string;unit:PriceUnit;
 minVnd:number;maxVnd:number;sourceUrl:string;checkedAt:string;reviewAfterDays:number;
 provenance:'operator_published'|'official_publication'|'directory_indicative'|'editorial_estimate'|'user_manual_quote'|'unknown';
 publishState:'candidate'|'approved_reference'|'needs_review'|'rejected';
 applicableBranchId?:string;dayClass?:'weekday'|'weekend_or_holiday'|'all';timeSlot?:{start:string;end:string};
 eligibility?:string;ticketClass?:TicketClass;minPeople?:number;maxPeople?:number;billingBlockMinutes?:number;
 includedServiceIds?:string[];excludes?:string[];notes:string[];validFrom?:string;validUntil?:string;
 reviewedBy?:string;reviewedAt?:string;allowsMultipleResources?:boolean;
}
export interface ManualPrice {label:string;unit:PriceUnit;minVnd:number;maxVnd:number;billingBlockMinutes?:number;}
export interface PriceSelection {id:string;quoteId?:string;quantity:number;eligibilityConfirmed?:boolean;resourcesConfirmed?:boolean;manual?:ManualPrice;}
export interface PricingContext {venueId:string;people:number;ticketCounts?:Record<TicketClass,number>;date:string;start:number;duration:number;calendar:'ordinary'|'holiday'|'unknown';today?:string;}
export interface CostEstimate {
 knownMinVnd:number;knownMaxVnd:number;unknownItems:{label:string;reason:string}[];conditionalItems:string[];
 breakdown:{label:string;unit:PriceUnit;quantity:number;lineMinVnd:number;lineMaxVnd:number;sourceUrl?:string;provenance:string}[];
 completeness:'complete_reference_only'|'partial'|'unknown';warnings:string[];
}
export const integer=(n:unknown,max=1000000000):n is number=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=max;
const text=(s:unknown)=>typeof s==='string'&&s.trim().length>0&&s.length<=500;
const urlValid=(s:unknown)=>{try{const u=new URL(String(s));return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const timeValue=(s:string)=>/^\d\d:\d\d$/.test(s)&&+s.slice(0,2)<24&&+s.slice(3)<60?+s.slice(0,2)*60 + +s.slice(3):NaN;
export function quoteErrors(q:PriceQuote,today=localToday()):string[] {
 if(!q||typeof q!=='object')return ['Quote không hợp lệ'];
 const errors:string[]=[];
 if(![q.quoteId,q.venueId,q.serviceId,q.displayName].every(text)||!priceUnits.includes(q.unit))errors.push('Thiếu định danh/đơn vị');
 if(!integer(q.minVnd)||!integer(q.maxVnd)||q.minVnd>q.maxVnd)errors.push('VND phải là số nguyên trong giới hạn');
 if(!urlValid(q.sourceUrl)||!validDate(q.checkedAt)||q.checkedAt>today||!integer(q.reviewAfterDays,365)||q.reviewAfterDays<1)errors.push('Nguồn/ngày đối chiếu không hợp lệ');
 if(!['operator_published','official_publication','directory_indicative','editorial_estimate','user_manual_quote','unknown'].includes(q.provenance)||!['candidate','approved_reference','needs_review','rejected'].includes(q.publishState))errors.push('Phân loại quote sai');
 if(!Array.isArray(q.notes)||!q.notes.every(text)||[q.includedServiceIds,q.excludes].some(a=>a!==undefined&&(!Array.isArray(a)||a.length>30||!a.every(text)||new Set(a).size!==a.length)))errors.push('Ghi chú/quyền lợi không hợp lệ');
 if((q.eligibility!==undefined&&!text(q.eligibility))||(q.applicableBranchId!==undefined&&!text(q.applicableBranchId))||(q.allowsMultipleResources!==undefined&&typeof q.allowsMultipleResources!=='boolean'))errors.push('Điều kiện/chi nhánh sai kiểu');
 if(q.dayClass!==undefined&&!['weekday','weekend_or_holiday','all'].includes(q.dayClass))errors.push('Loại ngày không hợp lệ');
 if(q.ticketClass!==undefined&&!ticketClasses.includes(q.ticketClass))errors.push('Loại vé không hợp lệ');
 for(const k of ['minPeople','maxPeople','billingBlockMinutes'] as const)if(q[k]!==undefined&&(!integer(q[k],k==='billingBlockMinutes'?1440:100)||q[k]!<1))errors.push('Giới hạn dịch vụ không hợp lệ');
 if(q.minPeople&&q.maxPeople&&q.minPeople>q.maxPeople)errors.push('Khoảng nhóm không hợp lệ');
 if(q.timeSlot&&(!Number.isFinite(timeValue(q.timeSlot.start))||!Number.isFinite(timeValue(q.timeSlot.end))||timeValue(q.timeSlot.start)>=timeValue(q.timeSlot.end)))errors.push('Khung giờ không hợp lệ');
 for(const d of [q.validFrom,q.validUntil])if(d!==undefined&&!validDate(d))errors.push('Ngày hiệu lực sai');
 if(q.validFrom&&q.validUntil&&q.validFrom>q.validUntil)errors.push('Khoảng hiệu lực sai');
 if(q.publishState==='approved_reference'&&(!text(q.reviewedBy)||!validDate(q.reviewedAt)||q.reviewedAt>today||q.reviewedAt<q.checkedAt||q.applicableBranchId!==q.venueId||!['operator_published','official_publication','editorial_estimate'].includes(q.provenance)))errors.push('Thiếu quyết định duyệt đúng chi nhánh');
 if(q.publishState==='approved_reference'&&(q.unit==='unknown'||(typeof q.unit==='string'&&q.unit.endsWith('_hour')&&!q.billingBlockMinutes)))errors.push('Chưa rõ đơn vị/block, không thể duyệt giá');
 return errors;
}
export function quoteConflicts(q:PriceQuote,others:PriceQuote[]) {
 return others.filter(other=>other!==q&&other.publishState==='approved_reference'&&other.venueId===q.venueId&&other.serviceId===q.serviceId&&other.ticketClass===q.ticketClass&&(other.eligibility??'')===(q.eligibility??'')&&
  (!q.dayClass||q.dayClass==='all'||!other.dayClass||other.dayClass==='all'||q.dayClass===other.dayClass)&&
  (q.validFrom??'0000')<=(other.validUntil??'9999')&&(other.validFrom??'0000')<=(q.validUntil??'9999')&&
  (q.minPeople??1)<=(other.maxPeople??100)&&(other.minPeople??1)<=(q.maxPeople??100)&&
  (!q.timeSlot||!other.timeSlot||(timeValue(q.timeSlot.start)<timeValue(other.timeSlot.end)&&timeValue(other.timeSlot.start)<timeValue(q.timeSlot.end)))&&
  (q.minVnd!==other.minVnd||q.maxVnd!==other.maxVnd||q.unit!==other.unit||q.billingBlockMinutes!==other.billingBlockMinutes||!!q.allowsMultipleResources!==!!other.allowsMultipleResources||q.minPeople!==other.minPeople||q.maxPeople!==other.maxPeople));
}
export function estimateStopCost(selections:PriceSelection[],quotes:PriceQuote[],c:PricingContext):CostEstimate {
 const result:CostEstimate={knownMinVnd:0,knownMaxVnd:0,unknownItems:[],conditionalItems:[],breakdown:[],completeness:'unknown',warnings:['Chỉ tính các khoản đã chọn; chưa xác nhận đặt chỗ, phí ngoài danh sách hoặc hóa đơn cuối.']};
 const unknown=(label:string,reason:string)=>result.unknownItems.push({label,reason});
 const contextOK=integer(c.people,100)&&c.people>=1&&validDate(c.date)&&integer(c.start,1439)&&integer(c.duration,1440)&&c.duration>0&&c.start+c.duration<=1440&&['ordinary','holiday','unknown'].includes(c.calendar);
 const buckets=c.ticketCounts;
 const bucketsOK=!!buckets&&ticketClasses.every(k=>integer(buckets[k],100))&&Object.keys(buckets).every(k=>(ticketClasses as readonly string[]).includes(k))&&Object.values(buckets).reduce((a,b)=>a+b,0)===c.people;
 const resolved=selections.map(s=>({s,q:s.quoteId?quotes.find(q=>q.quoteId===s.quoteId):undefined}));
 const seen=new Set<string>();const ticketUsage=new Map<string,number>();
 for(const {s,q} of resolved) {
  const manual=s.manual;const label=q?.displayName??manual?.label??'Khoản cần hỏi';
  if(!integer(s.quantity,10000)||!contextOK||seen.has(s.id)||!text(s.id)){unknown(label,'Số lượng/bối cảnh hoặc mã khoản không hợp lệ');continue;}
  seen.add(s.id);
  // Số lượng 0 chỉ bỏ khoản khỏi tổng, không chứng minh địa điểm miễn phí hay đã đủ phạm vi chi phí.
  if(s.quantity===0){unknown(label,'Khoản chưa được chọn; chưa xác nhận đủ phạm vi chi phí');continue;}
  if((!!manual&&!!s.quoteId)||(!manual&&!q)){unknown(label,'Chưa có đơn giá đã chọn');continue;}
  const unit=q?.unit??manual!.unit;const min=q?.minVnd??manual!.minVnd;const max=q?.maxVnd??manual!.maxVnd;
  let reason='';
  if(!priceUnits.includes(unit)||unit==='unknown'||!integer(min)||!integer(max)||min>max)reason='Chưa rõ đơn vị hoặc đơn giá';
  if(q) {
   if(quoteErrors(q,c.today).length||q.publishState!=='approved_reference')reason='Giá đang chờ duyệt hoặc hồ sơ không hợp lệ';
   if(quoteConflicts(q,quotes).length)reason='Có giá xung đột cùng điều kiện; cần review lại';
   if(q.venueId!==c.venueId||q.applicableBranchId!==c.venueId)reason='Chưa xác nhận đúng chi nhánh';
   const due=new Date(q.checkedAt+'T00:00:00Z').getTime()+q.reviewAfterDays*86400000;
   if(!Number.isFinite(due)||due<new Date((c.today??localToday())+'T00:00:00Z').getTime()||due<new Date(c.date+'T00:00:00Z').getTime())reason='Giá đã tới hạn đối chiếu cho ngày chọn';
   if((q.validFrom&&c.date<q.validFrom)||(q.validUntil&&c.date>q.validUntil))reason='Ngoài ngày hiệu lực';
   const weekend=[0,6].includes(new Date(c.date+'T00:00:00Z').getUTCDay());
   if(q.dayClass&&q.dayClass!=='all'&&(c.calendar==='unknown'||(q.dayClass==='weekday'&&(weekend||c.calendar==='holiday'))||(q.dayClass==='weekend_or_holiday'&&!weekend&&c.calendar!=='holiday')))reason='Cần xác nhận loại ngày/cuối tuần/lễ';
   if(q.timeSlot&&(c.start<timeValue(q.timeSlot.start)||c.start+c.duration>timeValue(q.timeSlot.end)))reason='Không nằm trọn trong khung giờ giá';
   if(q.eligibility){result.conditionalItems.push(q.eligibility);if(!s.eligibilityConfirmed)reason='Chưa chủ động xác nhận đủ điều kiện';}
   if((q.minPeople&&c.people<q.minPeople)||(q.maxPeople&&c.people>q.maxPeople))reason='Nhóm ngoài hạng dịch vụ; không tự chia nhiều phòng';
   const rights=new Set([q.serviceId,...(q.includedServiceIds??[])]);
   if(resolved.some(other=>other.s.id!==s.id&&other.s.quantity>0&&other.q&&other.q.venueId===q.venueId&&!(other.q.unit==='per_ticket'&&q.unit==='per_ticket'&&other.q.ticketClass!==q.ticketClass&&!other.q.includedServiceIds?.length&&!q.includedServiceIds?.length)&&[other.q.serviceId,...(other.q.includedServiceIds??[])].some(id=>rights.has(id))))reason='Dịch vụ/combo trùng quyền lợi; chọn một phương án';
  }
  let count=s.quantity;
  if(unit==='per_person')count=c.people;
  if(unit==='per_ticket') {
   const bucket=q?.ticketClass??'unspecified';
   if(!bucketsOK||bucket==='unspecified'||s.quantity>buckets![bucket])reason='Chưa phân bổ rõ loại vé cho đúng số người';
   const key=(q?.serviceId??'manual-ticket')+':'+bucket;
   const usage=(ticketUsage.get(key)??0)+s.quantity;ticketUsage.set(key,usage);
   if(bucketsOK&&usage>buckets![bucket])reason='Số vé vượt phân bổ';
  }
  if(['per_room_hour','per_court_hour','per_table_hour'].includes(unit)) {
   const block=q?.billingBlockMinutes??manual?.billingBlockMinutes;
   if(!integer(block,1440)||block<1||!s.resourcesConfirmed||(count>1&&!q?.allowsMultipleResources))reason='Cần xác nhận block tính tiền và số tài nguyên; không tự chia phòng';
   else count*=Math.ceil(c.duration/block);
  }
  if(unit==='per_group_service'&&s.quantity!==1)reason='Phí nhóm chỉ tính một lần';
  if(!Number.isSafeInteger(min*count)||!Number.isSafeInteger(max*count)||!Number.isSafeInteger(result.knownMaxVnd+max*count))reason='Tổng vượt giới hạn số an toàn';
  if(reason){unknown(label,reason);continue;}
  result.breakdown.push({label,unit,quantity:count,lineMinVnd:min*count,lineMaxVnd:max*count,...(q?{sourceUrl:q.sourceUrl}:{}),provenance:q?.provenance??'user_manual_quote'});
  result.knownMinVnd+=min*count;result.knownMaxVnd+=max*count;
  if(manual)result.warnings.push('Có dự trù do nhóm nhập; không phải giá cơ sở xác nhận.');
 }
 if(!result.breakdown.length&&!result.unknownItems.length)unknown('Chi phí','Chưa có khoản được chọn để tính dự trù');
 result.completeness=result.unknownItems.length?(result.breakdown.length?'partial':'unknown'):result.breakdown.length?'complete_reference_only':'unknown';
 return result;
}
export function groupBudget(value:number,mode:'group'|'per_person',people:number){if(!['group','per_person'].includes(mode)||!integer(value,mode==='group'?100000000000:1000000000)||!integer(people,100)||people<1)throw Error('Ngân sách không hợp lệ');return value*(mode==='group'?1:people);}
export function splitEvenly(total:number,people:number){if(!integer(total,Number.MAX_SAFE_INTEGER)||!integer(people,100)||people<1)throw Error('Tổng chia không hợp lệ');return Array.from({length:people},(_,i)=>Math.floor(total/people)+(i<total%people?1:0));}
