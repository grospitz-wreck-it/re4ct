import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import deMessages from '@/messages/de.json';
import enMessages from '@/messages/en.json';
import {AbyssLocalizationManager} from '@/components/admin/abyss-localization-manager';

export const dynamic='force-dynamic';
type Catalog=Record<string,unknown>;
function mergeMessages(base:Catalog,override:unknown):Catalog{
 if(!override||typeof override!=='object'||Array.isArray(override))return base;
 const result:Catalog={...base};
 for(const [key,value] of Object.entries(override as Catalog))result[key]=value&&typeof value==='object'&&!Array.isArray(value)?mergeMessages(result[key]&&typeof result[key]==='object'?result[key] as Catalog:{},value):value;
 return result;
}
export default async function AbyssLocalizationsPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;
 const supabase=await createClient();
 if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect('/login?next=/abyss/localizations');
 const admin=createAdminClient();
 const {data:role}=await admin.from('platform_user_roles').select('id').eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
 if(!role)redirect('/workspace');
 const [{data:rows,error:languageError},{data:settings,error:settingsError}]=await Promise.all([
  admin.from('platform_localization_languages').select('locale,label,native_name,catalog,enabled,is_default').order('locale'),
  admin.from('platform_localization_settings').select('locked_keys').eq('id',true).maybeSingle()
 ]);
 const byLocale=new Map((rows||[]).map(row=>[row.locale,row]));
 const languages=[
  {locale:'de',label:byLocale.get('de')?.label||'German',nativeName:byLocale.get('de')?.native_name||'Deutsch',enabled:true,isDefault:true},
  {locale:'en',label:byLocale.get('en')?.label||'English',nativeName:byLocale.get('en')?.native_name||'English',enabled:true,isDefault:false},
  ...(rows||[]).filter(row=>row.locale!=='de'&&row.locale!=='en').map(row=>({locale:row.locale,label:row.label,nativeName:row.native_name,enabled:row.enabled,isDefault:false}))
 ];
 const catalogs:Record<string,Catalog>={
  de:mergeMessages(deMessages as Catalog,byLocale.get('de')?.catalog),
  en:mergeMessages(enMessages as Catalog,byLocale.get('en')?.catalog),
  ...Object.fromEntries((rows||[]).filter(row=>row.locale!=='de'&&row.locale!=='en').map(row=>[row.locale,mergeMessages(deMessages as Catalog,row.catalog)]))
 };
 return <AbyssLocalizationManager locale={locale} languages={languages} catalogs={catalogs} lockedKeys={settings?.locked_keys||[]} loadError={Boolean(languageError||settingsError)}/>;
}
