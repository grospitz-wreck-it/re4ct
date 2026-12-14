'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';

async function authorizedAccount(accountId:string) {
  const supabase = await createClient();
  if (!supabase) redirect('/login');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data:memberships} = await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1);
  const membership = memberships?.[0];
  if (!membership || !['owner','admin','editor'].includes(membership.role)) redirect('/workspace/social-accounts?error=forbidden');
  const admin = createAdminClient();
  const {data:account,error} = await admin.from('social_accounts').select('id,workspace_id').eq('id',accountId).eq('workspace_id',membership.workspace_id).maybeSingle();
  if (error || !account) redirect('/workspace/social-accounts?error=not_found');
  return {admin,account};
}

export async function setSocialAccountEnabled(formData:FormData) {
  const id = String(formData.get('account_id') || '');
  const enabled = String(formData.get('enabled') || '') === 'true';
  const {admin,account} = await authorizedAccount(id);
  const {error} = await admin.from('social_accounts').update({is_enabled:enabled}).eq('id',account.id);
  if (error) redirect('/workspace/social-accounts?error=save');
  revalidatePath('/workspace/social-accounts');
  redirect('/workspace/social-accounts?saved=1');
}

export async function disconnectSocialAccount(formData:FormData) {
  const id = String(formData.get('account_id') || '');
  const {admin,account} = await authorizedAccount(id);
  const {error} = await admin.from('social_accounts').delete().eq('id',account.id);
  if (error) redirect('/workspace/social-accounts?error=disconnect');
  revalidatePath('/workspace/social-accounts');
  redirect('/workspace/social-accounts?disconnected=1');
}
