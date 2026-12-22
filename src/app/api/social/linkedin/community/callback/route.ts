import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {encryptSocialToken,hashOAuthState} from '@/lib/social/meta';

const LINKEDIN_VERSION='202611';
type LinkedInToken={access_token:string;expires_in:number;scope?:string};
type LinkedInProfile={sub:string;name?:string;given_name?:string;family_name?:string;picture?:string};

async function readFollowerCount(token:string){
  const response=await fetch('https://api.linkedin.com/rest/memberFollowersCount?q=me',{
    headers:{Authorization:`Bearer ${token}`,'LinkedIn-Version':LINKEDIN_VERSION,'X-Restli-Protocol-Version':'2.0.0','Content-Type':'application/json'},
    cache:'no-store'
  });
  const data=await response.json() as {elements?:Array<{memberFollowersCount?:number}>;message?:string;serviceErrorCode?:number};
  if(!response.ok)throw new Error(data.message||`LinkedIn API Fehler (${response.status})`);
  const count=data.elements?.[0]?.memberFollowersCount;
  if(typeof count!=='number')throw new Error('LinkedIn lieferte keine Followerzahl.');
  return count;
}

export async function GET(request:NextRequest) {
  const origin=request.nextUrl.origin;
  const fail=(reason:string,detail?:string)=>{const url=new URL('/workspace',origin);url.searchParams.set('social_error',reason);url.searchParams.set('open_social','1');if(detail)url.searchParams.set('social_error_detail',detail.slice(0,320));return NextResponse.redirect(url);};
  const oauthError=request.nextUrl.searchParams.get('error');
  if(oauthError){
    const description=request.nextUrl.searchParams.get('error_description')||'';
    const safeDescription=description.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,500);
    console.error('LinkedIn Community authorization denied:',JSON.stringify({error:oauthError.slice(0,120),error_description:safeDescription||null}));
    return fail('linkedin_community_denied',[oauthError,safeDescription].filter(Boolean).join(': '));
  }
  const code=request.nextUrl.searchParams.get('code');
  const state=request.nextUrl.searchParams.get('state');
  if(!code||!state)return fail('oauth_state');

  const clientId=process.env.LINKEDIN_COMMUNITY_CLIENT_ID;
  const clientSecret=process.env.LINKEDIN_COMMUNITY_CLIENT_SECRET;
  const redirectUri=process.env.LINKEDIN_COMMUNITY_REDIRECT_URI;
  if(!clientId||!clientSecret||!redirectUri)return fail('linkedin_community_config');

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
      const description=(tokenData.error_description||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,500);
      console.error('LinkedIn Community token exchange failed:',JSON.stringify({status:tokenResponse.status,error:tokenData.error||null,error_description:description||null}));
      return fail('linkedin_community_exchange',[tokenData.error,description].filter(Boolean).join(': ')||undefined);
    }
    const profileResponse=await fetch('https://api.linkedin.com/v2/userinfo',{headers:{Authorization:`Bearer ${tokenData.access_token}`},cache:'no-store'});
    const profile=await profileResponse.json() as LinkedInProfile & {error?:string};
    if(!profileResponse.ok||!profile.sub) {
      console.error('LinkedIn Community userinfo failed:',JSON.stringify({status:profileResponse.status}));
      return fail('linkedin_community_profile');
    }

    const displayName=profile.name||[profile.given_name,profile.family_name].filter(Boolean).join(' ')||'LinkedIn-Mitglied';
    const {data:account,error:accountError}=await admin.from('social_accounts').upsert({
      workspace_id:membership.workspace_id,provider:'linkedin',provider_account_id:profile.sub,
      account_type:'linkedin_member',name:displayName,username:null,
      profile_picture_url:profile.picture??null,page_id:null,is_enabled:true,connected_by:user.id
    },{onConflict:'workspace_id,provider,account_type,provider_account_id'}).select('id').single();
    if(accountError||!account)throw accountError||new Error('LinkedIn-Konto konnte nicht gespeichert werden.');
    const scopes=(tokenData.scope||'openid profile r_member_profileAnalytics r_member_postAnalytics').split(/[ ,]+/).filter(Boolean);
    const expiresAt=new Date(Date.now()+tokenData.expires_in*1000).toISOString();
    const {error:tokenError}=await admin.from('social_account_community_tokens').upsert({
      social_account_id:account.id,access_token_ciphertext:encryptSocialToken(tokenData.access_token),
      token_expires_at:expiresAt,scopes,connected_by:user.id
    },{onConflict:'social_account_id'});
    if(tokenError)throw tokenError;

    let syncStatus='ok',syncError:string|null=null,followers:number|null=null;
    try{followers=await readFollowerCount(tokenData.access_token);}
    catch(error){syncStatus='error';syncError=error instanceof Error?error.message:'Unbekannter LinkedIn-Fehler';console.error('Initial LinkedIn follower sync failed:',syncError);}
    const {error:snapshotError}=await admin.from('social_account_metric_snapshots').upsert({
      social_account_id:account.id,snapshot_date:new Date().toISOString().slice(0,10),
      followers_count:followers,metrics:{source:'linkedin-community-api'},sync_status:syncStatus,sync_error:syncError,captured_at:new Date().toISOString()
    },{onConflict:'social_account_id,snapshot_date'});
    if(snapshotError)console.error('Initial LinkedIn follower snapshot storage failed:',snapshotError.message);

    const target=new URL('/workspace',origin);target.searchParams.set('open_social','1');
    target.searchParams.set('social_status','linkedin_community_connected');
    if(syncStatus!=='ok')target.searchParams.set('social_sync','pending');
    return NextResponse.redirect(target);
  } catch(error) {
    console.error('LinkedIn Community OAuth callback failed:',error instanceof Error?error.message:'unknown error');
    return fail('linkedin_community_exchange');
  }
}
