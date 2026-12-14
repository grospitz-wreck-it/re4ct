import {redirect} from 'next/navigation';
import Link from 'next/link';
import {createClient} from '@/lib/supabase/server';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';
import {BrandCreateForm} from '@/components/workspace/brand-create-form';
import {ArrowUpRight, Bell, CaretDown, ChartLineUp, House, InstagramLogo, Stack, Lightning, MagnifyingGlass, Plus, Sparkle, SquaresFour, UsersThree} from '@phosphor-icons/react/dist/ssr';

export default async function WorkspacePage({searchParams}: {searchParams: Promise<{error?: string}>}) {
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data: memberships, error} = await supabase.from('workspace_memberships').select('role, workspace:workspaces(id,name,slug)').eq('user_id', user.id).limit(1);
  if (error || !memberships?.length) {
    const params = await searchParams;
    return <WorkspaceOnboarding error={params.error}/>;
  }
  const membership = memberships[0] as unknown as {role: string; workspace: {id: string; name: string; slug: string}};
  const {data: brands} = await supabase.from('brands').select('id,name,industry,primary_color,created_at').eq('workspace_id', membership.workspace.id).order('created_at', {ascending: false});
  const params = await searchParams;
  const brandErrors: Record<string,string> = {brand_name:'Bitte gib einen gÃ¼ltigen Ma¶»§q«^