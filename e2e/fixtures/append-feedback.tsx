import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import {ScenarioProposals} from '../../src/components/ScenarioProposals';
function Fixture(){
 const [commits,setCommits]=useState(0),[message,setMessage]=useState('');
 const accepted=new URLSearchParams(location.search).get('accepted')==='true';
 return <><output aria-label="Số lần ghi">{commits}</output><p role="status">{message}</p><ScenarioProposals context={{people:4,budget:150000,minutes:180,area:'all',space:'any',mood:'all',kind:'any',age:18,strictBudget:true}} explore={false} plan={{version:1,title:'Fixture',date:'2026-10-20',people:4,stops:[]}} onAppend={()=>{
  if(!accepted){setMessage('Không đủ quỹ hiện tại');return false;}
  setCommits(n=>n+1);return true;
 }}/></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
