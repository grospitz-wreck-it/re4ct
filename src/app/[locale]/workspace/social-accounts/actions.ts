'use server';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';

async function authorizedAccount(accountId:string) {
  const supabase = await createClient();
  if (!supabase) redirect('/login');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const membership=await getActiveWorkspaceMembership(supabase,user.id);
  if (!membership || !['owner','admin','editor'].includes(membership.role)) redirect('/workspace/social-accounts?social_error=forbidden');
  const admin = createAdminClient();
  const {data:account,error} = await admin.from('social_accounts').select('id,workspace_id').eq('id',accountId).eq('workspace_id',membership.workspace_id).maybeSingle();
  if (error || !account) redirect('/workspace/social-accounts?social_error=not_found');
  return {admin,account};
}

export async function setSocialAccountEnabled(formData:FormData) {
  const id = String(formData.get('account_id') || '');
  const enabled = String(formData.get('enabled') || '') === 'true';
  const {admin,account} = await authorizedAccount(id);
  const {error} = await admin.from('social_accounts').update({is_enabled:enabled}).eq('id',account.id);
  if (error) redirect('/workspace/social-accounts?social_error=save');
  revalidatePath('/workspace');
  redirect('/workspace/social-accounts?social_status=saved');
}

export async function disconnectSocialAccount(formData:FormData) {
  const id = String(formData.get('account_id') || '');
  const {admin,account} = await authorizedAccount(id);
  const {error} = await admin.from('social_accounts').delete().eq('id',account.id);
  if (error) redirect('/workspace/social-accounts?social_error=disconnect');
  revalidatePath('/workspace');
  redirect('/workspace/social-accounts?social_status=disconnected');
}

export async function disconnectMetaConnection() {
  const supabase = await createClient();
  if (!supabase) redirect('/login');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const membership=await getActiveWorkspaceMembership(supabase,user.id);
  if (!membership || !['owner','admin','editor'].includes(membership.role)) redirect('/workspace/social-accounts?social_error=forbidden');
  const admin = createAdminClient();
  const {error} = await admin.from('social_accounts').delete()
    .eq('workspace_id',membership.workspace_id)
    .in('account_type',['facebook_page','instagram_professional']);
  if (error) redirect('/workspace/social-accounts?social_error=disconnect');
  revalidatePath('/workspace');
  redirect('/workspace/social-accounts?social_status=disconnected');
}
