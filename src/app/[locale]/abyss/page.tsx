import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {AbyssAdmin} from '@/components/admin/abyss-admin';

export const dynamic='force-dynamic';

export default async function AbyssPage({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params;
  const supabase=await createClient();
  if(!supabase) redirect('/login');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect('/login?next=/abyss');
  const admin=createAdminClient();
  const {data:adminRole,error:roleError}=await admin.from('platform_user_roles')
    .select('id').eq('user_id',user.id).eq('role','platform_admin').maybeSingle();
  if(roleError||!adminRole) redirect('/workspace');

  const [{data:{users},error:usersError},{data:roles,error:rolesError},{data:memberships,error:membersError},{data:sources,error:sourcesError},{data:consents,error:consentsError},{data:plans,error:plansError},{data:entitlements,error:entitlementsError}] = await Promise.all([
    admin.auth.admin.listUsers({page:1,perPage:1000}),
    admin.from('platform_user_roles').select('user_id,role,created_at'),
    admin.from('workspace_memberships').select('user_id,role,workspace:workspaces(name,slug)'),
    admin.from('publisher_sources').select('id,user_id,source_mode,website_url,normalized_domain,status,created_at,last_crawled_at').order('created_at',{ascending:false}).limit(100),
    admin.from('publisher_source_consent_events').select('id,user_id,source_id,event_type,terms_version,created_at,signed_document_path,normalized_domain').order('created_at',{ascending:false}).limit(100),
    admin.from('plan_catalog').select('id,name,description,is_active,sort_order').order('sort_order'),
    admin.from('plan_entitlements').select('plan_id,feature_key,enabled,limit_value').order('plan_id').order('feature_key')
  ]);
  if(usersError||rolesError||membersError||sourcesError||consentsError) {
    console.error('[abyss] dashboard query failed',{users:usersError?.message,roles:rolesError?.message,members:membersError?.message,sources:sourcesError?.message,consents:consentsError?.message});
  }
  const roleMap=new Map<string,string[]>();
  for(const item of roles||[]) roleMap.set(item.user_id,[...(roleMap.get(item.user_id)||[]),item.role]);
  const membershipMap=new Map<string,{workspace:string;role:string}[]>();
  for(const item of memberships||[]) {
    const workspace=item.workspace as unknown as {name:string;slug:string}|null;
    membershipMap.set(item.user_id,[...(membershipMap.get(item.user_id)||[]),{workspace:workspace?.name||'Workspace',role:item.role}]);
  }
  const rows=(users||[]).map(item=>({
    id:item.id,email:item.email||'',name:String(item.user_metadata?.full_name||item.user_metadata?.name||''),
    createdAt:item.created_at,lastSignInAt:item.last_sign_in_at||null,
    roles:roleMap.get(item.id)||[],workspaces:membershipMap.get(item.id)||[]
  })).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
  const sourceRows=(sources||[]).map(item=>({...item,email:rows.find(userRow=>userRow.id===item.user_id)?.email||''}));
  const consentRows=await Promise.all((consents||[]).map(async item=>{
    let signedDocumentUrl:string|null=null;
    if(item.signed_document_path){const {data}=await admin.storage.from('publisher-consents').createSignedUrl(item.signed_document_path,600);signedDocumentUrl=data?.signedUrl||null;}
    return {...item,email:rows.find(userRow=>userRow.id===item.user_id)?.email||'',signedDocumentUrl};
  }));
  return <AbyssAdmin now={new Date().getTime()} locale={locale} language={locale==='en'?'en':'de'} users={rows} sources={sourceRows} consents={consentRows} plans={plans||[]} entitlements={entitlements||[]} currentUserId={user.id} loadError={Boolean(usersError||rolesError||membersError||sourcesError||consentsError||plansError||entitlementsError)}/>;
}
