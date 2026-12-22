import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {updateBusinessDowngradeRetention} from '../actions';

export const dynamic='force-dynamic';

export default async function AbyssSystemPage(){
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const admin=createAdminClient();
 const {data:role}=await admin.from('platform_user_roles').select('id').eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
 if(!role)redirect('/workspace');
 const {data:setting}=await admin.from('platform_settings').select('setting_value').eq('setting_key','business_downgrade_retention_days').maybeSingle();
 const days=typeof setting?.setting_value==='number'?setting.setting_value:365;
 return <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
  <a href="/abyss" className="text-xs font-bold text-black/50">← Abyss</a>
  <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#e9167b]">ABYSS · SYSTEM & DATEN</p>
  <h1 className="mt-2 text-4xl font-black tracking-[-.05em]">Aufbewahrung</h1>
  <p className="mt-2 max-w-2xl text-sm leading-6 text-black/50">Diese Frist gilt global für künftige Business→Free-Downgrades. Bereits angelegte Downgrade-Ereignisse behalten ihren gespeicherten Fristwert.</p>
  <form action={updateBusinessDowngradeRetention} className="mt-8 rounded-3xl border-2 border-[#171717] bg-[#fffefa] p-6 shadow-[5px_5px_0_#171717]">
   <label className="grid max-w-sm gap-2 text-xs font-black">Aufbewahrungsdauer in Tagen
    <input type="number" name="retention_days" min={1} max={3650} required defaultValue={days} className="min-h-12 rounded-xl border-2 border-black/15 bg-white px-3 text-lg font-black"/>
   </label>
   <p className="mt-3 text-xs text-black/45">Zulässig: 1 bis 3650 Tage. Standardwert: 365 Tage.</p>
   <button className="mt-6 min-h-12 rounded-xl border-2 border-[#171717] bg-[#ffe500] px-5 text-sm font-black shadow-[3px_3px_0_#171717]">Einstellung speichern</button>
  </form>
 </main>;
}
