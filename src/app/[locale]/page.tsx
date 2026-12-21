import {redirect} from "next/navigation";

import {LandingPage} from '@/components/marketing/landing-page';
import {LandingAuthProvider} from '@/components/marketing/landing-auth-provider';
import {createClient} from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  if (supabase) {
    const {data: {user}} = await supabase.auth.getUser();
    if (user) redirect('/workspace');
  }
  return <LandingAuthProvider><LandingPage /></LandingAuthProvider>;
}
