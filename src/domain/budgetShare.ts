import {packPlan,unpackPlan} from './share.ts';
import type {BudgetEnvelope} from './budgetStorage';
import {parseBudgetJSON} from './budgetStorage.ts';
export async function packBudget(envelope:BudgetEnvelope) {
 if(!parseBudgetJSON(JSON.stringify(envelope)))throw Error('Dự trù không hợp lệ hoặc quá 100 KB');
 const text=JSON.stringify([await packPlan(envelope.plan),envelope.budget]);
 const token='b1.'+btoa(Array.from(new TextEncoder().encode(text),c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 if(token.length>4000)throw Error('Dự trù quá dài cho link; hãy xuất JSON chi tiết.');
 return token;
}
export async function unpackBudget(token:string):Promise<BudgetEnvelope|null> {
 try {
  if(!token.startsWith('b1.')||token.length>4000)return null;
  const raw=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.slice(3).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(!Array.isArray(raw)||raw.length!==2||typeof raw[0]!=='string')return null;
  const plan=await unpackPlan(raw[0]);if(!plan)return null;
  return parseBudgetJSON(JSON.stringify({schema:'chot-keo-budget-v1',plan,budget:raw[1]}));
 }catch{return null;}
}
