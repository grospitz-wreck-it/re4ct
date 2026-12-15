import createMiddleware from 'next-intl/middleware';
import {createServerClient} from '@supabase/ssr';
import {NextRequest, NextResponse} from 'next/server';
import {routing} from './i18n/routing';

const handleI18nRouting = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  let response = handleI18nRouting(request);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({name, value, options}) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  // Refresh/validate the Supabase session before deciding whether a route is protected.
  const {data: {user}} = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const isWorkspaceRoute = /^\\/(?:de\\/|en\\/)?workspace(?:\\/|$)/.test(pathname);
  // Invitation pages must remain public so invitees can create their account
  // before they have a session. The token is validated again on the page/actions.
  const isWorkspaceInviteRoute = /^\\/(?:de\\/|en\\/)?workspace\\/invite\\/[^/]+\\/?$/.test(pathname);

  if (isWorkspaceRoute && !isWorkspaceInviteRoute && !user) {
    const localePrefix = pathname.startsWith('/en/') ? '/en' : '';
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = localePrefix + '/login';
    loginUrl.search = '';
    loginUrl.searchParams.set('next', pathname + request.nextUrl.search);

    const redirectResponse = NextResponse.redirect(loginUrl);
    // Keep refreshed/cleared Supabase cookies when replacing the i18n response with a redirect.
    response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
};
