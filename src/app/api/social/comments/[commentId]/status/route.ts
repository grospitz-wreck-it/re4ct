import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
const ALLOWED_STATUSES=['unread','open','done'] as const;
type InboxStatus=typeof ALLOWED_STATUSES[number];
export async function PATCH(request:NextRequest,context:{params:Promise<{commentId:string}>}){
 const {commentId}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(commentId))return NextResponse.json({error:'invalid_comment_id'},{status:400});
 const body=await request.json().catch(()=>null) as {status?:string}|null;
 if(!body?.status||!ALLOWED_STATUSES.includes(body.status as InboxStatus))return NextResponse.json({error:'invalid_status'},{status:400});
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'supabase_unavailable'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'unauthorized'},{status:401});
 const admin=createAdminClient(),{data:comment,error:commentError}=await admin.from('social_comments').select('id,workspace_id').eq('id',commentId).maybeSingle();
 if(commentError||!comment)return NextResponse.json({error:'comment_not_found'},{status:404});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id').eq('workspace_id',comment.workspace_id).eq('user_id',user.id).maybeSingle();
 if(!membership)return NextResponse.json({error:'forbidden'},{status:403});
 const {data:updated,error:updateError}=await admin.from('social_comments').update({inbox_status:body.status,updated_at:new Date().toISOString()}).eq('id',commentId).eq('workspace_id',membership.workspace_id).select('id,inbox_status').single();
 if(updateError||!updated)return NextResponse.json({error:'status_update_failed'},{status:500});
 return NextResponse.json({ok:true,comment:updated});
}

export async function DELETE(_request:NextRequest,context:{params:Promise<{commentId:string}>}){
 const {commentId}=await context.params;
 if(!/^[0-9a-f-]{36}$/i.test(commentId))return NextResponse.json({error:'invalid_comment_id'},{status:400});
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'supabase_unavailable'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'unauthorized'},{status:401});
 const admin=createAdminClient(),{data:comment,error:commentError}=await admin.from('social_comments').select('id,workspace_id').eq('id',commentId).maybeSingle();
 if(commentError||!comment)return NextResponse.json({error:'comment_not_found'},{status:404});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id').eq('workspace_id',comment.workspace_id).eq('user_id',user.id).maybeSingle();
 if(!membership)return NextResponse.json({error:'forbidden'},{status:403});
 const {error:updateError}=await admin.from('social_comments').update({is_hidden:true,updated_at:new Date().toISOString()}).eq('id',commentId).eq('workspace_id',membership.workspace_id);
 if(updateError)return NextResponse.json({error:'comment_delete_failed'},{status:500});
 return NextResponse.json({ok:true});
}
