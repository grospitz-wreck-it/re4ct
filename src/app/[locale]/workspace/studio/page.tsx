import {redirect, notFound} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ContentStudio} from '@/components/workspace/content-studio';

export default async function ContentStudioPage({searchParams}:{searchParams:Promise<{id?:string;saved?:string;error?:string}>}) {
  const params=await searchParams;
  const supabase=await createClient();
  if(!supabase) redirect('/login?error=supabase_config');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect('/login');
  const {data:membership}=await supabase.from('workspace_memberships')
    .select('workspace_id,role,workspace:workspaces(name)')
    .eq('user_id',user.id).limit(1).maybeSingle();
  if(!membership) redirect('/workspace');
  const workspaceId=membership.workspace_id;
  const canEdit=['owner','admin','editor'].includes(membership.role);
  const [{data:brands},{data:accounts},{data:recent}]=await Promise.all([
    supabase.from('brands').select('id,name,primary_color,secondary_color,accent_color,background_color,logo_url')
      .eq('workspace_id',workspaceId).order('created_at',{ascending:false}),
    supabase.from('social_accounts').select('id,account_type,name,username,is_enabled')
      .eq('workspace_id',workspaceId).eq('is_enabled',true).order('created_at',{ascending:false}),
    supabase.from('content_pieces').select('id,title,status,updated_at,caption')
      .eq('workspace_id',workspaceId).order('updated_at',{ascending:false}).limit(8)
  ]);
  let initialPiece=null;
  let initialTargetIds:string[]=[];
  if(params.id) {
    const {data:piece}=await supabase.from('content_pieces').select('*')
      .eq('id',params.id).eq('workspace_id',workspaceId).maybeSingle();
    if(!piece) notFound();
    initialPiece=piece;
    const {data:targets}=await supabase.from('content_piece_targets').select('social_account_id')
      .eq('content_piece_id',piece.id);
    initialTargetIds=(targets||[]).map((target)=>target.social_account_id);
  }
  return <ContentStudio key={params.id||"new"} workspaceName={(membership.workspace as unknown as {name:string}|null)?.name||'Workspace'}
    brands={brands||[]} accounts={accounts||[]} recent={recent||[]} initialPiece={initialPiece}
    initialTargetIds={initialTargetIds} workspaceId={workspaceId} userId={user.id} canEdit={canEdit} saved={params.saved==='1'} error={params.error}/>;
}