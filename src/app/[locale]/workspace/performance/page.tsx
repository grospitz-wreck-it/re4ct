import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {PerformanceOverview} from '@/components/workspace/performance-overview';

export default async function PerformancePage(){
  const supabase=await createClient();
  if(!supabase)redirect('/login?error=supabase_config');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect('/login');
  const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id').eq('user_id',user.id).limit(1).maybeSingle();
  if(!membership)redirect('/workspace');
  const [{data:accounts,error:accountsError},{data:publications,error:publicationsError}]=await Promise.all([
    supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}),
    supabase.from('content_piece_publications').select('id,status,external_post_id,published_at,created_at,social_account:social_accounts!inner(id,account_type,name,username),content_piece:content_pieces!inner(id,title,caption,content_type,workspace_id,deleted_at)').eq('content_piece.workspace_id',membership.workspace_id).eq('status','published').is('content_piece.deleted_at',null).order('published_at',{ascending:false}).limit(100)
  ]);
  const posts=(publications||[]).map((row:any)=>({id:row.id,externalPostId:row.external_post_id,publishedAt:row.published_at||row.created_at,status:row.status,account:row.social_account,piece:row.content_piece}));
  return <PerformanceOverview accounts={accounts||[]} posts={posts} loadError={Boolean(accountsError||publicationsError)}/>;
}
