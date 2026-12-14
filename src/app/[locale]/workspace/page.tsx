import {redirect} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {WorkspaceOnboarding} from '@/components/workspace/workspace-onboarding';
import {BrandCreateForm} from '@/components/workspace/brand-create-form';
import {SocialAccountsDialog} from '@/components/workspace/social-accounts-dialog';
import {DashboardWeek} from '@/components/workspace/dashboard-week';
import {ArrowUpRight, Plus, Sparkle} from '@phosphor-icons/react/dist/ssr';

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
  const {data: brands} = await supabase.from('brands').select('id,name,industry,primary_color,created_at').eq('workspace_id', membership.workspace.id).order('created_at', {ascending: false});
  const {data: calendarItems} = await supabase.from('content_pieces').select('id,title,scheduled_at,status,targets:content_piece_targets(social_account:social_accounts(account_type))').eq('workspace_id',membership.workspace.id).in('status',['scheduled','publishing','published','failed']).is('deleted_at',null).not('scheduled_at','is',null).gte('scheduled_at',new Date(Date.now()-86400000).toISOString()).lte('scheduled_at',new Date(Date.now()+8*86400000).toISOString()).order('scheduled_at',{ascending:true}).limit(100);
  const {data: accounts,error: accountsError} = await supabase.from('social_accounts').select('id,account_type,name,username,is_enabled').eq('workspace_id',membership.workspace.id).order('created_at',{ascending:false});
  const params = await searchParams;
  const brandErrors: Record<string,string> = {brand_name:'Bitte gib einen gültigen Markennamen ein.',brand_create:'Die Marke konnte nicht angelegt werden.',brand_voice:'Die Marke wurde angelegt, aber das Brand-Voice-Profil konnte nicht erstellt werden.'};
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
      <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-black tracking-[.18em] text-black/35">YOUR BRAND UNIVERSE</p><h2 className="mt-2 text-2xl font-black tracking-[-.05em]">Deine Marken</h2><p className="mt-1 text-xs text-black/45">Brand Kit und Tonalität – die Basis für konsistenten Content.</p></div><BrandCreateForm/></div>
      {params.error && brandErrors[params.error] && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{brandErrors[params.error]}</p>}
      {brands?.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{brands.map(brand=><Link href={'/workspace/brands/'+brand.id} key={brand.id} className="group rounded-[22px] border border-black/[.07] bg-[#fffefa] p-5 transition hover:-translate-y-0.5 hover:border-[#ff2e93]/30 hover:shadow-lg"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-2xl text-lg font-black" style={{background:brand.primary_color+'22',color:brand.primary_color}}>{brand.name.slice(0,1).toUpperCase()}</span><ArrowUpRight size={17} className="text-black/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#e9167b]"/></div><h3 className="mt-5 text-lg font-black tracking-tight">{brand.name}</h3><p className="mt-1 text-xs text-black/40">{brand.industry||'Noch keine Branche hinterlegt'}</p><div className="mt-5 flex items-center gap-2 border-t border-black/[.06] pt-4 text-[10px] font-bold text-[#e9167b]"><Sparkle size={13}/> BRAND KIT ÖFFNEN</div></Link>)}</div> : <div className="mt-5 rounded-[24px] border border-dashed border-black/15 bg-white/40 px-6 py-10 text-center"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#ffe500]"><Plus size={22} weight="bold"/></div><h3 className="mt-4 text-base font-black">Hier beginnt deine Markenwelt.</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-black/45">Lege deine erste Marke an. Danach sammeln wir Farben, Assets, Tonalität und alles, was deinen Content unverwechselbar macht.</p><div className="mt-5"><BrandCreateForm/></div></div>}
      <div className="mt-8 border-t border-black/[.06] pt-5"><SocialAccountsDialog accounts={accounts||[]} initialOpen={Boolean(params.open_social||params.social_status||params.social_error)} status={params.social_status} error={params.social_error} canManage={["owner","admin","editor"].includes(membership.role)} loadError={Boolean(accountsError)}/></div>
    </div>
  </div>;
}
