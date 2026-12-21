import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {PublisherPortal} from '@/components/publisher/publisher-portal';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';
export const dynamic='force-dynamic';
export default async function PublisherPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;
 const supabase=await createClient();
 if(!supabase) redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect('/login?next=/workspace/publisher');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership) redirect('/workspace');
 const entitlements=await getWorkspaceEntitlements(supabase,membership.workspace_id).catch(()=>null);
 if(!entitlements||!hasWorkspaceFeature(entitlements,'publisher.access')) redirect('/workspace');
 if(!['owner','admin'].includes(membership.role)) redirect('/workspace');
 const admin=createAdminClient();
 const {data:roles,error:roleError}=await admin.from('platform_user_roles').select('role').eq('user_id',user.id).in('role',['publisher','platform_admin']);
 if(roleError||!roles?.length) redirect('/workspace');
 const {data:sources,error:sourcesError}=await admin.from('publisher_sources').select('id,website_url,normalized_domain,status,created_at,source_mode,verification_token,verified_at,preflight_checked_at,preflight_result,last_crawl_error').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false});
 const sourceIds=((sources||[]) as Array<{id:string}>).map((source)=>source.id);
 const [{data:events,error:eventsError},{data:pages,error:pagesError},{data:mappings,error:mappingsError}]=sourceIds.length?await Promise.all([
  admin.from('publisher_source_consent_events').select('id,source_id,event_type,terms_version,created_at,signed_document_path').in('source_id',sourceIds).order('created_at',{ascending:false}).limit(100),
  admin.from('publisher_crawl_pages').select('id,source_id,page_url,title,content_excerpt,fetched_at').in('source_id',sourceIds).order('fetched_at',{ascending:false}).limit(30),
  admin.from('publisher_field_mappings').select('id,source_id,source_format,mapping_version,field_map,is_active').eq('workspace_id',membership.workspace_id)
 ]):[{data:[],error:null},{data:[],error:null},{data:[],error:null}];
 return <PublisherPortal locale={locale} sources={sources||[]} events={events||[]} pages={pages||[]} mappings={mappings||[]} loadError={Boolean(sourcesError||eventsError||pagesError||mappingsError)}/>;
}
