import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {encryptSocialToken,hashOAuthState} from '@/lib/social/meta';

type LinkedInToken={access_token:string;expires_in:number;scope?:string};
type LinkedInProfile={sub:string;name?:string;given_name?:string;family_name?:string;picture?:string};

export async function GET(request:NextRequest) {
  const origin=request.nextUrl.origin;
  const fail=(reason:string)=>{const url=new URL('/workspace/social-accounts',origin);url.searchParams.set('social_error',reason);return NextResponse.redirect(url);};
  const returnedError=request.nextUrl.searchParams.get('error');
  if(returnedError)return fail('linkedin_denied');
  const code=request.nextUrl.searchParams.get('code');
  const state=request.nextUrl.searchParams.get('state');
  if(!code||!state)return fail('oauth_state');

  const clientId=process.env.LINKEDIN_CLIENT_ID;
  const clientSecret=process.env.LINKEDIN_CLIENT_SECRET;
  const redirectUri=process.env.LINKEDIN_REDIRECT_URI;
  if(!clientId||!clientSecret||!redirectUri)return fail('linkedin_config');

  let admin;
  try{admin=createAdminClient();}catch{return fail('config');}
  const {data:stateRecord,error:stateError}=await admin.from('social_oauth_states')
    .update({consumed_at:new Date().toISOString()})
    .eq('state_hash',hashOAuthState(state)).is('consumed_at',null)
    .gt('expires_at',new Date().toISOString()).select('user_id,workspace_id').maybeSingle();
  if(stateError||!stateRecord)return fail('oauth_state');

  const supabase=await createClient();
  if(!supabase)return fail('config');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.redirect(new URL('/login',origin));
  if(user.id!==stateRecord.user_id)return fail('oauth_state');
  const {data:membership,error:membershipError}=await supabase.from('workspace_memberships')
    .select('workspace_id,role').eq('workspace_id',stateRecord.workspace_id).eq('user_id',user.id).maybeSingle();
  if(membershipError||!membership||!['owner','admin','editor'].includes(membership.role))return fail('forbidden');

  try {
    const body=new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:redirectUri,client_id:clientId,client_secret:clientSecret});
    const tokenResponse=await fetch('https://www.linkedin.com/oauth/v2/accessToken',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body,cache:'no-store'});
    const tokenData=await tokenResponse.json() as LinkedInToken & {error?:string;error_description?:string};
    if(!tokenResponse.ok||!tokenData.access_token||!tokenData.expires_in) {
      console.error('LinkedIn token exchange failed:',JSON.stringify({status:tokenResponse.status,error:tokenData.error||null}));
      return fail('linkedin_exchange');
    }
    const profileResponse=await fetch('https://api.linkedin.com/v2/userinfo',{headers:{Authorization:`Bearer ${tokenData.access_token}`},cache:'no-store'});
    const profile=await profileResponse.json() as LinkedInProfile & {error?:string};
    if(!profileResponse.ok||!profile.sub) {
      console.error('LinkedIn userinfo failed:',JSON.stringify({status:profileResponse.status}));
      return fail('linkedin_profile');
    }

    const displayName=profile.name||[profile.given_name,profile.family_name].filter(Boolean).join(' ')||'LinkedIn-Mitglied';
    const {data:account,error:accountError}=await admin.from('social_accounts').upsert({
      workspace_id:membership.workspace_id,provider:'linkedin',provider_account_id:profile.sub,
      account_type:'linkedin_member',name:displayName,username:null,
      profile_picture_url:profile.picture??null,page_id:null,is_enabled:true,connected_by:user.id
    },{onConflict:'workspace_id,provider,account_type,provider_account_id'}).select('id').single();
    if(accountError||!account)throw accountError||new Error('LinkedIn-Konto konnte nicht gespeichert werden.');
    const expiresAt=new Date(Date.now()+tokenData.expires_in*1000).toISOString();
    const grantedScopes=(tokenData.scope||'openid profile w_member_social').split(/[ ,]+/).filter(Boolean);
    const {error:tokenError}=await admin.from('social_account_tokens').upsert({
      social_account_id:account.id,access_token_ciphertext:encryptSocialToken(tokenData.access_token),
      token_expires_at:expiresAt,scopes:grantedScopes
    },{onConflict:'social_account_id'});
    if(tokenError)throw tokenError;

    const target=new URL('/workspace/social-accounts',origin);
    target.searchParams.set('social_status','linkedin_connected');
    return NextResponse.redirect(target);
  } catch(error) {
    console.error('LinkedIn OAuth callback failed:',error instanceof Error?error.message:'unknown error');
    return fail('linkedin_exchange');
  }
}
