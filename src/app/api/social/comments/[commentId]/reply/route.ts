import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {decryptSocialToken} from '@/lib/social/meta';
export const runtime='nodejs';
const GRAPH_VERSION='v27.0';
export async function POST(request:NextRequest,context:{params:Promise<{commentId:string}>}){
 const {commentId}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(commentId))return NextResponse.json({error:'invalid_comment_id'},{status:400});
 const body=await request.json().catch(()=>null) as {message?:string}|null,message=body?.message?.trim();
 if(!message||message.length>2000)return NextResponse.json({error:'invalid_message'},{status:400});
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'supabase_unavailable'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'unauthorized'},{status:401});
 const admin=createAdminClient();
 const {data:comment,error:commentError}=await admin.from('social_comments').select('id,workspace_id,social_account_id,external_comment_id,external_post_id,post_text,post_permalink').eq('id',commentId).maybeSingle();
 if(commentError||!comment)return NextResponse.json({error:'comment_not_found'},{status:404});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id').eq('workspace_id',comment.workspace_id).eq('user_id',user.id).maybeSingle();
 if(!membership)return NextResponse.json({error:'forbidden'},{status:403});
 const {data:account}=await admin.from('social_accounts').select('id,provider,provider_account_id,account_type,name,username,is_enabled').eq('id',comment.social_account_id).eq('workspace_id',membership.workspace_id).maybeSingle();
 if(!account||account.provider!=='meta'||!account.is_enabled)return NextResponse.json({error:'provider_reply_not_available'},{status:409});
 const {data:tokenRow}=await admin.from('social_account_tokens').select('access_token_ciphertext,token_expires_at,scopes').eq('social_account_id',account.id).maybeSingle();
 if(!tokenRow||(tokenRow.token_expires_at&&new Date(tokenRow.token_expires_at).getTime()<=Date.now()))return NextResponse.json({error:'reconnect_required'},{status:409});
 const scopes=tokenRow.scopes||[],required=account.account_type==='instagram_professional'?['instagram_manage_comments']:['pages_read_user_content','pages_manage_engagement'];
 const missing=required.filter(scope=>!scopes.includes(scope));if(missing.length)return NextResponse.json({error:'missing_scope',missingScopes:missing},{status:409});
 try{
  const token=decryptSocialToken(tokenRow.access_token_ciphertext),edge=account.account_type==='instagram_professional'?`${comment.external_comment_id}/replies`:`${comment.external_comment_id}/comments`;
  const url=new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${edge}`);
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({message,access_token:token}),cache:'no-store'});
  const result=await response.json().catch(()=>null) as {id?:string;error?:{message?:string}}|null;
  if(!response.ok||result?.error||!result?.id)return NextResponse.json({error:'provider_reply_failed',message:result?.error?.message||'Meta konnte die Antwort nicht veröffentlichen.'},{status:502});
  const now=new Date().toISOString(),reply={workspace_id:comment.workspace_id,social_account_id:account.id,external_comment_id:result.id,external_post_id:comment.external_post_id,external_parent_comment_id:comment.external_comment_id,author_platform_id:account.provider_account_id,author_name:account.username||account.name,message,created_at_platform:now,permalink:null,post_text:comment.post_text,post_permalink:comment.post_permalink,is_from_account:true,inbox_status:'open',last_synced_at:now,updated_at:now};
  const {data:savedReply,error:saveError}=await admin.from('social_comments').upsert(reply,{onConflict:'social_account_id,external_comment_id'}).select('id,external_comment_id,external_parent_comment_id,author_name,message,created_at_platform,is_from_account,inbox_status').single();
  if(saveError||!savedReply)return NextResponse.json({ok:true,stored:false,message:'Antwort wurde veröffentlicht, konnte aber nicht lokal gespeichert werden.'});
  await admin.from('social_comments').update({inbox_status:'open',updated_at:now}).eq('id',comment.id);
  return NextResponse.json({ok:true,stored:true,comment:savedReply});
 }catch(error){console.error('Social comment reply failed:',error instanceof Error?error.message:'unknown error');return NextResponse.json({error:'provider_reply_failed'},{status:502});}
}
