import {redirect} from 'next/navigation';
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {DashboardWeek} from '@/components/workspace/dashboard-week';
import {PerformanceQuickModule,CommentsQuickModule} from '@/components/workspace/workspace-quick-overview';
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

export default async function WorkspacePage({searchParams,params}: {searchParams: Promise<{error?: string;social_status?:string;social_error?:string;social_error_detail?:string;open_social?:string}>;params:Promise<{locale:string}>}) {
  const {locale}=await params;
  const supabase = await createClient();
  if (!supabase) redirect('/login?error=supabase_config');
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const membership = await getActiveWorkspaceMembership(supabase,user.id);
  if (!membership) {
    const queryParams = await searchParams;
    return <WorkspaceOnboarding error={queryParams.error} locale={locale}/>;
  }
  const queryParams = await searchParams;
  const connectorOnly=Boolean(queryParams.open_social||queryParams.social_status||queryParams.social_error);
  const workspaceMembership = membership;
  const activeWorkspaceId = membership.workspace_id;
  const [{data:accounts,error:accountsError},{data:calendarItems}] = await Promise.all([
    supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',activeWorkspaceId).order('created_at',{ascending:false}),
    connectorOnly?Promise.resolve({data:[]}):supabase.from('content_pieces').select('id,title,scheduled_at,status,targets:content_piece_targets(social_account:social_accounts(account_type))').eq('workspace_id',activeWorkspaceId).in('status',['scheduled','publishing','published','failed']).is('deleted_at',null).not('scheduled_at','is',null).gte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()-4,1).toISOString()).lte('scheduled_at',new Date(new Date().getFullYear(),new Date().getMonth()+5,0,23,59,59).toISOString()).order('scheduled_at',{ascending:true}).limit(100)
  ]);
  const accountRows=accounts||[];
  const linkedinAccountIds=accountRows.filter(account=>account.account_type==='linkedin_member').map(account=>account.id);
  const admin=createAdminClient();
  const [{data:communityTokens,error:communityTokenError},{data:snapshots,error:snapshotError},{count:publishedPosts,error:publishedError},{count:unreadComments,error:unreadError},{count:openComments,error:openError}]=await Promise.all([linkedinAccountIds.length
    ?admin.from('social_account_community_tokens').select('social_account_id,token_expires_at').in('social_account_id',linkedinAccountIds)
    :Promise.resolve({data:[],error:null}),
    connectorOnly||!accountRows.length?Promise.resolve({data:[],error:null}):admin.from('social_account_metric_snapshots').select('social_account_id,snapshot_date,followers_count,sync_status').in('social_account_id',accountRows.map(account=>account.id)).eq('sync_status','ok').not('followers_count','is',null).order('snapshot_date',{ascending:false}).limit(100):Promise.resolve({data:[],error:null}),
    connectorOnly?Promise.resolve({count:null,error:null}):admin.from('content_pieces').select('id',{count:'exact',head:true}).eq('workspace_id',activeWorkspaceId).eq('status','published').is('deleted_at',null),
    connectorOnly?Promise.resolve({count:null,error:null}):admin.from('social_comments').select('id',{count:'exact',head:true}).eq('workspace_id',activeWorkspaceId).eq('is_hidden',false).eq('inbox_status','unread'),
    connectorOnly?Promise.resolve({count:null,error:null}):admin.from('social_comments').select('id',{count:'exact',head:true}).eq('workspace_id',activeWorkspaceId).eq('is_hidden',false).eq('inbox_status','open')
  ]);
  const linkedinCommunityConnected=linkedinAccountIds.length>0&&linkedinAccountIds.every(id=>(communityTokens||[]).some(token=>token.social_account_id===id&&(!token.token_expires_at||new Date(token.token_expires_at).getTime()>Date.now())));
  const latestFollowers=new Map<string,number>();
  for(const snapshot of snapshots||[]){if(!latestFollowers.has(snapshot.social_account_id)&&typeof snapshot.followers_count==='number')latestFollowers.set(snapshot.social_account_id,snapshot.followers_count);}
  const followerTotal=accountRows.length?accountRows.reduce((total,account)=>total+(latestFollowers.get(account.id)||0),0):null;
  const linkedTypes=new Set(accountRows.map(account=>account.account_type));
  const enabledTypes=new Set(accountRows.filter(account=>account.is_enabled).map(account=>account.account_type));
  return <div className="relative isolate min-h-screen overflow-hidden bg-transparent text-[#171717]">
    <div className="relative mx-auto max-w-none px-5 pb-8 pt-5 sm:px-7 sm:pt-7">
      {!connectorOnly&&<div className="grid items-stretch gap-4 xl:grid-cols-3">
        <DashboardWeek language={locale==='en'?'en':'de'} items={(calendarItems||[]) as unknown as Array<{id:string;title:string;scheduled_at:string;status:'scheduled'|'publishing'|'published'|'failed';targets:{social_account:{account_type:string}|null}[]}>}/>
        <PerformanceQuickModule locale={locale} followers={snapshotError?null:followerTotal} accounts={accountRows.filter(account=>account.is_enabled).length} publishedPosts={publishedError?null:(publishedPosts??0)}/>
        <CommentsQuickModule unread={unreadError?null:(unreadComments??0)} open={openError?null:(openComments??0)}/>
      </div>}
      {!connectorOnly&&<section aria-label="Beitrag erstellen und Plattformen" className="comic-card relative isolate mt-4 overflow-hidden rounded-[30px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:rounded-[34px] sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 -z-10 h-48 w-48 rounded-full bg-[#ffe500]/90 blur-[1px]"/>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-12 -z-10 h-32 w-[55%] -rotate-6 rounded-[50%] bg-gradient-to-r from-[#f00078] to-[#ff1687]"/>
        <div className="flex items-center gap-3 sm:gap-5">
          <Image src="/brand/react-logo.webp" alt="re4ct" width={180} height={58} priority className="h-[38px] w-auto max-w-[104px] shrink-0 object-contain sm:h-[46px] sm:max-w-[126px]"/>
          <span aria-hidden="true" className="h-9 w-px shrink-0 bg-[#30313b]/35 sm:h-11"/>
          <Link href="/workspace/studio" className="group inline-flex min-h-[54px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff1687] to-[#e60070] px-3 py-3 text-[14px] font-black tracking-[-.025em] text-white shadow-[0_5px_0_rgba(117,0,55,.16)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e9167b] sm:min-h-[64px] sm:gap-3 sm:px-5 sm:text-lg">
            <Sparkle size={20} weight="fill" className="shrink-0 text-[#ffe500] sm:size-[23px]"/>
            <span className="truncate" >{locale==='en'?'Create post':'Beitrag erstellen'}</span>
            <ArrowRight size={20} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1 sm:size-[23px]"/>
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:mt-5 sm:gap-3">
          {platforms.map(({key,label,Icon,accountType})=>{
            const linked=Boolean(accountType&&linkedTypes.has(accountType));
            const active=Boolean(accountType&&enabledTypes.has(accountType));
            const paused=linked&&!active;
            const stateLabel=locale==='en'?(active?'connected':paused?'connected, paused':'not connected or not yet available'):(active?'verbunden':paused?'verbunden, pausiert':'nicht verbunden oder noch nicht verfügbar');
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
        {accountsError&&<p className="mt-2 text-xs text-red-600">{locale==='en'?'Connection status could not be loaded.':'Verbindungsstatus konnte gerade nicht geladen werden.'}</p>}
      </section>
      }
      <SocialAccountsDialog locale={locale} accounts={accountRows} linkedinCommunityConnected={linkedinCommunityConnected} loadError={Boolean(accountsError||communityTokenError)} initialOpen={Boolean(queryParams.open_social||queryParams.social_status||queryParams.social_error)} status={queryParams.social_status} error={queryParams.social_error} errorDetail={queryParams.social_error_detail} canManage={["owner","admin","editor"].includes(workspaceMembership.role)} hideTrigger/>
    </div>
  </div>;
}
