import {NextRequest, NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {encryptSocialToken} from '@/lib/social/meta';

const GRAPH_VERSION = 'v27.0';
type GraphPage = {id:string;name:string;access_token:string;picture?:{data?:{url?:string}};instagram_business_account?:{id:string;username?:string;profile_picture_url?:string}};

async function graph<T>(url: URL): Promise<T> {
  const response = await fetch(url, {cache:'no-store'});
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error?.message || 'Meta Graph API Anfrage fehlgeschlagen.');
  return data as T;
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const fail = (reason:string) => {
    const target = new URL('/workspace',origin);
    target.searchParams.set('social_error',reason);
    return NextResponse.redirect(target);
  };
  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const cookieStore = await cookies();
  const expectedState = cookieStore.get('__Host-re4ct_meta_oauth_state')?.value;
  cookieStore.delete('__Host-re4ct_meta_oauth_state');
  const stateFailure = !code
    ? 'missing_code'
    : !state
      ? 'missing_returned_state'
      : !expectedState
        ? 'missing_state_cookie'
        : state !== expectedState
          ? 'state_mismatch'
          : null;
  if (stateFailure) {
    console.warn('Meta OAuth state validation failed:', JSON.stringify({
      reason: stateFailure,
      host: request.nextUrl.host,
      callbackPath: request.nextUrl.pathname,
      hasCode: Boolean(code),
      hasReturnedState: Boolean(state),
      hasStateCookie: Boolean(expectedState),
      returnedStateLength: state?.length ?? 0,
      cookieStateLength: expectedState?.length ?? 0
    }));
    return fail('oauth_state');
  }
  if (!code || !state || !expectedState) return fail('oauth_state');
  const supabase = await createClient();
  if (!supabase) return fail('config');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', origin));
  const {data: memberships} = await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1);
  const membership = memberships?.[0];
  if (!membership || !['owner','admin','editor'].includes(membership.role)) return fail('forbidden');
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  if (!appId || !appSecret) return fail('meta_config');
  const redirectUri = process.env.META_REDIRECT_URI || new URL('/api/social/meta/callback', origin).toString();
  try {
    const exchange = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`);
    exchange.searchParams.set('client_id',appId);
    exchange.searchParams.set('client_secret',appSecret);
    exchange.searchParams.set('redirect_uri',redirectUri);
    exchange.searchParams.set('code',code);
    const shortToken = await graph<{access_token:string}>(exchange);
    const longExchange = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`);
    longExchange.searchParams.set('grant_type','fb_exchange_token');
    longExchange.searchParams.set('client_id',appId);
    longExchange.searchParams.set('client_secret',appSecret);
    longExchange.searchParams.set('fb_exchange_token',shortToken.access_token);
    const longToken = await graph<{access_token:string;expires_in?:number}>(longExchange);
    const pagesUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me/accounts`);
    pagesUrl.searchParams.set('fields','id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}');
    pagesUrl.searchParams.set('access_token',longToken.access_token);
    const pageData = await graph<{data:GraphPage[]}>(pagesUrl);
    if (!pageData.data?.length) return fail('no_pages');
    const admin = createAdminClient();
    const expiresAt = longToken.expires_in ? new Date(Date.now()+longToken.expires_in*1000).toISOString() : null;
    const scopes = ['pages_show_list','pages_read_engagement','pages_manage_posts','instagram_basic','instagram_content_publish'];
    for (const page of pageData.data) {
      const pageRow = {workspace_id:membership.workspace_id,provider:'meta',provider_account_id:page.id,account_type:'facebook_page',name:page.name,username:null,profile_picture_url:page.picture?.data?.url ?? null,page_id:page.id,is_enabled:true,connected_by:user.id};
      const {data: savedPage,error: pageError} = await admin.from('social_accounts').upsert(pageRow,{onConflict:'workspace_id,provider,account_type,provider_account_id'}).select('id').single();
      if (pageError || !savedPage) throw pageError || new Error('Facebook-Seite konnte nicht gespeichert werden.');
      const {error:tokenError} = await admin.from('social_account_tokens').upsert({social_account_id:savedPage.id,access_token_ciphertext:encryptSocialToken(page.access_token),token_expires_at:expiresAt,scopes},{onConflict:'social_account_id'});
      if (tokenError) throw tokenError;
      const ig = page.instagram_business_account;
      if (ig?.id) {
        const {data:savedIg,error:igError} = await admin.from('social_accounts').upsert({workspace_id:membership.workspace_id,provider:'meta',provider_account_id:ig.id,account_type:'instagram_professional',name:ig.username ? '@'+ig.username : 'Instagram Professional',username:ig.username ?? null,profile_picture_url:ig.profile_picture_url ?? null,page_id:page.id,is_enabled:true,connected_by:user.id},{onConflict:'workspace_id,provider,account_type,provider_account_id'}).select('id').single();
        if (igError || !savedIg) throw igError || new Error('Instagram-Konto konnte nicht gespeichert werden.');
        const {error:igTokenError} = await admin.from('social_account_tokens').upsert({social_account_id:savedIg.id,access_token_ciphertext:encryptSocialToken(page.access_token),token_expires_at:expiresAt,scopes},{onConflict:'social_account_id'});
        if (igTokenError) throw igTokenError;
      }
    }
    const target = new URL('/workspace',origin);
    target.searchParams.set('social_status','connected');
    return NextResponse.redirect(target);
  } catch (error) {
    console.error('Meta OAuth callback failed:', error instanceof Error ? error.message : 'unknown error');
    return fail('meta_exchange');
  }
}
