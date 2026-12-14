import {NextRequest, NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {encryptSocialToken, hashOAuthState} from '@/lib/social/meta';

const GRAPH_VERSION = 'v27.0';
type GraphPage = {id:string;name:string;access_token:string;picture?:{data?:{url?:string}};instagram_business_account?:{id:string;username?:string;profile_picture_url?:string}};

async function graph<T>(url: URL): Promise<T> {
  const response = await fetch(url, {cache:'no-store'});
  const data = await response.json();
  if (!response.ok || data.error) {
    const error = data.error || {};
    console.error('Meta Graph API request failed:', JSON.stringify({
      endpoint: url.pathname.split('/').slice(-1)[0],
      httpStatus: response.status,
      code: error.code ?? null,
      subcode: error.error_subcode ?? null,
      type: error.type ?? null,
      message: error.message ?? 'Unknown Graph API error'
    }));
    throw new Error(`Meta Graph API ${response.status}: ${error.message || 'Anfrage fehlgeschlagen.'}`);
  }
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
  if (!code || !state) {
    console.warn('Meta OAuth callback missing parameters:', JSON.stringify({
      host: request.nextUrl.host,
      hasCode: Boolean(code),
      hasReturnedState: Boolean(state)
    }));
    return fail('oauth_state');
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error('Meta OAuth state store unavailable:', error instanceof Error ? error.message : 'unknown error');
    return fail('config');
  }

  const {data: stateRecord, error: stateConsumeError} = await admin
    .from('social_oauth_states')
    .update({consumed_at: new Date().toISOString()})
    .eq('state_hash', hashOAuthState(state))
    .is('consumed_at', null)
    .gt('expires_at', new Date().toISOString())
    .select('user_id,workspace_id')
    .maybeSingle();

  if (stateConsumeError || !stateRecord) {
    console.warn('Meta OAuth state rejected:', JSON.stringify({
      reason: stateConsumeError ? 'state_store_error' : 'state_missing_expired_or_replayed',
      host: request.nextUrl.host,
      hasCode: true,
      hasReturnedState: true
    }));
    return fail('oauth_state');
  }

  const supabase = await createClient();
  if (!supabase) return fail('config');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', origin));
  if (user.id !== stateRecord.user_id) {
    console.warn('Meta OAuth state user mismatch:', JSON.stringify({host: request.nextUrl.host}));
    return fail('oauth_state');
  }

  const {data: membership, error: membershipError} = await supabase
    .from('workspace_memberships')
    .select('workspace_id,role')
    .eq('workspace_id', stateRecord.workspace_id)
    .eq('user_id', user.id)
    .maybeSingle();
  if (membershipError || !membership || !['owner','admin','editor'].includes(membership.role)) return fail('forbidden');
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
    // Diagnose the permissions and identity Meta actually granted. Never log access tokens.
    const permissionsUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me/permissions`);
    permissionsUrl.searchParams.set('access_token',longToken.access_token);
    const permissionData = await graph<{data:Array<{permission:string;status:string}>}>(permissionsUrl);
    const grantedPermissions = (permissionData.data || [])
      .filter(item => item.status === 'granted')
      .map(item => item.permission);
    const requiredPermissions = ['pages_show_list','pages_read_engagement'];
    const optionalDiagnosticPermissions = ['business_management'];
    const missingPermissions = requiredPermissions.filter(permission => !grantedPermissions.includes(permission));

    const identityUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me`);
    identityUrl.searchParams.set('fields','id');
    identityUrl.searchParams.set('access_token',longToken.access_token);
    const identity = await graph<{id:string}>(identityUrl);

    console.info('Meta OAuth permission diagnostic:', JSON.stringify({
      appIdConfigured: Boolean(appId),
      graphVersion: GRAPH_VERSION,
      metaUserIdPresent: Boolean(identity.id),
      grantedPermissions,
      missingRequiredPermissions: missingPermissions,
      businessManagementGranted: grantedPermissions.includes('business_management'),
      businessManagementRequestedByApp: optionalDiagnosticPermissions.includes('business_management')
    }));

    const pagesUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me/accounts`);
    pagesUrl.searchParams.set('fields','id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}');
    pagesUrl.searchParams.set('access_token',longToken.access_token);
    const pageData = await graph<{data:GraphPage[];paging?:{next?:string}}>(pagesUrl);
    console.info('Meta managed pages diagnostic:', JSON.stringify({
      pageCount: pageData.data?.length ?? 0,
      pageIds: (pageData.data || []).map(page => page.id),
      hasMorePages: Boolean(pageData.paging?.next),
      missingRequiredPermissions: missingPermissions,
      businessManagementGranted: grantedPermissions.includes('business_management')
    }));
    if (!pageData.data?.length) {
      console.warn('Meta returned no managed pages:', JSON.stringify({
        reason: missingPermissions.length ? 'missing_page_permissions' : 'empty_me_accounts',
        grantedPermissions,
        missingRequiredPermissions: missingPermissions,
        metaUserIdPresent: Boolean(identity.id)
      }));
      return fail('no_pages');
    }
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
