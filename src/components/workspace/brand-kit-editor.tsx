'use client';

import {useState} from 'react';
import {Check, FloppyDisk, ImageSquare, Palette, TextAa, Waveform} from '@phosphor-icons/react';
import Link from 'next/link';
import {saveBrandKit} from '@/app/[locale]/workspace/actions';
import {createClient} from '@/lib/supabase/client';
import {Button} from '@/components/ui/button';

type Brand = {
  id:string; name:string; website:string|null; industry:string|null; description:string|null; logo_url:string|null;
  primary_color:string; secondary_color:string; accent_color:string; background_color:string;
  heading_font:string; body_font:string; default_locale:string;
};
type Voice = {
  locale:string; tone:string|null; audience:string|null; personality:string[];
  preferred_terms:string[]; avoided_terms:string[]; sample_copy:string|null;
};
const fonts = ['Geist','Manrope','DM Sans','Space Grotesk','Playfair Display'];
const fieldClass = 'mt-2 h-12 w-full rounded-xl border-2 border-black/15 bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10 disabled:opacity-60';
const labelClass = 'block text-xs font-bold text-black/70';
const textareaClass = 'mt-2 min-h-24 w-full resize-y rounded-xl border-2 border-black/15 bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10 disabled:opacity-60';

function Field({label,name,defaultValue,placeholder,type='text',disabled=false}:{label:string;name:string;defaultValue?:string|null;placeholder?:string;type?:string;disabled?:boolean}) {
  return <label className={labelClass}>{label}<input className={fieldClass} name={name} type={type} defaultValue={defaultValue ?? ''} placeholder={placeholder} disabled={disabled}/></label>;
}
function TextArea({label,name,defaultValue,placeholder,disabled=false}:{label:string;name:string;defaultValue?:string|null;placeholder?:string;disabled?:boolean}) {
  return <label className={labelClass}>{label}<textarea className={textareaClass} name={name} defaultValue={defaultValue ?? ''} placeholder={placeholder} disabled={disabled}/></label>;
}

