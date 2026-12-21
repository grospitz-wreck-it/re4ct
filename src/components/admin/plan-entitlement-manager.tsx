'use client';
import {useState,useTransition} from 'react';
import {updatePlanEntitlement} from '@/app/[locale]/abyss/actions';
type Plan={id:string;name:string;description:string|null;is_active:boolean;sort_order:number};
type Entitlement={plan_id:string;feature_key:string;enabled:boolean;limit_value:unknown};
export function PlanEntitlementManager({language,plans,entitlements}:{language:'de'|'en';plans:Plan[];entitlements:Entitlement[]}){
 const en=language==='en';const [error,setError]=useState('');const [pending,startTransition]=useTransition();
 const labels:Record<string,string>={'content.create':en?'Create content':'Content erstellen','content.schedule':en?'Schedule content':'Content planen','team.collaboration':en?'Team collaboration':'Team-Zusammenarbeit','team.invite':en?'Invite members':'Mitglieder einladen','publisher.access':en?'Publisher access':'Publisher-Zugriff'};
 function save(planId:string,featureKey:string,enabled:boolean,limitValue:string){
  setError('');startTransition(async()=>{try{const data=new FormData();data.set('planId',planId);data.set('featureKey',featureKey);data.set('enabled',String(enabled));data.set('limitValue',limitValue);await updatePlanEntitlement(data);}catch(e){setError(e instanceof Error?e.message:'Save failed.');}});
 }
 return <section className="comic-card mb-7 overflow-hidden rounded-[25px] border-2 border-[#171717] bg-[#fffefa] shadow-[5px_5px_0_#171717]">
  <header className="border-b-2 border-[#171717] bg-[#cffafe] px-5 py-4"><p className="text-[10px] font-black tracking-[.18em] text-black/45">BILLING · ENTITLEMENTS</p><h2 className="mt-1 text-xl font-black">{en?'Plans & permissions':'Tarife & Berechtigungen'}</h2><p className="mt-1 text-xs text-black/55">{en?'Central feature access per workspace plan. Roles remain separate.':'Zentrale Feature-Freigaben pro Workspace-Tarif. Rollen bleiben davon getrennt.'}</p></header>
  {error&&<p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
  <div className="grid gap-4 p-4 lg:grid-cols-2">{plans.map(plan=><article key={plan.id} className="rounded-2xl border-2 border-[#171717] bg-white p-4 shadow-[3px_3px_0_#171717]">
   <div className="mb-3 flex items-center justify-between"><div><h3 className="text-lg font-black">{plan.name}</h3><p className="text-[10px] text-black/45">{plan.description}</p></div><span className="rounded-full bg-[#ffe500] px-3 py-1 text-[10px] font-black uppercase">{plan.id}</span></div>
   <div className="space-y-2">{entitlements.filter(item=>item.plan_id===plan.id).map(item=><EntitlementRow key={item.feature_key} item={item} label={labels[item.feature_key]||item.feature_key} disabled={pending} onSave={(enabled,limit)=>save(plan.id,item.feature_key,enabled,limit)}/>)}</div>
  </article>)}</div>
  <footer className="border-t border-black/10 bg-[#f7f5f0] px-5 py-3 text-[10px] text-black/45">{en?'Workspace-specific overrides are supported by the data model but are not edited here.':'Workspace-spezifische Ausnahmen unterstützt das Datenmodell; sie werden hier noch nicht bearbeitet.'}</footer>
 </section>;
}
function EntitlementRow({item,label,disabled,onSave}:{item:Entitlement;label:string;disabled:boolean;onSave:(enabled:boolean,limit:string)=>void}){
 const [enabled,setEnabled]=useState(item.enabled);const [limit,setLimit]=useState(item.limit_value==null?'':JSON.stringify(item.limit_value));
 return <div className="flex flex-wrap items-center gap-2 rounded-xl border border-black/10 bg-[#faf9f5] p-3">
  <label className="flex min-w-[170px] flex-1 items-center gap-2 text-xs font-bold"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} disabled={disabled}/>{label}</label>
  <input aria-label="Limit JSON" value={limit} onChange={e=>setLimit(e.target.value)} placeholder="Limit JSON (optional)" className="min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-2 py-2 text-[10px]"/>
  <button type="button" disabled={disabled} onClick={()=>onSave(enabled,limit)} className="rounded-lg border-2 border-[#171717] bg-[#ffe500] px-3 py-2 text-[10px] font-black shadow-[2px_2px_0_#171717] disabled:opacity-40">Speichern</button>
 </div>;
}
