import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {createOAuthState,hashOAuthState} from '@/lib/social/meta';

export async function GET(request:Request) {
  const fail=(reason:string)=>{const url=new URL('/workspace/social-accounts',request.url);url.searchParams.set('social_error',reason);return NextResponse.redirect(url);};
  const supabase=await createClient();
  if(!supabase)return fail('config');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.redirect(new URL('/login',request.url));
  const {data:memberships}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1);
  const membership=memberships?.[0];
  if(!membership||!['owner','admin','editor'].includes(membership.role))return fail('forbidden');
  const clientId=process.env.LINKEDIN_CLIENT_ID;
  const redirectUri=process.env.LINKEDIN_REDIRECT_URI;
  if(!clientId||!redirectUri)return fail('linkedin_config');

  const state=createOAuthState();
  const admin=createAdminClient();
  const now=new Date();
  const {error}=await admin.from('social_oauth_states').insert({
    state_hash:hashOAuthState(state),user_id:user.id,workspace_id:membership.workspace_id,
    expires_at:new Date(now.getTime()+10*60*1000).toISOString()
  });
  if(error){console.error('LinkedIn OAuth state persistence failed:',error.message);return fail('oauth_state_store');}
  const url=new URL('https://www.linkedin.com/oauth/v2/authorization');
  url.searchParams.set('response_type','code');
  url.searchParams.set('client_id',clientId);
  url.searchParams.set('redirect_uri',redirectUri);
  url.searchParams.set('state',state);
  // Keep the core publishing connection independent from optional Community Management API analytics access.
  // Request analytics scopes only after LinkedIn has approved the required product access.
  url.searchParams.set('scope','openid profile w_member_social');
  return NextResponse.redirect(url);
}
