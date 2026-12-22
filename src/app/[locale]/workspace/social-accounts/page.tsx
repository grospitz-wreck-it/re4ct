import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
export default async function SocialAccountsPage({searchParams,params}:{searchParams:Promise<{social_status?:string;social_error?:string;social_error_detail?:string}>;params:Promise<{locale:string}>}){
 const [{locale},query]=await Promise.all([params,searchParams]);
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);if(!membership)redirect('/workspace');
 const {data:accounts,error:accountsError}=await supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false});
 const rows=accounts||[],ids=rows.filter(a=>a.account_type==='linkedin_member').map(a=>a.id),admin=createAdminClient();
 const {data:tokens,error:tokenError}=ids.length?await admin.from('social_account_community_tokens').select('social_account_id,token_expires_at').in('social_account_id',ids):{data:[],error:null};
 const linked=Boolean(tokens?.some(token=>!token.token_expires_at||new Date(token.token_expires_at)>new Date()));
 return <SocialAccountsDialog locale={locale} accounts={rows} linkedinCommunityConnected={linked} status={query.social_status} error={query.social_error} errorDetail={query.social_error_detail} canManage={['owner','admin','editor'].includes(membership.role)} loadError={Boolean(accountsError||tokenError)}/>;
}