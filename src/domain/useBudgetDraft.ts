import {useEffect,useMemo,useState} from 'react';
import type {Plan} from './types';
import {emptyBudget,planFingerprint} from './budget';
import type {BudgetDraft} from './budget';
import {validBudgetDraft,budgetStorageKey} from './budgetStorage';
export function useBudgetDraft(plan:Plan,shared:boolean,provided?:BudgetDraft) {
 const [draft,setDraft]=useState<BudgetDraft>(()=>{
  if(provided&&validBudgetDraft(provided,plan))return provided;
  if(!shared)try{const value=JSON.parse(localStorage.getItem(budgetStorageKey)??'null');if(validBudgetDraft(value,plan))return value;}catch{/* Dùng bộ nhớ phiên khi storage bị hạn chế. */}
  return emptyBudget(plan);
 });
 const [storageError,setStorageError]=useState(false);
 const fingerprint=planFingerprint(plan);
 const current=useMemo(()=>draft.fingerprint===fingerprint?draft:{...draft,fingerprint,stops:draft.stops.filter(s=>plan.stops.some(p=>p.id===s.stopId&&p.entryId===s.entryId))},[draft,fingerprint,plan]);
 useEffect(()=>{
  if(shared)return;
  if(validBudgetDraft(current,plan))try{localStorage.setItem(budgetStorageKey,JSON.stringify(current));}catch{setStorageError(true);}
 },[draft,fingerprint,shared,plan]);
 return {draft:current,setDraft,storageError};
}
