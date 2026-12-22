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


export async function sendPlatformNotification(formData:FormData){
  const {user,admin}=await requirePlatformAdmin();
  const recipientUserId=String(formData.get('recipient_user_id')||'').trim();
  const title=String(formData.get('title')||'').trim().slice(0,160);
  const body=String(formData.get('body')||'').trim().slice(0,4000);
  if(!recipientUserId||!title||!body)throw new Error('Empfänger, Titel und Nachricht sind erforderlich.');
  const {data:notification,error}=await admin.from('platform_notifications').insert({
    recipient_user_id:recipientUserId,
    notification_type:'platform_admin_message',
    title,body,
    metadata:{sent_by:user.id}
  }).select('id').single();
  if(error||!notification)throw new Error('Meldung konnte nicht gespeichert werden.');
  if(String(formData.get('send_email')||'')==='on'){
    const {data:recipientData}=await admin.auth.admin.getUserById(recipientUserId);
    const email=recipientData.user?.email;
    const resendKey=process.env.RESEND_API_KEY;
    if(email&&resendKey){
      try{
        const response=await fetch('https://api.resend.com/emails',{
          method:'POST',
          headers:{Authorization:`Bearer ${resendKey}`,'Content-Type':'application/json','Idempotency-Key':`platform-notification-${notification.id}`},
          body:JSON.stringify({from:'re4ct <team@re4ct.app>',to:[email],subject:title,text:body})
        });
        if(!response.ok)console.error('[platform-notification] email delivery failed',{status:response.status,notificationId:notification.id});
      }catch(error){console.error('[platform-notification] email request failed',{notificationId:notification.id,message:error instanceof Error?error.message:'unknown'});}
    }else{
      console.warn('[platform-notification] email requested but recipient email or RESEND_API_KEY is unavailable',{notificationId:notification.id});
    }
  }
  revalidatePath('/abyss/messages');
  revalidatePath('/workspace/notifications');
}

export async function updateBusinessDowngradeRetention(formData:FormData){
  const {user,admin}=await requirePlatformAdmin();
  const raw=String(formData.get('retention_days')||'');
  const days=Number(raw);
  if(!Number.isInteger(days)||days<1||days>3650)throw new Error('Die Aufbewahrungsfrist muss zwischen 1 und 3650 Tagen liegen.');
  const {error}=await admin.from('platform_settings').upsert({
    setting_key:'business_downgrade_retention_days',
    setting_value:days,
    description:'Global retention period for assets made unavailable after a Business-to-Free downgrade.',
    updated_at:new Date().toISOString(),
    updated_by:user.id
  },{onConflict:'setting_key'});
  if(error)throw new Error('Aufbewahrungsfrist konnte nicht gespeichert werden.');
  revalidatePath('/abyss/system');
}
