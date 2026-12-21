import {redirect} from 'next/navigation';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {PerformanceOverview} from '@/components/workspace/performance-overview';
export const dynamic='force-dynamic';
export default async function PerformancePage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);if(!membership)redirect('/workspace');
 const admin=createAdminClient();
 const {data:accounts,error:accountError}=await admin.from('social_accounts').select('id,provider,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false});
 const ids=(accounts||[]).map(a=>a.id);
 const currentTime=new Date().getTime();
 const snapshotCutoff=new Date(currentTime-370*86400000).toISOString().slice(0,10);
 const [snapshotResult,publicationResult,communityTokenResult]=await Promise.all([
  ids.length?admin.from('social_account_metric_snapshots').select('social_account_id,snapshot_date,followers_count,sync_status,sync_error').in('social_account_id',ids).gte('snapshot_date',snapshotCutoff).order('snapshot_date',{ascending:true}):Promise.resolve({data:[],error:null}),
  supabase.from('content_piece_publications').select('id,status,external_post_id,published_at,created_at,social_account:social_accounts!inner(id,account_type,name,username),content_piece:content_pieces!inner(id,title,caption,content_type,workspace_id,deleted_at)').eq('content_piece.workspace_id',membership.workspace_id).eq('status','published').is('content_piece.deleted_at',null).order('published_at',{ascending:false}).limit(100),
  ids.length?admin.from('social_account_community_tokens').select('social_account_id,token_expires_at').in('social_account_id',ids):Promise.resolve({data:[],error:null})
 ]);
 type PublicationRow={id:string;published_at:string|null;created_at:string;social_account:{id:string;account_type:string;name:string;username:string|null};content_piece:{id:string;title:string|null;caption:string|null;content_type:string}};
 const publicationRows=(publicationResult.data||[]) as unknown as PublicationRow[];
 const posts=publicationRows.map(r=>({id:r.id,publishedAt:r.published_at||r.created_at,account:r.social_account,piece:r.content_piece}));
 const hydrated=(accounts||[]).map(a=>({...a,snapshots:(snapshotResult.data||[]).filter(s=>s.social_account_id===a.id)}));
 const linkedinIds=(accounts||[]).filter(a=>a.provider==='linkedin').map(a=>a.id);
 const communityTokens=(communityTokenResult.data||[]) as Array<{social_account_id:string;token_expires_at:string|null}>;
 const linkedinCommunityConnected=linkedinIds.length>0&&linkedinIds.every(id=>communityTokens.some(t=>t.social_account_id===id&&(!t.token_expires_at||new Date(t.token_expires_at).getTime()>currentTime)));
 return <PerformanceOverview now={currentTime} locale={locale} accounts={hydrated} posts={posts} linkedinCommunityConnected={linkedinCommunityConnected} loadError={Boolean(accountError||snapshotResult.error||publicationResult.error||communityTokenResult.error)}/>;
}
