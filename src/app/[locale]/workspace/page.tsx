import {redirect} from 'next/navigation';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {DashboardWeek} from '@/components/workspace/dashboard-week';
import {ArrowRight,Check,FacebookLogo,InstagramLogo,LinkedinLogo,TiktokLogo,YoutubeLogo,PinterestLogo,Sparkle} from '@phosphor-icons/react/dist/ssr';

type Platform={key:string;label:string;Icon:React.ElementType;accountType:string|null};
const platforms:Platform[]=[
 {key:'facebook',label:'Facebook',Icon:FacebookLogo,accountType:'facebook_page'},
 {key:'instagram',label:'Instagram',Icon:InstagramLogo,accountType:'instagram_professional'},
 {key:'linkedin',label:'LinkedIn',Icon:LinkedinLogo,accountType:null},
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
  const connectedTypes=new Set((accounts||[]).filter(account=>account.is_enabled).map(account=>account.account_type));
  const {data: calendarItems} = await supabase.from('content_pieces').select('id,title,scheduled_at,status,targets:content_piece_targets(social_account:social_accounts(account_type))').eq('workspace_id',membership.workspace.id).in('status',['scheduled','publishing','published','failed']).is('deleted_at',null).not('scheduled_at','is',null).gte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()-4,1).toISOString()).lte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()+5,0,23,59,59).toISOString()).order('scheduled_at',{ascending:true}).limit(100);
  const params = await searchParams;
  return <div className="relative isolate min-h-screen overflow-hidden bg-[#f7f5f0] text-[#171717]">
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" viewBox="0 0 430 1400" preserveAspectRatio="none">
      <path d="M0 0H430V104C390 91 352 72 316 52C275 29 240 18 204 0Z" fill="#ffe500"/>
      <path d="M0 1192C70 1225 116 1260 171 1295C226 1330 271 1362 298 1400H0Z" fill="#f00078"/>
      <path d="M430 1160C375 1184 333 1220 294 1262C256 1302 229 1350 214 1400H430Z" fill="#ffe500"/>
    </svg>
    <div className="relative mx-auto max-w-none px-5 pb-8 pt-5 sm:px-7 sm:pt-7">
      <DashboardWeek items={(calendarItems||[]) as any}/>
      <section aria-label="Beitrag erstellen und Plattformen" className="relative isolate mt-4 overflow-hidden rounded-[30px] border border-white bg-[#fffefa] p-4 shadow-[0_14px_35px_rgba(27,31,45,.07)] sm:rounded-[34px] sm:p-6">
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
            const active=Boolean(accountType&&connectedTypes.has(accountType));
            return <div key={key} aria-label={label+(active?' verbunden':' nicht verbunden oder noch nicht verfügbar')} title={active?label+' verbunden':label+' nicht verbunden oder noch nicht verfügbar'} className={'relative grid aspect-square min-w-0 place-items-center rounded-[17px] border transition sm:rounded-[20px] '+(active?'border-[#f3d900] bg-[#ffe500] text-[#171717]':'border-[#e7e8ec] bg-[#f0f1f4] text-[#a2a4ac]')}>
              <Icon size={25} weight="fill" className="sm:size-[31px]"/>
              {active&&<span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border-2 border-[#fffefa] bg-[#ed1685] text-white shadow-sm sm:size-7"><Check size={14} weight="bold"/></span>}
              <span className="sr-only">{label}</span>
            </div>;
          })}
        </div>
        {accountsError&&<p className="mt-2 text-xs text-red-600">Verbindungsstatus konnte gerade nicht geladen werden.</p>}
      </section>
      <SocialAccountsDialog accounts={accounts||[]} loadError={Boolean(accountsError)} initialOpen={Boolean(params.open_social||params.social_status||params.social_error)} status={params.social_status} error={params.social_error} canManage={["owner","admin","editor"].includes(membership.role)} hideTrigger/>
    </div>
  </div>;
}
