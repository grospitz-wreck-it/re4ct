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
