import {useEffect,useRef,useState} from 'react';
import type {Plan} from '../domain/types';
import type {BudgetDraft} from '../domain/budget';
import {parseBudgetJSON} from '../domain/budgetStorage';
import {packBudget} from '../domain/budgetShare';
import {download,planErrors} from '../domain/engine';
export function BudgetTransfer({plan,draft,shared,onImport}:{plan:Plan;draft:BudgetDraft;shared:boolean;onImport:(p:Plan,d:BudgetDraft)=>void}) {
 const [link,setLink]=useState(''),[message,setMessage]=useState('');
 const revision=useRef(0);
 useEffect(()=>{revision.current++;setLink('');},[plan,draft]);
 const envelope={schema:'chot-keo-budget-v1' as const,plan,budget:draft};
 return <section className="panel">
  <h3>Lưu và chia sẻ dự trù chi tiết</h3>
  <p>JSON và link này gồm lịch trình cùng các khoản chi tiết. Link v1 ở phần dưới chỉ chứa dự trù cũ/người. Không ghi GPS, thông tin cá nhân hoặc lịch riêng tư; ai có link đều đọc được, không thu hồi được.</p>
  <button className="btn secondary" onClick={()=>{
   const json=JSON.stringify(envelope,null,2);if(!parseBudgetJSON(json)){setMessage('Dự trù chưa hợp lệ hoặc quá 100 KB; sửa các số liệu trước khi xuất.');return;}download('chot-keo-du-tru.json',json);
  }}>Xuất JSON dự trù chi tiết</button>
  <button className="btn secondary" disabled={!!planErrors(plan).length||!plan.stops.length} onClick={async()=>{
   const current=revision.current;setLink('');try{const token=await packBudget(envelope);if(current!==revision.current)return;const url=`${location.origin}${import.meta.env.BASE_URL}#/chia-se-du-tru/${token}`;setLink(url);try{await navigator.clipboard.writeText(url);setMessage('Đã sao chép link dự trù.');}catch{setMessage('Link đã tạo. Chọn và sao chép thủ công bên dưới.');}}catch(error){setMessage((error as Error).message);}
  }}>Tạo link dự trù chi tiết</button>
  {link&&<label>Link dự trù chỉ đọc<input readOnly value={link} onFocus={e=>e.target.select()}/></label>}
  {!shared&&<label className="file-button">Nhập JSON dự trù chi tiết<input type="file" accept=".json,application/json" onChange={async e=>{
   const file=e.target.files?.[0];e.target.value='';if(!file)return;
   if(file.size>100000){setMessage('Tệp tối đa 100 KB. Bản hiện tại được giữ lại.');return;}
   try{const next=parseBudgetJSON(await file.text());if(!next){setMessage('Tệp dự trù không hợp lệ. Bản hiện tại được giữ lại.');return;}onImport(next.plan,next.budget);setLink('');setMessage('Đã nhập bản dự trù hợp lệ.');}catch{setMessage('Không đọc được tệp. Bản hiện tại được giữ lại.');}
  }}/></label>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
