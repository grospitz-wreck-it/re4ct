import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';

export async function GET(request: Request) {
  const {searchParams, origin} = new URL(request.url);
  const next = searchParams.get('next');
  const destination = next && /^\/(?:en\/)?workspace(?:[/?#]|$)/.test(next)
    ? next
    : '/workspace';
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const {error} = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(destination, origin));
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth_callback', origin));
}
