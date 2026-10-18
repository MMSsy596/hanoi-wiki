import type {Plan} from '../domain/types';
import type {BudgetDraft} from '../domain/budget';
import {budgetSummary,planFingerprint} from '../domain/budget';
import {priceQuotes} from '../data/priceQuotes';
import {priceUnits,ticketClasses} from '../domain/pricing';
import type {PriceSelection,PriceUnit} from '../domain/pricing';
import {money} from '../domain/engine';
const unitLabels:Record<PriceUnit,string>={per_ticket:'Vé theo loại đã phân bổ',per_person:'Mỗi người',per_room_hour:'Phòng / block giờ',per_court_hour:'Sân / block giờ',per_table_hour:'Bàn / block giờ',per_item:'Món/ly đã chọn',per_group_service:'Một lần cho nhóm',unknown:'Cần hỏi, chưa rõ giá'};
export function GroupBudget({plan,draft,setDraft,shared=false}:{plan:Plan;draft:BudgetDraft;setDraft:(d:BudgetDraft)=>void;shared?:boolean}) {
 const summary=budgetSummary(plan,draft,priceQuotes);
 const selectionCount=draft.extras.length+draft.stops.reduce((sum,s)=>sum+s.selections.length,0);
 const canAdd=(length:number,limit:number)=>length<limit&&selectionCount<120;
 const patch=(p:Partial<BudgetDraft>)=>setDraft({...draft,...p,fingerprint:planFingerprint(plan)});
 function setSelections(stopId:string,entryId:string,selections:PriceSelection[]){patch({stops:[...draft.stops.filter(s=>s.stopId!==stopId),{stopId,entryId,selections}]});}
 const addManual=(unknown=false):PriceSelection=>({id:crypto.randomUUID(),quantity:1,...(unknown?{}:{manual:{label:'Dự trù nhóm nhập',unit:'unknown' as const,minVnd:0,maxVnd:0}})});
 function editLines(lines:PriceSelection[],update:(s:PriceSelection[])=>void) {
  return lines.map((s,i)=><div className="panel" key={s.id}>
   <strong>{s.quoteId?priceQuotes.find(q=>q.quoteId===s.quoteId)?.displayName??'Quote không còn trong registry':s.manual?'Tôi nhập dự trù':'Cần hỏi'}</strong>
   {s.manual && <>
    <label>Nội dung khoản {i+1}<input disabled={shared} maxLength={120} value={s.manual.label} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,manual:{...x.manual!,label:e.target.value}}:x))}/></label>
    <label>Đơn vị khoản {i+1}<select disabled={shared} value={s.manual.unit} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,manual:{...x.manual!,unit:e.target.value as PriceUnit}}:x))}>{priceUnits.filter(u=>u!=='per_ticket').map(u=><option key={u} value={u}>{unitLabels[u]}</option>)}</select></label>
    <label>Đơn giá tối thiểu khoản {i+1}<input disabled={shared} type="number" min="0" max="1000000000" value={s.manual.minVnd} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,manual:{...x.manual!,minVnd:Number(e.target.value)}}:x))}/></label>
    <label>Đơn giá tối đa khoản {i+1}<input disabled={shared} type="number" min="0" max="1000000000" value={s.manual.maxVnd} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,manual:{...x.manual!,maxVnd:Number(e.target.value)}}:x))}/></label>
    {s.manual.unit.endsWith('_hour')&&<label>Block tính tiền đã hỏi (phút)<input disabled={shared} type="number" min="1" max="1440" value={s.manual.billingBlockMinutes??''} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,manual:{...x.manual!,billingBlockMinutes:Number(e.target.value)}}:x))}/></label>}
   </>}
   {(s.manual||s.quoteId)&&<label>Số lượng khoản {i+1}<input disabled={shared} type="number" min="0" max="10000" value={s.quantity} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,quantity:Number(e.target.value)}:x))}/></label>}
   {s.quoteId&&<p><a href={priceQuotes.find(q=>q.quoteId===s.quoteId)?.sourceUrl} target="_blank" rel="noreferrer">Giá công bố và điều kiện</a> · {priceQuotes.find(q=>q.quoteId===s.quoteId)?.notes.join(' · ')} · đối chiếu {priceQuotes.find(q=>q.quoteId===s.quoteId)?.checkedAt}</p>}
   {(s.quoteId||s.manual?.unit.endsWith('_hour'))&&<>
    <label className="check"><input disabled={shared} type="checkbox" checked={s.eligibilityConfirmed??false} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,eligibilityConfirmed:e.target.checked}:x))}/>Tôi đã đối chiếu điều kiện áp dụng cho số vé đã chọn</label>
    <label className="check"><input disabled={shared} type="checkbox" checked={s.resourcesConfirmed??false} onChange={e=>update(lines.map(x=>x.id===s.id?{...x,resourcesConfirmed:e.target.checked}:x))}/>Tôi đã hỏi đơn vị block và xác nhận số phòng/sân/bàn</label>
   </>}
   {!shared&&<button className="text-link" onClick={()=>update(lines.filter(x=>x.id!==s.id))}>Bỏ khoản {i+1}</button>}
  </div>);
 }
 return <section className="panel group-budget">
  <h2>Dự trù chi tiết theo đơn vị</h2>
  <p>Không nhân tiền thuê phòng, sân hoặc phí đoàn với số người. Bảng này thay dự trù cũ tại các điểm bạn chọn tính chi tiết.</p>
  <label>Ngân sách tính theo<select disabled={shared} value={draft.budgetMode} onChange={e=>patch({budgetMode:e.target.value as BudgetDraft['budgetMode'],budgetBasis:draft.budgetBasis??draft.budgetMode})}><option value="per_person">Đầu người</option><option value="group">Cả nhóm</option></select></label>
  <label>Giá trị ngân sách (đ)<input disabled={shared} type="number" min="0" max={draft.budgetMode==='group'?100000000000:1000000000} value={draft.budgetMode==='group'?summary.budget:Math.floor(summary.budget/plan.people)} onChange={e=>patch({budgetValue:Number(e.target.value),budgetBasis:draft.budgetMode})}/></label>
  {draft.budgetMode==='per_person'&&summary.budget%plan.people!==0&&<small>Quỹ gốc {money(summary.budget)} được giữ nguyên, phần dư {money(summary.budget%plan.people)} không mất khi chuyển cách hiển thị.</small>}
  <label>Loại ngày do nhóm kiểm tra<select disabled={shared} value={draft.calendar} onChange={e=>patch({calendar:e.target.value as BudgetDraft['calendar']})}><option value="unknown">Chưa xác nhận lịch lễ</option><option value="ordinary">Ngày thường, đã kiểm tra không phải lễ</option><option value="holiday">Ngày lễ</option></select></label>
  <label className="check"><input disabled={shared} type="checkbox" checked={!!draft.ticketCounts} onChange={e=>patch({ticketCounts:e.target.checked?{standard:plan.people,student:0,child:0,senior:0,unspecified:0}:undefined})}/>Chủ động phân bổ loại vé (ban đầu giả định tất cả vé phổ thông)</label>
  {draft.ticketCounts&&ticketClasses.map(k=><label key={k}>Số vé {({standard:'phổ thông',student:'học sinh/sinh viên',child:'trẻ em',senior:'ưu tiên cao tuổi',unspecified:'chưa rõ'} as const)[k]}<input disabled={shared} type="number" min="0" max="100" value={draft.ticketCounts![k]} onChange={e=>patch({ticketCounts:{...draft.ticketCounts!,[k]:Number(e.target.value)}})}/></label>)}
  {plan.stops.map(stop=>{
   const choices=draft.stops.find(s=>s.stopId===stop.id&&s.entryId===stop.entryId);const lines=choices?.selections??[];
   const update=(next:PriceSelection[])=>setSelections(stop.id,stop.entryId,next);
   return <details key={stop.id}><summary>{stop.title} · {choices?'Tính theo khoản đã chọn':'Dự trù v1/người hoặc chưa rõ'}</summary>
    {!shared&&<div className="export-actions"><button className="btn secondary" disabled={!canAdd(lines.length,30)} onClick={()=>update([...lines,addManual()])}>Thêm dự trù thủ công</button><button className="btn secondary" disabled={!canAdd(lines.length,30)} onClick={()=>update([...lines,addManual(true)])}>Thêm khoản cần hỏi</button>
    <button className="text-link" onClick={()=>patch({stops:draft.stops.filter(s=>s.stopId!==stop.id)})}>Dùng lại dự trù v1/người</button></div>}
    {!shared&&<label>Chọn giá công bố đã duyệt<select disabled={!canAdd(lines.length,30)} value="" onChange={e=>{if(e.target.value)update([...lines,{id:crypto.randomUUID(),quoteId:e.target.value,quantity:1}]);}}><option value="">Chọn dịch vụ ({priceQuotes.filter(q=>q.venueId===stop.entryId&&q.publishState==='approved_reference').length} giá đã duyệt)</option>{priceQuotes.filter(q=>q.venueId===stop.entryId&&q.publishState==='approved_reference').map(q=><option key={q.quoteId} value={q.quoteId}>{q.displayName} · {unitLabels[q.unit]}</option>)}</select></label>}
    {editLines(lines,update)}
   </details>;
  })}
  <h3>Khoản khác: ăn, di chuyển, gửi xe, phụ thu</h3>
  <p>Chỉ nhập khi nhóm tự dự trù; không tự cộng VAT hoặc phí dịch vụ.</p>
  {!shared&&<><button className="text-link" disabled={!canAdd(draft.extras.length,60)} onClick={()=>patch({extras:[...draft.extras,addManual()]})}>Thêm khoản ngoài lịch trình</button><button className="text-link" disabled={!canAdd(draft.extras.length,60)} onClick={()=>patch({extras:[...draft.extras,addManual(true)]})}>Thêm chi phí khác chưa rõ</button></>}
  <small>Tối đa 30 khoản/điểm, 60 khoản ngoài lịch trình và 120 khoản cho cả kèo.</small>
  {editLines(draft.extras,next=>patch({extras:next}))}
  <div role="status" className="notice"><div><strong>Phần tiền tính được: {money(summary.min)}–{money(summary.max)} / nhóm</strong><p>Bình quân: {money(summary.perPerson[0])}–{money(summary.perPerson[1])}/người · làm tròn lên, chưa phải hóa đơn.</p><p>{summary.unknown.length} khoản chưa rõ.</p><p>{summary.remaining<0?`Phần đã biết vượt ngân sách ${money(-summary.remaining)}`:summary.unknown.length?`Phần đã biết còn dư ${money(summary.remaining)}; tổng cuối chưa xác định`:`Các khoản đã chọn còn trong quỹ ${money(summary.remaining)}; chưa gồm khoản ngoài danh sách`}</p></div></div>
  <ul>{summary.breakdown.map((line,i)=><li key={i}>{line.label} · {unitLabels[line.unit]} × {line.quantity}: {money(line.lineMinVnd)}–{money(line.lineMaxVnd)} · {line.provenance==='user_manual_quote'?'Nhóm nhập dự trù':line.provenance==='editorial_estimate'?'Ước tính biên tập':'Giá công bố có điều kiện'}</li>)}{summary.unknown.map((u,i)=><li key={'u'+i}>{u.label}: cần hỏi — {u.reason}</li>)}</ul>
  {summary.warnings.map(w=><p className="muted" key={w}>{w}</p>)}
 </section>;
}

