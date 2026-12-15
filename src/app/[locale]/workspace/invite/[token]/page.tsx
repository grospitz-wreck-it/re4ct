import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {acceptInvitation} from '@/app/[locale]/workspace/team/actions';

export default async function AcceptWorkspaceInvite({
  params,
  searchParams
}: {
  params: Promise<{token:string;locale:string}>;
  searchParams: Promise<{error?:string}>;
}) {
  const {token,locale}=await params;
  const query=await searchParams;
  const isEnglish=locale==='en';
  const localePrefix=isEnglish?'/en':'';
  const invitePath=localePrefix+'/workspace/invite/'+token;
  const supabase=await createClient();
  const {data:{user}}=supabase?await supabase.auth.getUser():{data:{user:null}};
  if(!user) redirect(localePrefix+'/login?next='+encodeURIComponent(invitePath));

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-5 py-12">
      <section className="w-full rounded-[28px] border border-black/[.07] bg-[#fffefa] p-7 shadow-xl sm:p-9">
        <p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">re4ct WORKSPACE</p>
        <h1 className="mt-3 text-2xl font-black tracking-[-.04em]">{isEnglish?'Workspace invitation':'Workspace-Einladung'}</h1>
        <p className="mt-3 text-sm leading-6 text-black/55">
          {isEnglish?'You are signed in as':'Du bist mit'} <strong className="text-black">{user.email}</strong>
          {isEnglish?'. Confirm that you want to join this shared workspace.': ' angemeldet. Bestätige, dass du diesem gemeinsamen Workspace beitreten möchtest.'}
        </p>
        {query.error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {isEnglish?'This invitation link is invalid, expired or has already been used. Please ask for a new invitation.':'Der Einladungslink ist ungültig, abgelaufen oder wurde bereits verwendet. Bitte lass dir einen neuen Link erstellen.'}
        </p>}
        <form action={acceptInvitation.bind(null,token,locale)} className="mt-6">
          <button className="h-12 w-full rounded-full bg-[#171717] px-5 text-sm font-bold text-white hover:bg-black/80">
            {isEnglish?'Accept invitation':'Einladung annehmen'}
          </button>
        </form>
      </section>
    </main>
  );
}
