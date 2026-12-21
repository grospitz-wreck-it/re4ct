import {notFound, redirect} from 'next/navigation';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {createClient} from '@/lib/supabase/server';
import {BrandKitEditor} from '@/components/workspace/brand-kit-editor';

export default async function BrandKitPage({params,searchParams}: {params:Promise<{brandId:string;locale:string}>;searchParams:Promise<{saved?:string;error?:string}>}) {
  const {brandId,locale} = await params;
  const query = await searchParams;
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data:brand} = await supabase.from('brands').select('*').eq('id',brandId).maybeSingle();
  if (!brand) notFound();
  const [{data:voice},{data:membership}] = await Promise.all([
    supabase.from('brand_voice_profiles').select('*').eq('brand_id',brandId).maybeSingle(),
    supabase.from('workspace_memberships').select('role').eq('workspace_id',brand.workspace_id).eq('user_id',user.id).maybeSingle()
  ]);
  if (!membership || !['owner','admin'].includes(membership.role)) notFound();
  const canEdit = true;
  return <BrandKitEditor locale={locale} workspaceId={brand.workspace_id} brand={brand} voice={voice} canEdit={canEdit} saved={query.saved==='1'} error={query.error}/>;
}
