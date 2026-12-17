import {redirect} from 'next/navigation';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {DashboardWeek} from '@/components/workspace/dashboard-week';
import {ArrowRight,Check,Pause,FacebookLogo,InstagramLogo,LinkedinLogo,TiktokLogo,YoutubeLogo,PinterestLogo,Sparkle} from '@phosphor-icons/react/dist/ssr';

type Platform={key:string;label:string;Icon:React.ElementType;accountType:string|null};
const platforms:Platform[]=[
 {key:'facebook',label:'Facebook',Icon:FacebookLogo,accountType:'facebook_page'},
 {key:'instagram',label:'Instagram',Icon:InstagramLogo,accountType:'instagram_professional'},
 {key:'linkedin',label:'LinkedIn',Icon:LinkedinLogo,accountType:'linkedin_member'},
 {key:'tiktok',label:'TikTok',Icon:TiktokLogo,accountType:null},
 {key:'youtube',label:'YouTube',Icon:YoutubeLogo,accountType:null},
 {key:'pinterest',label:'Pinterest',Icon:PinterestLogo,accountType:null}
];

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
  const accountRows=accounts||[];
  const linkedinAccountIds=accountRows.filter(account=>account.account_type==='linkedin_member').map(account=>account.id);
  const admin=createAdminClient();
  const {data:publisherAccess}=await admin.from('platform_user_roles').select('role').eq('user_id',user.id).in('role',['publisher','platform_admin']).limit(1).maybeSingle();
  const {data:communityTokens,error:communityTokenError}=linkedinAccountIds.length
    ?await admin.from('social_account_community_tokens').select('social_account_id,token_expires_at').in('social_account_id',linkedinAccountIds)
    :{data:[],error:null};
  const linkedinCommunityConnected=linkedinAccountIds.length>0&&linkedinAccountIds.every(id=>(communityTokens||[]).some(token=>token.social_account_id===id&&(!token.token_expires_at||new Date(token.token_expires_at).getTime()>Date.now())));
  const linkedTypes=new Set(accountRows.map(account=>account.account_type));
  const enabledTypes=new Set(accountRows.filter(account=>account.is_enabled).map(account=>account.account_type));
  const {data: calendarItems} = await supabase.from('content_pieces').select('id,title,scheduled_at,status,targets:content_piece_targets(social_account:social_accounts(account_type))').eq('workspace_id',membership.workspace.id).in('status',['scheduled','publishing','published','failed']).is('deleted_at',null).not('scheduled_at','is',null).gte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()-4,1).toISOString()).lte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()+5,0,23,59,59).toISOString()).order('scheduled_at',{ascending:true}).limit(100);
  const params = await searchParams;
  return <div className="relative isolate min-h-screen overflow-hidden bg-transparent text-[#171717]">
    <div className="relative mx-auto max-w-none px-5 pb-8 pt-5 sm:px-7 sm:pt-7">
      {publisherAccess&&<Link href="/workspace/publisher" className="comic-card mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#171717] bg-[#cffafe] p-4 shadow-[4px_4px_0_#171717]"><span><span className="block text-sm font-black">Publisher Hub</span><span className="mt-1 block text-xs text-black/55">Websites freigeben und Zustimmungen verwalten</span></span><ArrowRight size={22} weight="bold"/></Link>}
      <DashboardWeek items={(calendarItems||[]) as any}/>
      <section aria-label="Beitrag erstellen und Plattformen" className="comic-card relative isolate mt-4 overflow-hidden rounded-[30px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:rounded-[34px] sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 -z-10 h-48 w-48 rounded-full bg-[#ffe500]/90 blur-[1px]"/>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-12 -z-10 h-32 w-[55%] -rotate-6 rounded-[50%] bg-gradient-to-r from-[#f00078] to-[#ff1687]"/>
        <div className="flex items-center gap-3 sm:gap-5">
          <Image src="/brand/react-logo.webp" alt="re4ct" width={180} height={58} priority className="h-[38px] w-auto max-w-[104px] shrink-0 object-contain sm:h-[46px] sm:max-w-[126px]"/>
          <span aria-hidden="true" className="h-9 w-px shrink-0 bg-[#30313b]/35 sm:h-11"/>
          <Link href="/workspace/studio" className="group inline-flex min-h-[54px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff1687] to-[#e60070] px-3 py-3 text-[14px] font-black tracking-[-.025em] text-white shadow-[0_5px_0_rgba(117,0,55,.16)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e9167b] sm:min-h-[64px] sm:gap-3 sm:px-5 sm:text-lg">
            <Sparkle size={20} weight="fill" className="shrink-0 text-[#ffe500] sm:size-[23px]"/>
            <span className="truncate">Beitrag erstellen</span>
            <ArrowRight size={20} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1 sm:size-[23px]"/>
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:mt-5 sm:gap-3">
          {platforms.map(({key,label,Icon,accountType})=>{
            const linked=Boolean(accountType&&linkedTypes.has(accountType));
            const active=Boolean(accountType&&enabledTypes.has(accountType));
            const paused=linked&&!active;
            const stateLabel=active?'verbunden':paused?'verbunden, pausiert':'nicht verbunden oder noch nicht verfügbar';
            return <div
              key={key}
              aria-label={label+' '+stateLabel}
              title={label+' · '+stateLabel}
              className={
                'relative grid aspect-square min-w-0 place-items-center rounded-[17px] border transition sm:rounded-[20px] '+
                (active
                  ?'border-[#f3d900] bg-[#ffe500] text-[#171717] shadow-[0_3px_0_rgba(0,0,0,.08)]'
                  :paused
                    ?'border-[#f00078]/30 bg-[#fff0f7] text-[#e9167b]'
                    :'border-[#e7e8ec] bg-[#f0f1f4] text-[#a2a4ac]')
              }
            >
              <Icon size={25} weight="fill" className="sm:size-[31px]"/>
              {active&&<span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border-2 border-[#fffefa] bg-[#ed1685] text-white shadow-sm sm:size-7"><Check size={14} weight="bold"/></span>}
              {paused&&<span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border-2 border-[#fffefa] bg-[#f00078] text-white shadow-sm sm:size-7"><Pause size={12} weight="fill"/></span>}
              <span className="sr-only">{label}</span>
            </div>;
          })}
        </div>
        {accountsError&&<p className="mt-2 text-xs text-red-600">Verbindungsstatus konnte gerade nicht geladen werden.</p>}
      </section>
      <SocialAccountsDialog accounts={accountRows} linkedinCommunityConnected={linkedinCommunityConnected} loadError={Boolean(accountsError||communityTokenError)} initialOpen={Boolean(params.open_social||params.social_status||params.social_error)} status={params.social_status} error={params.social_error} canManage={["owner","admin","editor"].includes(membership.role)} hideTrigger/>
    </div>
  </div>;
}
