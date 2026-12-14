import {redirect} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';

import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {DashboardWeek} from '@/components/workspace/dashboard-week';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {ArrowUpRight, Plus} from '@phosphor-icons/react/dist/ssr';

export default async function WorkspacePage({searchParams}: {searchParams: Promise<{error?: string;social_status?:string;social_error?:string;open_social?:string}>}) {
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const {data: memberships, error} = await supabase.from('workspace_memberships').select('role, workspace:workspaces(id,name,slug)').eq('user_id', user.id).limit(1);
  if (error || !memberships?.length) {
    const params = await searchParams;
    return <WorkspaceOnboarding error={params.error}/>;
  }
  const membership = memberships[0] as unknown as {role: string; workspace: {id: string; name: string; slug: string}};
  const {data: accounts,error: accountsError} = await supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace.id).order('created_at',{ascending:false});
  const {data: calendarItems} = await supabase.from('content_pieces').select('id,title,scheduled_at,status,targets:content_piece_targets(social_account:social_accounts(account_type))').eq('workspace_id',membership.workspace.id).in('status',['scheduled','publishing','published','failed']).is('deleted_at',null).not('scheduled_at','is',null).gte('scheduled_at',new Date(Date.now()-86400000).toISOString()).lte('scheduled_at',new Date(Date.now()+8*86400000).toISOString()).order('scheduled_at',{ascending:true}).limit(100);
  const params = await searchParams;
  return <div className="min-h-full bg-[#f7f5f0] text-[#171717]">
    <div className="mx-auto max-w-none px-5 pb-8 pt-5 sm:px-7 sm:pt-7">
      <DashboardWeek items={(calendarItems||[]) as any}/>
      <section className="mt-5 rounded-[24px] border border-black/[.07] bg-[#fffefa] p-5 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#fff0f7] text-[#e9167b]"><Plus size={23} weight="bold"/></div>
          <div><p className="text-[9px] font-black tracking-[.18em] text-[#e9167b]">DEIN NÄCHSTER POST</p><h2 className="mt-1 text-xl font-black tracking-[-.04em]">Bereit für neuen Content?</h2><p className="mt-1 text-xs leading-5 text-black/45">Erstelle einen Beitrag und bring deine nächste Idee auf den Kanal.</p></div>
        </div>
        <Link href="/workspace/studio" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ffe500] px-5 text-sm font-black text-black transition hover:bg-[#ffed45] sm:mt-0 sm:w-auto">Neuen Content erstellen <ArrowUpRight size={17}/></Link>
      </section>
      <SocialAccountsDialog accounts={accounts||[]} loadError={Boolean(accountsError)} initialOpen={Boolean(params.open_social||params.social_status||params.social_error)} status={params.social_status} error={params.social_error} canManage={["owner","admin","editor"].includes(membership.role)} hideTrigger/>
    </div>
  </div>;
}
