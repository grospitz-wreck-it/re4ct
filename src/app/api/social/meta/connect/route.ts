import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {createClient} from '@/lib/supabase/server';
import {createOAuthState} from '@/lib/social/meta';

const GRAPH_VERSION = 'v27.0';

export async function GET(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.redirect(new URL('/workspace/social-accounts?error=config', request.url));
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', request.url));
  const {data: memberships} = await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id', user.id).limit(1);
  const membership = memberships?.[0];
  if (!membership || !['owner','admin','editor'].includes(membership.role)) {
    return NextResponse.redirect(new URL('/workspace/social-accounts?error=forbidden', request.url));
  }
  const appId = process.env.META_APP_ID;
  if (!appId) return NextResponse.redirect(new URL('/workspace/social-accounts?error=meta_config', request.url));
  const state = createOAuthState();
  const cookieStore = await cookies();
  cookieStore.set('re4ct_meta_oauth_state', state, {httpOnly: true, secure: new URL(request.url).protocol === 'https:', sameSite: 'lax', path: '/api/social/meta', maxAge: 600});
  const redirectUri = process.env.META_REDIRECT_URI || new URL('/api/social/meta/callback', request.url).toString();
  const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', ['pages_show_list','pages_read_engagement','pages_manage_posts','instagram_basic','instagram_content_publish'].join(','));
  return NextResponse.redirect(url);
}
