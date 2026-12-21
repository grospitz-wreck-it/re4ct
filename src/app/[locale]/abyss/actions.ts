'use server';

import {revalidatePath} from 'next/cache';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';

const assignableRoles=['partner','publisher','creator'] as const;
type AssignableRole=typeof assignableRoles[number];

async function requirePlatformAdmin(){
  const supabase=await createClient();
  if(!supabase) throw new Error('Supabase ist nicht konfiguriert.');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) throw new Error('Bitte melde dich erneut an.');
  const admin=createAdminClient();
  const {data:role,error}=await admin.from('platform_user_roles').select('id')
    .eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
  if(error||!role) throw new Error('Kein Zugriff auf Abyss.');
  return {user,admin};
}

export async function setPlatformRole(formData:FormData){
  const {user,admin}=await requirePlatformAdmin();
  const userId=String(formData.get('userId')||'');
  const role=String(formData.get('role')||'') as AssignableRole;
  const enabled=String(formData.get('enabled')||'')==='true';
  if(!userId||!assignableRoles.includes(role)) throw new Error('Ungültige Rollenänderung.');
  if(userId===user.id) throw new Error('Deine eigenen Plattformrollen kannst du hier nicht ändern.');
  if(enabled){
    const {error}=await admin.from('platform_user_roles').upsert({user_id:userId,role,assigned_by:user.id},{onConflict:'user_id,role'});
    if(error) throw new Error('Rolle konnte nicht vergeben werden.');
  }else{
    const {error}=await admin.from('platform_user_roles').delete().eq('user_id',userId).eq('role',role);
    if(error) throw new Error('Rolle konnte nicht entfernt werden.');
  }
  revalidatePath('/abyss');
}


export async function updatePlanEntitlement(formData:FormData){
  const {admin}=await requirePlatformAdmin();
  const planId=String(formData.get('planId')||'');
  const featureKey=String(formData.get('featureKey')||'');
  const enabled=String(formData.get('enabled')||'')==='true';
  const rawLimit=String(formData.get('limitValue')||'').trim();
  if(!['free','business'].includes(planId)||!featureKey||featureKey.length>120) throw new Error('Ungültiger Tarif oder Feature-Key.');
  let limitValue:unknown=null;
  if(rawLimit){try{limitValue=JSON.parse(rawLimit);}catch{throw new Error('Limit muss gültiges JSON sein.');}}
  const {data:existing,error:lookupError}=await admin.from('plan_entitlements').select('feature_key').eq('plan_id',planId).eq('feature_key',featureKey).maybeSingle();
  if(lookupError||!existing) throw new Error('Unbekanntes Feature. Neue Feature-Keys müssen zuerst im Code definiert werden.');
  const {error}=await admin.from('plan_entitlements').update({enabled,limit_value:limitValue,updated_at:new Date().toISOString()}).eq('plan_id',planId).eq('feature_key',featureKey);
  if(error) throw new Error('Tarifberechtigung konnte nicht gespeichert werden.');
  revalidatePath('/abyss');
  revalidatePath('/workspace');
}
