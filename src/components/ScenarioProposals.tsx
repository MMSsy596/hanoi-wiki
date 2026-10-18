import {useState} from 'react';
import {catalog} from '../data/catalog';
import {scenarioProposals,proposalEntries,proposalKey,swapProposalLeg} from '../domain/proposals';
import type {ScenarioProposal,ProposalPricing} from '../domain/proposals';
import type {PriceSelection} from '../domain/pricing';
import type {PlannerBudgetRequest} from '../domain/budget';
import {scenarios} from '../domain/scenarios';
import {nextStopStart} from '../domain/planSafety';
import {money} from '../domain/engine';
import type {Context,Entry,Plan} from '../domain/types';
export function ScenarioProposals({context,explore,plan,onAppend,pricing,budgetRequest}:{context:Context;explore:boolean;plan:Plan;pricing?:ProposalPricing;budgetRequest?:PlannerBudgetRequest;onAppend?:(entries:Entry[],people:number,constraints:Plan['constraints'],selections?:Record<string,PriceSelection[]>,request?:PlannerBudgetRequest)=>boolean}) {
 const [scenario,setScenario]=useState('rain');
 const [buffer,setBuffer]=useState(15);
 const [options,setOptions]=useState<ScenarioProposal[]>();
 const [originals,setOriginals]=useState<ScenarioProposal[]>([]);
 const [added,setAdded]=useState<string[]>([]);
 function generate() {const p=scenarioProposals(catalog,context,scenario,explore,buffer,pricing?{...pricing,start:nextStopStart(plan.stops,buffer)}:undefined);setOptions(p);setOriginals(p);}
 const choices=originals.flatMap(p=>p.legs).filter((l,i,a)=>a.findIndex(x=>x.activityId===l.activityId && x.venueId===l.venueId)===i);
 return <section className="panel scenario-proposals">
  <h3>Gợi ý kèo 2–3 điểm</h3>
  <p>Giữ bộ lọc loại nội dung hiện tại. Địa điểm chưa rõ giá/sức chứa chỉ tham gia khi bạn chủ động mở khám phá.</p>
  <label>Bối cảnh cuộc hẹn<select value={scenario} onChange={e=>{setScenario(e.target.value);setOptions(undefined);}}>{scenarios.map(s=><option value={s.id} key={s.id}>{s.title}</option>)}</select></label>
  <label>Khoảng đệm giữa điểm (phút, không phải ETA)<input type="number" min="0" max="180" value={buffer} onChange={e=>{setBuffer(Number(e.target.value));setOptions(undefined);}}/></label>
  <button className="btn secondary" onClick={generate}>Ghép phác thảo theo lựa chọn</button>
  {options?.length===0 && <p role="status">Chưa đủ dữ liệu đáp ứng đồng thời bối cảnh và bộ lọc. Hãy đổi loại nội dung/khu vực hoặc chủ động xem địa điểm cần xác nhận.</p>}
  {options?.map((p,i)=>{
   const key=proposalKey(p);const full=plan.stops.length+p.legs.length>30;
   const end=nextStopStart(plan.stops,buffer)+p.totalMinutes;
   const reason=added.includes(key)?'Đã thêm phương án này':full?'Mỗi kèo tối đa 30 điểm dừng':end>1440?'Không đủ giờ trong ngày hiện tại':'';
   return <article key={i} className="panel">
    <h4>Phương án {i+1} · {p.totalMinutes} phút dự trù</h4>
    <p>Phần đã biết: {money(p.knownTotalGroup?.[0]??p.knownTotalPerPerson[0]*context.people)}–{money(p.knownTotalGroup?.[1]??p.knownTotalPerPerson[1]*context.people)} / nhóm · bình quân {money(p.knownTotalPerPerson[0])}–{money(p.knownTotalPerPerson[1])}/người · {p.unknownCostLegs} khoản cần xác nhận</p>
    {p.budgetGate&&<p className="proposal-budget">Đã có: {money(p.budgetGate.existingKnown[1])} · Thêm: {money(p.budgetGate.proposedKnown[1])} · Tổng sau thêm: {money(p.budgetGate.combinedKnown[1])} · Quỹ: {money(p.budgetGate.budget)} · Còn lại: {money(p.budgetGate.remainingBudget)} · {p.budgetGate.unknown} khoản chưa rõ.</p>}
    <ol>{p.legs.map((l,index)=><li key={index}>
     <strong>{l.title}</strong> · {l.durationMinutes} phút · {l.locationConfidence==='verified'?'Điểm đã xác minh':l.locationConfidence==='approximate'?'Pin xấp xỉ':'Nhóm cần chọn nơi'}
     <p>{l.rationale.join(' · ')}</p>{l.budgetUnknownReason && <p>{l.budgetUnknownReason}</p>}
     <label>Đổi điểm cùng vai trò {index+1}<select aria-label={`Đổi điểm ${index+1} phương án ${i+1}`} value={l.activityId+':'+(l.venueId??'')} onChange={e=>{
      const replacement=choices.find(x=>x.activityId+':'+(x.venueId??'')===e.target.value);
      if(!replacement) return; const next=swapProposalLeg(p,index,replacement,context,buffer,pricing?{...pricing,start:nextStopStart(plan.stops,buffer)}:undefined);
      if(next) setOptions(current=>current?.map((x,n)=>n===i?next:x));
     }}>{choices.filter(x=>!!x.venueId===!!l.venueId && catalog.find(e=>e.id===x.activityId)?.kind===catalog.find(e=>e.id===l.activityId)?.kind).map(x=>{
      const value=x.activityId+':'+(x.venueId??'');
      const valid=swapProposalLeg(p,index,x,context,buffer,pricing?{...pricing,start:nextStopStart(plan.stops,buffer)}:undefined);
      return <option key={value} value={value} disabled={!valid}>{x.title}{!valid?' · vượt giới hạn/trùng điểm':''}</option>;
     })}</select></label>
    </li>)}</ol>
    {p.warnings.map(w=><p key={w} className="muted">{w}</p>)}
    {onAppend && <button className="btn primary" disabled={!!reason} onClick={()=>{const committed=onAppend(proposalEntries(p,catalog),context.people,{budgetPerPerson:context.budgetMode==='group'?Math.floor(context.budget/context.people):context.budget,minutes:context.minutes,bufferMinutes:buffer},pricing?Object.fromEntries(p.legs.filter(l=>l.venueId&&l.groupEstimate).map(l=>[l.venueId!,pricing.selectionsByVenue[l.venueId!]])):undefined,budgetRequest?{...budgetRequest,strictBudget:!explore}:undefined);if(committed)setAdded(a=>[...a,key]);}}>Thêm cả phác thảo vào kèo</button>}
    {reason && <p role="status">{reason}</p>}
   </article>;
  })}
 </section>;
}
