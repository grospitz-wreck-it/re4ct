import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {createOAuthState, hashOAuthState} from '@/lib/social/meta';
import {createAdminClient} from '@/lib/supabase/admin';
import {getMetaRedirectUri} from '@/lib/social/meta-redirect';

const GRAPH_VERSION = 'v27.0';

export async function GET(request: Request) {
  const returnTo = new URL('/workspace/social-accounts', request.url);
  const fail = (reason:string) => {
    const target = new URL(returnTo);
    target.searchParams.set('social_error',reason);
    return NextResponse.redirect(target);
  };
  const supabase = await createClient();
  if (!supabase) return fail('config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', request.url));
  const {data: memberships} = await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id', user.id).limit(1);
  const membership = memberships?.[0];
  if (!membership || !['owner','admin','editor'].includes(membership.role)) return fail('forbidden');

  const appId = process.env.META_APP_ID;
  if (!appId) return fail('meta_config');
  let redirectUri: string;
  try {
    redirectUri = getMetaRedirectUri();
  } catch (error) {
    console.error('Meta OAuth redirect URI is not configured:', error instanceof Error ? error.message : 'unknown error');
    return fail('meta_config');
  }

  const state = createOAuthState();
  const admin = createAdminClient();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
  await admin.from('social_oauth_states').delete().lt('expires_at', now.toISOString());
  const {error: stateInsertError} = await admin.from('social_oauth_states').insert({
    state_hash: hashOAuthState(state),
    user_id: user.id,
    workspace_id: membership.workspace_id,
    expires_at: expiresAt
  });
  if (stateInsertError) {
    console.error('Meta OAuth state persistence failed:', stateInsertError.message);
    return fail('oauth_state_store');
  }

  const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', ['pages_show_list','pages_read_engagement','pages_manage_posts','pages_manage_metadata','read_insights','instagram_basic','instagram_content_publish','instagram_manage_insights','instagram_manage_comments','pages_read_user_content','pages_manage_engagement'].join(','));
  return NextResponse.redirect(url);
}
