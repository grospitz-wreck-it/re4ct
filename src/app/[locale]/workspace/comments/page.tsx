import {redirect} from 'next/navigation';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {CommentsInbox} from '@/components/workspace/comments-inbox';
export const dynamic='force-dynamic';
type AccountRow={id:string;provider:string;account_type:string;name:string;username:string|null;is_enabled:boolean};
type InboxAccount=AccountRow&{commentAccess:'available'|'permission_missing';replyAccess:'available'|'permission_missing';sync:{last_synced_at:string|null;sync_status:'ok'|'missing_scope'|'error';sync_error:string|null}|null};
export default async function CommentsPage({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params,supabase=await createClient();
 if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership)redirect('/workspace');
 const admin=createAdminClient();
 const [{data:accounts,error:accountError},{data:comments,error:commentsError},{data:syncStates}]=await Promise.all([
  admin.from('social_accounts').select('id,provider,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace_id).order('created_at',{ascending:false}),
  admin.from('social_comments').select('id,social_account_id,external_comment_id,external_post_id,external_parent_comment_id,author_name,message,created_at_platform,permalink,post_text,post_permalink,is_from_account,inbox_status').eq('workspace_id',membership.workspace_id).eq('is_hidden',false).order('created_at_platform',{ascending:false}).limit(400),
  admin.from('social_comment_sync_state').select('social_account_id,last_synced_at,sync_status,sync_error').eq('workspace_id',membership.workspace_id)
 ]);
 const accountRows=(accounts||[]) as AccountRow[],ids=accountRows.map(account=>account.id);
 const [{data:tokens},{data:communityTokens}]=await Promise.all([
  ids.length?admin.from('social_account_tokens').select('social_account_id,scopes').in('social_account_id',ids):Promise.resolve({data:[] as Array<{social_account_id:string;scopes:string[]}>}),
  ids.length?admin.from('social_account_community_tokens').select('social_account_id,scopes').in('social_account_id',ids):Promise.resolve({data:[] as Array<{social_account_id:string;scopes:string[]}>})
 ]);
 const tokenMap=new Map((tokens||[]).map(token=>[token.social_account_id,token.scopes||[]]));
 const communityMap=new Map((communityTokens||[]).map(token=>[token.social_account_id,token.scopes||[]]));
 const syncMap=new Map((syncStates||[]).map(state=>[state.social_account_id,state]));
 const hydratedAccounts:InboxAccount[]=accountRows.map(account=>{
  const scopes=account.provider==='linkedin'?communityMap.get(account.id)||[]:tokenMap.get(account.id)||[];
  const hasPermission=account.account_type==='instagram_professional'?scopes.includes('instagram_manage_comments')
   :account.account_type==='facebook_page'?scopes.includes('pages_read_user_content')
   :account.provider==='linkedin'?(scopes.includes('r_organization_social_feed')||scopes.includes('r_member_social_feed')):false;
  const hasReplyPermission=account.account_type==='instagram_professional'?scopes.includes('instagram_manage_comments')
   :account.account_type==='facebook_page'?scopes.includes('pages_manage_engagement')
   :account.provider==='linkedin'?(scopes.includes('w_organization_social_feed')||scopes.includes('w_member_social_feed')):false;
  return {...account,commentAccess:hasPermission?'available':'permission_missing',replyAccess:hasReplyPermission?'available':'permission_missing',sync:syncMap.get(account.id)||null};
 });
 const hydratedComments=(comments||[]).map(comment=>({...comment,account:hydratedAccounts.find(account=>account.id===comment.social_account_id)||null}));
 return <CommentsInbox locale={locale==='en'?'en':'de'} accounts={hydratedAccounts} comments={hydratedComments} loadError={Boolean(accountError||commentsError)} schemaReady={!commentsError}/>;
}
