import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {markNotificationRead} from './actions';

export const dynamic='force-dynamic';

export default async function WorkspaceNotificationsPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params,en=locale==='en';
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:notifications,error}=await supabase.from('platform_notifications').select('id,title,body,notification_type,created_at,read_at').order('created_at',{ascending:false}).limit(100);
 if(error)throw new Error('Meldungen konnten nicht geladen werden.');
 return <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
  <p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">{en?'YOUR ACCOUNT':'DEIN ACCOUNT'}</p>
  <h1 className="mt-2 text-4xl font-black tracking-[-.05em]">{en?'Notifications':'Meldungen'}</h1>
  <p className="mt-2 text-sm text-black/50">{en?'Messages addressed to your account.':'Nachrichten, die direkt an deinen Account gerichtet sind.'}</p>
  <div className="mt-7 grid gap-3">
   {(notifications||[]).map(item=><article key={item.id} className={'rounded-2xl border-2 p-5 '+(item.read_at?'border-black/10 bg-white/70':'border-[#171717] bg-[#fffefa] shadow-[3px_3px_0_#171717]')}>
    <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-base font-black">{item.title}</h2><span className="text-[10px] font-semibold text-black/40">{new Date(item.created_at).toLocaleString(en?'en-GB':'de-DE')}</span></div>
    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-black/65">{item.body}</p>
    {!item.read_at&&<form action={markNotificationRead} className="mt-4"><input type="hidden" name="id" value={item.id}/><button className="rounded-lg border border-black/20 px-3 py-2 text-xs font-black">{en?'Mark as read':'Als gelesen markieren'}</button></form>}
   </article>)}
   {!notifications?.length&&<p className="rounded-2xl border-2 border-dashed border-black/15 p-8 text-center text-sm text-black/45">{en?'No notifications yet.':'Du hast noch keine Meldungen.'}</p>}
  </div>
 </main>;
}
