import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {sendPlatformNotification} from '../actions';

export const dynamic='force-dynamic';

export default async function AbyssMessagesPage(){
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const admin=createAdminClient();
 const {data:role}=await admin.from('platform_user_roles').select('id').eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
 if(!role)redirect('/workspace');
 const {data:{users}}=await admin.auth.admin.listUsers({page:1,perPage:1000});
 return <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
  <a href="/abyss" className="text-xs font-bold text-black/50">← Abyss</a>
  <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#e9167b]">ABYSS · KOMMUNIKATION</p>
  <h1 className="mt-2 text-4xl font-black tracking-[-.05em]">Meldungen</h1>
  <p className="mt-2 max-w-2xl text-sm leading-6 text-black/50">Plattform-Admins können hier gezielte In-App-Nachrichten an einzelne Accounts senden. Nutzer erhalten keinen Zugriff auf dieses Verwaltungsportal.</p>
  <form action={sendPlatformNotification} className="mt-8 grid gap-5 rounded-3xl border-2 border-[#171717] bg-[#fffefa] p-5 shadow-[5px_5px_0_#171717] sm:p-7">
   <label className="grid gap-2 text-xs font-black">Empfänger
    <select name="recipient_user_id" required className="min-h-12 rounded-xl border-2 border-black/15 bg-white px-3 text-sm font-semibold">
     <option value="">Account auswählen …</option>
     {(users||[]).filter(item=>item.id!==user.id).map(item=><option key={item.id} value={item.id}>{item.email||item.id} · {item.id.slice(0,8)}</option>)}
    </select>
   </label>
   <label className="grid gap-2 text-xs font-black">Titel
    <input name="title" required maxLength={160} className="min-h-12 rounded-xl border-2 border-black/15 bg-white px-3 text-sm font-semibold"/>
   </label>
   <label className="grid gap-2 text-xs font-black">Nachricht
    <textarea name="body" required maxLength={4000} rows={6} className="rounded-xl border-2 border-black/15 bg-white p-3 text-sm font-medium"/>
   </label>
   <label className="flex items-center gap-3 text-xs font-bold"><input type="checkbox" name="send_email" defaultChecked className="size-4 accent-[#e9167b]"/> Zusätzlich per E-Mail senden (wenn Resend verfügbar ist)</label>
   <button className="min-h-12 rounded-xl border-2 border-[#171717] bg-[#ffe500] px-5 text-sm font-black shadow-[3px_3px_0_#171717]">Meldung senden</button>
  </form>
 </main>;
}