export function BrandKitEditor({workspaceId,brand,voice,canEdit,saved,error,locale:uiLocale='de'}:{workspaceId:string;brand:Brand;voice:Voice|null;canEdit:boolean;saved:boolean;error?:string;locale?:string}) {
  const en=uiLocale==='en',t=(de:string,eng:string)=>en?eng:de;
  const colorFields=[{name:'primary_color',label:t('Primärfarbe','Primary color')},{name:'secondary_color',label:t('Sekundärfarbe','Secondary color')},{name:'accent_color',label:t('Akzentfarbe','Accent color')},{name:'background_color',label:t('Hintergrund','Background')}] as const;
  const [colors,setColors] = useState({
    primary_color:brand.primary_color || '#FF2E93', secondary_color:brand.secondary_color || '#FFE500',
    accent_color:brand.accent_color || '#E9167B', background_color:brand.background_color || '#F7F5F0'
  });
  const [logoUrl,setLogoUrl] = useState(brand.logo_url || '');
  const logoPreviewUrl = logoUrl ? (logoUrl.includes('/storage/v1/object/public/brand-assets/') || (!logoUrl.startsWith('http://') && !logoUrl.startsWith('https://')) ? '/api/brand-assets?path='+encodeURIComponent(logoUrl) : logoUrl) : '';
  const [logoUploading,setLogoUploading] = useState(false);
  const [logoMessage,setLogoMessage] = useState('');
  async function uploadBrandLogo(file:File|null){if(!file||logoUploading)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)){setLogoMessage(t('Bitte PNG, JPEG oder WebP verwenden.','Please use PNG, JPEG or WebP.'));return;}if(file.size>5*1024*1024){setLogoMessage(t('Das Logo darf maximal 5 MB groß sein.','The logo must be 5 MB or smaller.'));return;}setLogoUploading(true);setLogoMessage('');try{const supabase=createClient();if(!supabase)throw new Error(t('Supabase ist nicht konfiguriert.','Supabase is not configured.'));const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=workspaceId+'/'+brand.id+'/logo-'+Date.now()+'.'+ext;const {error}=await supabase.storage.from('brand-assets').upload(path,file,{contentType:file.type,upsert:false,cacheControl:'31536000'});if(error)throw error;setLogoUrl(path);setLogoMessage(t('Logo hochgeladen. Bitte Brand Kit speichern.','Logo uploaded. Please save the brand kit.'));}catch(error){setLogoMessage(error instanceof Error?error.message:t('Logo-Upload fehlgeschlagen.','Logo upload failed.'));}finally{setLogoUploading(false);}}
  const [headingFont,setHeadingFont] = useState(brand.heading_font || 'Geist');
  const [bodyFont,setBodyFont] = useState(brand.body_font || 'Geist');
  const [locale,setLocale] = useState(voice?.locale || brand.default_locale || 'de-DE');
  const disabled = !canEdit;
  const errorMessage = error === 'brand_validation' ? t('Bitte prüfe Name und Hex-Farben.','Please check the name and hex colors.') : error === 'brand_url' ? t('Bitte verwende vollständige URLs mit https:// oder http://.','Please use complete URLs starting with https:// or http://.') : t('Speichern fehlgeschlagen. Bitte versuche es erneut.','Saving failed. Please try again.');
  return <div className="min-h-[calc(100vh-60px)] bg-transparent text-[#171717]">
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="inline-flex items-center rounded-full border-2 border-[#171717] bg-[#ffe500] px-3 py-1 text-[10px] font-black tracking-[.16em] text-[#171717] shadow-[2px_2px_0_#171717]">BRAND UNIVERSE / BRAND KIT</p><h1 className="mt-3 text-4xl font-black tracking-[-.07em] sm:text-5xl">{brand.name}<span className="text-[#ff2e93]">.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 text-black/60">{t("Ein zentraler Ort für deinen visuellen Auftritt und die Stimme deiner Marke.","A central place for your visual identity and brand voice.")}</p></div>
        <div className="flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-3 py-2 text-[10px] font-black text-black shadow-[3px_3px_0_#171717]"><span className="size-1.5 rounded-full bg-emerald-500"/> BRAND KIT</div>
      </div>
      {saved && <div role="status" className="mt-6 flex items-center gap-2 rounded-xl border-2 border-[#171717] bg-[#e8f8ef] px-4 py-3 text-xs font-bold text-[#17613e] shadow-[3px_3px_0_#171717]"><Check size={16}/> {t('Änderungen gespeichert.','Changes saved.')}</div>}
      {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{errorMessage}</p>}
      {!canEdit && <p className="mt-6 rounded-xl border-2 border-black/15 bg-white px-4 py-3 text-xs text-black/55">{t("Du hast in diesem Workspace nur Lesezugriff auf die Marke.","You only have read access to this brand in this workspace.")}</p>}
      <form action={saveBrandKit} className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <input type="hidden" name="brand_id" value={brand.id}/>
        <div className="space-y-6">
          <section className="comic-card rounded-[22px] bg-[#fffefa] p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ffe500]"><ImageSquare size={20}/></span><div><h2 className="text-lg font-black tracking-tight">{t("Markenprofil","Brand profile")}</h2><p className="mt-0.5 text-xs text-black/40">{t("Die wichtigsten Informationen auf einen Blick.","Your key brand information at a glance.")}</p></div></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Markenname *','Brand name *')} name="name" defaultValue={brand.name} disabled={disabled}/>
              <Field label={t('Branche','Industry')} name="industry" defaultValue={brand.industry} placeholder={t('z. B. Food, Fashion, Tech','e.g. Food, Fashion, Tech')} disabled={disabled}/>
              <div className="sm:col-span-2"><Field label={t('Website','Website')} name="website" type="url" defaultValue={brand.website} placeholder="https://deine-marke.de" disabled={disabled}/></div>
              <div className="sm:col-span-2"><div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><label className={labelClass}>{t('Logo-URL','Logo URL')}<input className={fieldClass} name="logo_url" type="text" value={logoUrl} onChange={(event)=>setLogoUrl(event.target.value)} placeholder="https://… oder Logo hochladen" disabled={disabled}/></label><label className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-black/15 bg-white px-4 text-xs font-bold transition hover:border-[#ff2e93] has-[:disabled]:opacity-50">{logoUploading?t('Wird geladen …','Loading …'):t('Logo-Datei wählen','Choose logo file')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled||logoUploading} onChange={event=>void uploadBrandLogo(event.target.files?.[0]||null)} className="sr-only"/></label></div>{logoUrl&&<div className="mt-3 flex items-center gap-3 rounded-xl border-2 border-black/15 bg-white p-3"><img src={logoPreviewUrl} alt="Brand-Logo" className="h-12 w-24 object-contain"/><span className="text-xs text-black/45">{t("Logo für Publisher-Vorlagen","Logo for publisher templates")}</span></div>}{logoMessage&&<p role="status" className="mt-2 text-xs font-semibold text-black/55">{logoMessage}</p>}</div>
              <div className="sm:col-span-2"><TextArea label={t('Kurzbeschreibung','Short description')} name="description" defaultValue={brand.description} placeholder={t('Wofür steht die Marke? Was macht sie besonders?','What does the brand stand for? What makes it special?')} disabled={disabled}/></div>
            </div>
          </section>
          <section className="comic-card rounded-[22px] bg-[#fffefa] p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ff2e93]/10 text-[#e9167b]"><Palette size={20}/></span><div><h2 className="text-lg font-black tracking-tight">{t("Visuelle Identität","Visual identity")}</h2><p className="mt-0.5 text-xs text-black/40">{t("Farben und Typografie für konsistenten Content.","Colors and typography for consistent content.")}</p></div></div>
            <div className="grid gap-4 sm:grid-cols-2">
              {colorFields.map((field)=><label key={field.name} className={labelClass}>{field.label}<div className="mt-2 flex items-center gap-3 rounded-xl border-2 border-black/15 bg-white p-2"><span className="size-8 shrink-0 rounded-lg border border-black/10" style={{backgroundColor:colors[field.name]}}/><input className="h-8 min-w-0 flex-1 bg-transparent px-1 font-mono text-sm uppercase outline-none disabled:opacity-60" name={field.name} value={colors[field.name]} disabled={disabled} maxLength={7} onChange={(event)=>setColors(current=>({...current,[field.name]:event.target.value}))}/></div></label>)}
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div><p className={labelClass}>{t("Überschriften-Schrift","Heading font")}</p><div className="mt-2 flex flex-wrap gap-2">{fonts.map(font=><button key={font} type="button" disabled={disabled} aria-pressed={headingFont===font} onClick={()=>setHeadingFont(font)} className={headingFont===font?'rounded-full border-2 border-[#171717] bg-[#171717] px-3 py-2 text-[11px] font-semibold text-white':'rounded-full border-2 border-black/15 bg-white px-3 py-2 text-[11px] font-semibold text-black/55 hover:border-[#ff2e93]'}>{font}</button>)}</div><input type="hidden" name="heading_font" value={headingFont}/></div>
              <div><p className={labelClass}>{t("Fließtext-Schrift","Body font")}</p><div className="mt-2 flex flex-wrap gap-2">{fonts.map(font=><button key={font} type="button" disabled={disabled} aria-pressed={bodyFont===font} onClick={()=>setBodyFont(font)} className={bodyFont===font?'rounded-full border-2 border-[#171717] bg-[#171717] px-3 py-2 text-[11px] font-semibold text-white':'rounded-full border-2 border-black/15 bg-white px-3 py-2 text-[11px] font-semibold text-black/55 hover:border-[#ff2e93]'}>{font}</button>)}</div><input type="hidden" name="body_font" value={bodyFont}/></div>
            </div>
          </section>
          <section className="comic-card rounded-[22px] bg-[#fffefa] p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#ffe500]"><Waveform size={20}/></span><div><h2 className="text-lg font-black tracking-tight">{t("Brand Voice","Brand voice")}</h2><p className="mt-0.5 text-xs text-black/40">{t("So klingt deine Marke – über alle Kanäle hinweg.","How your brand sounds across every channel.")}</p></div></div>
            <div className="mb-5"><p className={labelClass}>{t("Sprache des Markenprofils","Brand profile language")}</p><div className="mt-2 inline-flex rounded-full border-2 border-black/15 bg-white p-1">{[{value:'de-DE',label:'Deutsch'},{value:'en-US',label:'English'}].map(item=><button key={item.value} type="button" disabled={disabled} onClick={()=>setLocale(item.value)} className={locale===item.value?'rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white':'rounded-full px-4 py-2 text-xs font-bold text-black/45 hover:text-black'}>{item.label}</button>)}</div><input type="hidden" name="locale" value={locale}/></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Tonalität','Tone of voice')} name="tone" defaultValue={voice?.tone} placeholder={t('z. B. nahbar, mutig, humorvoll','e.g. approachable, bold, humorous')} disabled={disabled}/>
              <Field label={t('Zielgruppe','Target audience')} name="audience" defaultValue={voice?.audience} placeholder={t('Wen möchtest du erreichen?','Who do you want to reach?')} disabled={disabled}/>
              <div className="sm:col-span-2"><TextArea label={t('Markenpersönlichkeit','Brand personality')} name="personality" defaultValue={voice?.personality.join(', ')} placeholder={t('z. B. direkt, inspirierend, optimistisch','e.g. direct, inspiring, optimistic')} disabled={disabled}/></div>
              <TextArea label={t('Bevorzugte Begriffe','Preferred terms')} name="preferred_terms" defaultValue={voice?.preferred_terms.join(', ')} placeholder={t('Wörter, die wir gerne nutzen','Words we like to use')} disabled={disabled}/>
              <TextArea label={t('Zu vermeidende Begriffe','Terms to avoid')} name="avoided_terms" defaultValue={voice?.avoided_terms.join(', ')} placeholder={t('Wörter, die nicht zur Marke passen','Words that do not fit the brand')} disabled={disabled}/>
              <div className="sm:col-span-2"><TextArea label={t('Beispieltext','Sample copy')} name="sample_copy" defaultValue={voice?.sample_copy} placeholder={t('Ein Beispiel, das den Ton deiner Marke gut trifft …','An example that captures your brand voice …')} disabled={disabled}/></div>
            </div>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="overflow-hidden comic-card rounded-[22px] bg-[#fffefa]">
            <div className="border-b border-black/[.06] px-5 py-4"><p className="text-[9px] font-black tracking-[.18em] text-black/35">LIVE BRAND PREVIEW</p><p className="mt-1 text-sm font-bold">{t("Dein Look in Aktion","Your look in action")}</p></div>
            <div className="p-4"><div className="overflow-hidden rounded-[18px] p-5" style={{backgroundColor:colors.background_color,color:colors.primary_color}}><div className="flex items-center justify-between"><span className="text-[9px] font-black tracking-[.18em]">YOUR BRAND</span>{logoUrl ? <span role="img" aria-label={t('Logo-Vorschau','Logo preview')} className="size-10 rounded-lg border border-black/10 bg-white bg-contain bg-center bg-no-repeat" style={{backgroundImage:"url("+logoPreviewUrl+")"}}/> : <span className="size-3 rounded-full" style={{backgroundColor:colors.secondary_color}}/>}</div><div className="mt-10 text-3xl font-black leading-[.95] tracking-[-.06em]" style={{fontFamily:headingFont}}>{brand.name}<br/><span style={{color:colors.accent_color}}>stands out.</span></div><p className="mt-4 text-xs leading-5" style={{fontFamily:bodyFont,color:'#171717'}}>Eine klare Stimme. Ein eigener Look. Content mit Wiedererkennung.</p><div className="mt-6 inline-flex rounded-full px-4 py-2 text-[9px] font-black text-[#171717]" style={{backgroundColor:colors.secondary_color}}>MAKE IT REACT</div></div></div>
            <div className="grid grid-cols-4 gap-2 px-4 pb-4">{Object.entries(colors).map(([key,value])=><div key={key} className="min-w-0"><span className="block h-8 rounded-lg border border-black/5" style={{backgroundColor:value}}/><span className="mt-1 block truncate text-[8px] font-mono text-black/40">{value}</span></div>)}</div>
          </section>
          <section className="rounded-[22px] border-2 border-[#171717] bg-[#171717] p-5 text-white shadow-[5px_5px_0_#171717]"><div className="flex items-center gap-2 text-[#ffe500]"><TextAa size={17}/><span className="text-[9px] font-black tracking-[.18em]">CONTENT READY</span></div><p className="mt-3 text-sm font-bold">{t("Ein Brand Kit. Viele konsistente Posts.","One brand kit. Consistent posts.")}</p><p className="mt-2 text-xs leading-5 text-white/45">{t("Diese Angaben bilden später die Grundlage für KI-Texte, Designvorlagen und Plattformvarianten.","These details will power AI copy, design templates and platform variants.")}</p></section>
        </aside>
        {canEdit && <div className="flex items-center justify-end gap-3 lg:col-span-2"><Link href="/workspace" className="rounded-full border-2 border-black/15 px-4 py-3 text-xs font-bold text-black/65 hover:border-black hover:text-black">{t("Abbrechen","Cancel")}</Link><Button type="submit" size="lg" className="min-w-44"><FloppyDisk size={17}/> {t('Brand Kit speichern','Save brand kit')}</Button></div>}
      </form>
    </main>
  </div>;
}
