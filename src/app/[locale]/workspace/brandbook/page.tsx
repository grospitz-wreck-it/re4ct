import {redirect} from 'next/navigation';
import {Link} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {BrandCreateForm} from '@/components/workspace/brand-create-form';
import {ArrowUpRight,Sparkle} from '@phosphor-icons/react/dist/ssr';

export default async function BrandbookPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params,en=locale==='en';
 const supabase=await createClient();if(!supabase)redirect('/login?error=supabase_config');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const {data:membership}=await supabase.from('workspace_memberships').select('role,workspace:workspaces(id)').eq('user_id',user.id).limit(1).maybeSingle();
 const workspace=(membership?.workspace as unknown as {id:string}|null);
 if(!membership||!workspace||!['owner','admin'].includes(membership.role))redirect('/workspace');
 const {data:brands}=await supabase.from('brands').select('id,name,industry,primary_color,created_at').eq('workspace_id',workspace.id).order('created_at',{ascending:false});
 return <main id="brandbook" className="mx-auto max-w-6xl px-5 pb-12 pt-7 sm:px-7 sm:pt-10">
  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-black tracking-[.2em] text-[#e9167b]">YOUR BRAND UNIVERSE</p><h1 className="mt-2 text-3xl font-black tracking-[-.06em] sm:text-4xl">Brandbook</h1><p className="mt-2 max-w-xl text-sm leading-6 text-black/45">{en?'Brands, brand kits and tone of voice – all in one place.':'Marken, Brand Kits und Tonalität – alles an einem Ort.'}</p></div><BrandCreateForm locale={locale}/></div>
  {brands?.length?<div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{brands.map(brand=><Link href={'/workspace/brands/'+brand.id} key={brand.id} className="comic-card group rounded-[26px] border-2 border-[#171717] bg-[#fffefa] p-6 shadow-[5px_5px_0_#171717] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#171717]"><div className="flex items-center justify-between"><span className="grid size-14 place-items-center rounded-2xl text-xl font-black" style={{background:brand.primary_color+'22',color:brand.primary_color}}>{brand.name.slice(0,1).toUpperCase()}</span><ArrowUpRight size={20} className="text-black/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#e9167b]"/></div><h2 className="mt-5 text-xl font-black tracking-tight">{brand.name}</h2><p className="mt-1 text-sm text-black/40">{brand.industry||(en?'No industry added yet':'Noch keine Branche hinterlegt')}</p><div className="mt-6 flex items-center gap-2 border-t border-black/[.06] pt-4 text-xs font-bold text-[#e9167b]"><Sparkle size={15}/> {en?'OPEN BRAND KIT':'BRAND KIT ÖFFNEN'}</div></Link>)}</div>:<div className="comic-card mt-7 rounded-[26px] border-2 border-dashed border-[#171717] bg-white/40 px-6 py-14 text-center shadow-[5px_5px_0_#171717]"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#ffe500]"><Sparkle size={24}/></div><h2 className="mt-4 text-xl font-black">{en?'Your brandbook starts here.':'Dein Brandbook beginnt hier.'}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-black/45">{en?'Create your first brand. Then collect colors, assets, tone of voice and everything that makes your content unique.':'Lege deine erste Marke an. Danach sammeln wir Farben, Assets, Tonalität und alles, was deinen Content unverwechselbar macht.'}</p><div className="mt-6"><BrandCreateForm locale={locale}/></div></div>}
 </main>;
}