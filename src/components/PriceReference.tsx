import type {PriceQuote,PriceUnit} from '../domain/pricing';
import {money} from '../domain/engine';
import {localToday} from '../domain/evidence';
export const priceUnitLabels:Record<PriceUnit,string>={per_ticket:'Mỗi vé theo loại đã phân bổ',per_person:'Mỗi người',per_room_hour:'Phòng / block giờ',per_court_hour:'Sân / block giờ',per_table_hour:'Bàn / block giờ',per_item:'Mỗi món/ly đã chọn',per_group_service:'Một lần cho nhóm',unknown:'Cần hỏi, chưa rõ đơn vị'};
export function PriceReference({quote:q}:{quote:PriceQuote}) {
 if(q.publishState!=='approved_reference')return null;
 const today=localToday(),due=new Date(q.checkedAt+'T00:00:00Z').getTime()+q.reviewAfterDays*86400000;
 const stale=!Number.isFinite(due)||due<new Date(today+'T00:00:00Z').getTime()||!!q.validUntil&&q.validUntil<today;
 return <aside className="panel price-reference" aria-label={'Nguồn giá '+q.displayName}>
  <strong>{q.displayName}: {money(q.minVnd)}–{money(q.maxVnd)} · {priceUnitLabels[q.unit]}</strong>
  <p>Giá công bố có điều kiện · <a href={q.sourceUrl} target="_blank" rel="noreferrer">Xem nguồn giá và chính sách</a></p>
  {stale&&<p role="status">Đã tới hạn đối chiếu hoặc hết hiệu lực; cần hỏi lại, chưa dùng làm tổng giá chắc chắn.</p>}
  <p>Đối chiếu {q.checkedAt} · chu kỳ đối chiếu {q.reviewAfterDays} ngày. {q.validFrom&&`Từ ${q.validFrom}. `}{q.validUntil?`Đến ${q.validUntil}.`:'Chưa công bố ngày kết thúc; cần hỏi lại trước khi đi.'}</p>
  <p>{q.applicableBranchId?`Chi nhánh áp dụng: ${q.applicableBranchId}`:'Chưa xác nhận chi nhánh'}{q.billingBlockMinutes&&` · block ${q.billingBlockMinutes} phút`}{q.dayClass&&` · loại ngày: ${q.dayClass}`}{q.timeSlot&&` · ${q.timeSlot.start}–${q.timeSlot.end}`}</p>
  {q.eligibility&&<p>Điều kiện cần tự đối chiếu: {q.eligibility}</p>}
  {q.notes.length>0&&<ul>{q.notes.map((note,i)=><li key={i}>{note}</li>)}</ul>}
  <small>Chỉ dùng khi còn hiệu lực, đúng chi nhánh và nhóm đủ điều kiện. Không tự áp ưu đãi hoặc xác nhận đặt chỗ.</small>
 </aside>;
}
