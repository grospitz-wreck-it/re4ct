import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {PublisherPortal} from '@/components/publisher/publisher-portal';
export const dynamic='force-dynamic';
export default async function PublisherPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;
 const supabase=await createClient();
 if(!supabase) redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect('/login?next=/workspace/publisher');
 const admin=createAdminClient();
 const {data:roles,error:roleError}=await admin.from('platform_user_roles').select('role').eq('user_id',user.id).in('role',['publisher','platform_admin']);
 if(roleError||!roles?.length) redirect('/workspace');
 const [{data:sources,error:sourcesError},{data:events,error:eventsError},{data:pages,error:pagesError},{data:mappings,error:mappingsError}]=await Promise.all([
  admin.from('publisher_sources').select('id,website_url,normalized_domain,status,created_at,source_mode,verification_token,verified_at,preflight_checked_at,preflight_result,last_crawl_error').eq('user_id',user.id).order('created_at',{ascending:false}),
  admin.from('publisher_source_consent_events').select('id,source_id,event_type,terms_version,created_at,signed_document_path').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100),
  admin.from('publisher_crawl_pages').select('id,source_id,page_url,title,content_excerpt,fetched_at').eq('user_id',user.id).order('fetched_at',{ascending:false}).limit(30),
  admin.from('publisher_field_mappings').select('id,source_id,source_format,mapping_version,field_map,is_active').eq('user_id',user.id)
 ]);
 return <PublisherPortal locale={locale} sources={sources||[]} events={events||[]} pages={pages||[]} mappings={mappings||[]} loadError={Boolean(sourcesError||eventsError||pagesError||mappingsError)}/>;
}
