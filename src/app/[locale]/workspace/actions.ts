'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';

export async function createWorkspace(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  if (name.length < 2 || name.length > 80) redirect('/workspace?error=workspace_name');
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {error} = await supabase.rpc('create_workspace_with_owner', {p_name: name});
  if (error) redirect('/workspace?error=workspace_create');
  revalidatePath('/workspace');
  redirect('/workspace');
}

export async function createBrand(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  const website = String(formData.get('website') ?? '').trim() || null;
  const industry = String(formData.get('industry') ?? '').trim() || null;
  if (name.length < 1 || name.length > 100) redirect('/workspace?error=brand_name');
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data: membership} = await supabase.from('workspace_memberships').select('workspace_id').eq('user_id', user.id).limit(1).maybeSingle();
  if (!membership) redirect('/workspace');
  const {data: brand, erro¶»§q«^