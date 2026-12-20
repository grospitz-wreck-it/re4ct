'use client';

import {useId,useMemo,useState,useTransition} from 'react';
import Link from 'next/link';
import {createLocalizationLanguage,saveLocalizationCatalog} from '@/app/[locale]/abyss/localizations/actions';

type Catalog=Record<string,unknown>;
type Language={locale:string;languageCode:string;regionCode:string|null;enabled:boolean;isDefault:boolean};
type Entry={key:string;value:string};
type CodeOption={code:string;name:string};
type DisplayType='language'|'region';
const EMPTY_CATALOG:Catalog={};

function flattenCatalog(value:unknown,prefix=''):Entry[]{
 if(!value||typeof value!=='object'||Array.isArray(value))return [];
 return Object.entries(value as Catalog).flatMap(([key,child])=>{
  const path=prefix?prefix+'.'+key:key;
  if(typeof child==='string')return [{key:path,value:child}];
  return flattenCatalog(child,path);
 });
}
function getPath(source:unknown,path:string):string|undefined{
 const value=path.split('.').reduce<unknown>((current,key)=>current&&typeof current==='object'?(current as Catalog)[key]:undefined,source);
 return typeof value==='string'?value:undefined;
}
function setPath(source:Catalog,path:string,value:string):Catalog{
 const result=JSON.parse(JSON.stringify(source)) as Catalog;
 const parts=path.split('.');let current=result;
 for(const part of parts.slice(0,-1)){if(!current[part]||typeof current[part]!=='object'||Array.isArray(current[part]))current[part]={};current=current[part] as Catalog;}
 current[parts[parts.length-1]]=value;
 return result;
}
const sectionNames:Record<string,string>={nav:'Menü',home:'Landingpage',auth:'Login & Registrierung',studio:'Content Studio',aiWizard:'AI Wizard',planner:'Planner',analytics:'Analytics',settings:'Einstellungen',privacy:'Datenschutz & Recht',common:'Allgemein',admin:'Admin',abyss:'Abyss'};
const excludedRegions=new Set(['AC','AN','BU','CP','CQ','CS','DD','DG','DY','EA','EU','EZ','FX','HV','IC','NH','QO','RH','SU','TA','TP','UK','UN','VD','XA','XB','XK','YD','YU','ZR','ZZ']);
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function getCodeOptions(type:DisplayType,displayLocale:string):CodeOption[]{
 const displayNames=new Intl.DisplayNames([displayLocale],{type});
 const options:CodeOption[]=[];
 for(const first of alphabet){
  for(const second of alphabet){
   const code=first+second;
   if(type==='region'&&excludedRegions.has(code))continue;
   if(type==='language'&&Intl.getCanonicalLocales(code)[0]!==code.toLowerCase()&&code.toLowerCase()!=='tl')continue;
   const name=displayNames.of(code);
   if(name&&name.toLowerCase()!==code.toLowerCase())options.push({code,name});
  }
 }
 return options.sort((a,b)=>a.name.localeCompare(b.name,displayLocale));
}
function languageName(code:string,displayLocale:string){return new Intl.DisplayNames([displayLocale],{type:'language'}).of(code)||code;}
function regionName(code:string,displayLocale:string){return new Intl.DisplayNames([displayLocale],{type:'region'}).of(code)||code;}
function sectionLabel(key:string){return sectionNames[key]||(key.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase()));}
const suggestedLanguageByRegion:Record<string,string>={
 DE:'de',AT:'de',CH:'de',LI:'de',FR:'fr',BE:'nl',LU:'fr',US:'en',GB:'en',IE:'en',CA:'en',AU:'en',NZ:'en',
 ES:'es',MX:'es',AR:'es',CL:'es',CO:'es',PE:'es',BR:'pt',PT:'pt',NL:'nl',PL:'pl',TR:'tr',RU:'ru',UA:'uk',
 IT:'it',JP:'ja',CN:'zh',TW:'zh',KR:'ko',SA:'ar',EG:'ar',IN:'hi',PH:'tl',SE:'sv',NO:'no',DK:'da',FI:'fi',
 CZ:'cs',SK:'sk',HU:'hu',RO:'ro',GR:'el',IL:'he',ID:'id',TH:'th',VN:'vi'
};

function CodePicker({label,value,options,placeholder,onChange,disabled,allowEmpty}:{label:string;value:string;options:CodeOption[];placeholder:string;onChange:(code:string)=>void;disabled?:boolean;allowEmpty?:boolean}){
 const [search,setSearch]=useState(''),[open,setOpen]=useState(false);
 const inputId=useId(),listboxId=useId();
 const selectedName=options.find(option=>option.code===value)?.name||'';
 const filtered=useMemo(()=>{
  const term=search.trim().toLocaleLowerCase();
  if(!term)return options.slice(0,12);
  return options.filter(option=>(option.code+' '+option.name).toLocaleLowerCase().includes(term)).slice(0,18);
 },[options,search]);
 return <div className="relative min-w-0">
  <label htmlFor={inputId} className="mb-2 block text-[10px] font-black tracking-[.12em]">{label}</label>
  <input
   id={inputId}
   role="combobox"
   aria-expanded={open}
   aria-controls={listboxId}
   aria-haspopup="listbox"
   aria-autocomplete="list"
   value={open?search:(value?value+' · '+selectedName:'')}
   onFocus={()=>{setSearch('');setOpen(true);}}
   onBlur={()=>setOpen(false)}
   onChange={event=>{setSearch(event.target.value);setOpen(true);}}
   disabled={disabled}
   placeholder={placeholder}
   className="h-11 w-full rounded-lg border-2 border-[#171717] bg-white px-3 text-sm font-semibold outline-none focus:border-[#e9167b] disabled:opacity-50"
  />
  {open&&!disabled&&<div id={listboxId} role="listbox" className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border-2 border-[#171717] bg-white p-1 shadow-[3px_3px_0_#171717]">
   {allowEmpty&&<button type="button" role="option" aria-selected={!value} onMouseDown={event=>event.preventDefault()} onClick={()=>{onChange('');setSearch('');setOpen(false);}} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs hover:bg-[#fff0f7]"><span className="w-8 font-mono font-black">—</span><span>Kein Land / keine Region</span></button>}
   {filtered.map(option=><button key={option.code} type="button" role="option" aria-selected={value===option.code} onMouseDown={event=>event.preventDefault()} onClick={()=>{onChange(option.code);setSearch('');setOpen(false);}} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs hover:bg-[#fff0f7]">
    <span className="w-8 shrink-0 font-mono font-black text-[#e9167b]">{option.code}</span><span className="min-w-0 truncate">{option.name}</span>
   </button>)}
   {filtered.length===0&&<p className="px-3 py-3 text-xs text-black/45">Kein passender ISO-Code gefunden.</p>}
  </div>}
  {allowEmpty&&value&&<button type="button" onClick={()=>onChange('')} disabled={disabled} className="mt-1 text-[10px] font-bold text-black/45 underline underline-offset-2">Region entfernen</button>}
 </div>;
}

export function AbyssLocalizationManager({locale,languages:initialLanguages,catalogs:initialCatalogs,lockedKeys:initialLockedKeys,loadError}:{locale:string;languages:Language[];catalogs:Record<string,Catalog>;lockedKeys:string[];loadError:boolean}){
 const en=locale==='en',displayLocale=en?'en':'de',t=(de:string,eng:string)=>en?eng:de;
 const [languages,setLanguages]=useState(initialLanguages),[catalogs,setCatalogs]=useState(initialCatalogs),[selected,setSelected]=useState('de'),[lockedKeys,setLockedKeys]=useState(initialLockedKeys),[query,setQuery]=useState(''),[notice,setNotice]=useState(''),[error,setError]=useState(''),[pending,startTransition]=useTransition();
 const [newCountryCode,setNewCountryCode]=useState('FR'),[newLanguageCode,setNewLanguageCode]=useState('fr'),[showGenerator,setShowGenerator]=useState(false);
 const languageOptions=useMemo(()=>getCodeOptions('language',displayLocale),[displayLocale]);
 const countryOptions=useMemo(()=>getCodeOptions('region',displayLocale),[displayLocale]);
 const localePreview=useMemo(()=>{
  try{const canonicalLanguage=Intl.getCanonicalLocales(newLanguageCode)[0];\n   return new Intl.Locale(canonicalLanguage,newCountryCode?{region:newCountryCode}:undefined).toString();}catch{return '';}
 },[newLanguageCode,newCountryCode]);
 const selectedLanguage=languages.find(item=>item.locale===selected);
 const german=catalogs.de||EMPTY_CATALOG,active=catalogs[selected]||german;
 const entries=useMemo(()=>flattenCatalog(german).filter(entry=>(entry.key+' '+entry.value+' '+(getPath(active,entry.key)??'')).toLowerCase().includes(query.toLowerCase())),[german,active,query]);
 const groups=useMemo(()=>entries.reduce<Record<string,Entry[]>>((result,entry)=>{const group=entry.key.split('.')[0];(result[group]||(result[group]=[])).push(entry);return result;},{}),[entries]);
 const dirtyCount=useMemo(()=>flattenCatalog(active).filter(entry=>entry.value!==getPath(german,entry.key)).length,[active,german]);
 const card='rounded-[22px] border-2 border-[#171717] bg-[#fffefa] shadow-[4px_4px_0_#171717]';
 function updateValue(key:string,value:string){setCatalogs(current=>({...current,[selected]:setPath(current[selected]||{},key,value)}));setNotice('');}
 function toggleLock(key:string){setLockedKeys(current=>current.includes(key)?current.filter(item=>item!==key):[...current,key]);setNotice('');}
 function save(){
  setError('');setNotice('');
  if(loadError){setError(t('Speichern ist gesperrt, weil die gespeicherten Daten nicht vollständig geladen wurden.','Saving is disabled because stored localization data could not be loaded.'));return;}
  if(!selectedLanguage){setError(t('Sprache nicht gefunden.','Language not found.'));return;}
  if(!selectedLanguage.enabled){setError(t('Diese Sprache ist deaktiviert und kann nicht gespeichert werden.','This language is disabled and cannot be saved.'));return;}
  startTransition(async()=>{
   const result=await saveLocalizationCatalog({locale:selected,languageCode:selectedLanguage.languageCode,regionCode:selectedLanguage.regionCode,catalog:active,lockedKeys});
   if(result.ok)setNotice(t('Änderungen gespeichert.','Changes saved.'));
   else setError(result.error||t('Speichern fehlgeschlagen.','Could not save changes.'));
  });
 }
 function generate(){
  setError('');setNotice('');
  if(loadError||!localePreview){setError(t('Bitte gültige Sprach- und Ländercodes auswählen.','Choose valid language and country codes.'));return;}
  startTransition(async()=>{
   const result=await createLocalizationLanguage({locale:localePreview,languageCode:newLanguageCode,regionCode:newCountryCode||null});
   if(!result.ok||!result.language){setError(result.error||t('Sprache konnte nicht erstellt werden.','Could not create language.'));return;}
   const language:Language={locale:result.language.locale,languageCode:result.language.languageCode,regionCode:result.language.regionCode,enabled:true,isDefault:false};
   setLanguages(current=>[...current.filter(item=>item.locale!==language.locale),language].sort((a,b)=>a.locale.localeCompare(b.locale)));
   setCatalogs(current=>({...current,[language.locale]:result.language.catalog}));
   setSelected(language.locale);setShowGenerator(false);setNotice(t('Sprache wurde mit KI erstellt. Du kannst alle Einträge jetzt manuell anpassen.','Language created with AI. You can now edit every entry manually.'));
  });
 }
 return <main className="min-h-screen bg-[#f4f1eb] px-4 py-6 text-[#171717] lg:px-7">
  <div className="mx-auto max-w-[1640px]">
   <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><Link href={locale==="de"?"/abyss":"/"+locale+"/abyss"} className="text-xs font-black text-[#e9167b]">← ABYSS / CONTROL ROOM</Link><p className="mt-3 text-[10px] font-black tracking-[.2em] text-black/40">LANGUAGE MANAGEMENT</p><h1 className="text-4xl font-black tracking-[-.06em] sm:text-5xl">Localizations<span className="text-[#e9167b]">.</span></h1><p className="mt-1 max-w-2xl text-sm text-black/50">{t('Alle UI-Texte zentral verwalten. Deutsch ist die führende Quelle; Übersetzungen bleiben jederzeit manuell editierbar.','Manage every UI string centrally. German is the source of truth; translations remain editable at any time.')}</p></div>
    <div className="flex flex-wrap gap-2"><Link href={locale==="de"?"/abyss/templates":"/"+locale+"/abyss/templates"} className="rounded-xl border-2 border-[#171717] bg-white px-4 py-3 text-xs font-black shadow-[3px_3px_0_#171717]">▦ Templates</Link><button type="button" onClick={save} disabled={pending||loadError||!selectedLanguage?.enabled} className="rounded-xl border-2 border-[#171717] bg-[#ffe500] px-5 py-3 text-xs font-black shadow-[3px_3px_0_#171717] disabled:opacity-50">{pending?t('Speichert …','Saving …'):'↳ '+t('Speichern','Save')}</button></div>
   </header>
   <section className={card+' mb-5 p-4 sm:p-5'}>
    <div className="flex flex-wrap items-end justify-between gap-4">
     <div className="min-w-[220px] flex-1"><label className="mb-2 block text-[10px] font-black tracking-[.16em]">{t('SPRACHE BEARBEITEN','EDIT LANGUAGE')}</label><select value={selected} onChange={event=>setSelected(event.target.value)} className="h-12 w-full max-w-md rounded-xl border-2 border-[#171717] bg-white px-3 text-sm font-black shadow-[2px_2px_0_#171717]">{languages.map(language=><option key={language.locale} value={language.locale}>{languageName(language.languageCode,displayLocale)}{language.regionCode?' ('+regionName(language.regionCode,displayLocale)+')':''} · {language.locale}{language.isDefault?' · MAIN':''}{!language.enabled?' · DISABLED':''}</option>)}</select><p className="mt-2 text-[11px] text-black/45">{selected==='de'?t('Deutsch ist die Main-Sprache. Änderungen hier aktualisieren die Basis.','German is the main language. Changes here update the source catalog.'):t('Links steht der deutsche Originaltext, rechts die bearbeitbare Übersetzung.','The German source is on the left; the editable translation is on the right.')}</p></div>
     <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-black/10 bg-[#f7f5f0] px-3 py-2 text-[11px] font-bold">{entries.length} {t('Texte','strings')}</span><span className="rounded-full border border-black/10 bg-[#f7f5f0] px-3 py-2 text-[11px] font-bold">{lockedKeys.length} {t('gesperrt','locked')}</span><button type="button" onClick={()=>setShowGenerator(value=>!value)} disabled={loadError} className="rounded-xl border-2 border-[#171717] bg-[#e9167b] px-4 py-3 text-xs font-black text-white shadow-[3px_3px_0_#171717] disabled:opacity-50">✦ {t('Sprache mit KI erstellen','Create language with AI')}</button></div>
    </div>
    {showGenerator&&<div className="mt-5 grid gap-3 rounded-2xl border-2 border-[#171717] bg-[#fff0f7] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
     <CodePicker label={t('LAND / REGION · ISO 3166-1','COUNTRY / REGION · ISO 3166-1')} value={newCountryCode} options={countryOptions} placeholder={t('Code oder Land suchen …','Search code or country …')} onChange={code=>{setNewCountryCode(code);const suggestion=suggestedLanguageByRegion[code];if(suggestion&&languageOptions.some(option=>option.code===suggestion))setNewLanguageCode(suggestion);}} disabled={pending} allowEmpty/>
     <CodePicker label={t('SPRACHE · ISO 639-1','LANGUAGE · ISO 639-1')} value={newLanguageCode} options={languageOptions} placeholder={t('Code oder Sprache suchen …','Search code or language …')} onChange={setNewLanguageCode} disabled={pending}/>
     <div className="flex flex-col gap-2"><span className="text-[10px] font-black tracking-[.12em]">{t('ERZEUGTER LOCALE','GENERATED LOCALE')}</span><span className="flex h-11 items-center rounded-lg border-2 border-[#171717] bg-white px-3 font-mono text-sm font-black">{localePreview||'—'}</span><button type="button" onClick={generate} disabled={pending||loadError||!localePreview} className="h-11 rounded-xl border-2 border-[#171717] bg-[#ffe500] px-4 text-xs font-black shadow-[3px_3px_0_#171717] disabled:opacity-50">{pending?t('Erstellt …','Creating …'):t('Übersetzen & anlegen','Translate & create')}</button></div>
     <p className="text-[11px] leading-relaxed text-black/55 sm:col-span-3">{t('Suche nach ISO-Code oder Sprach-/Ländername. DE wählt Deutschland und schlägt Deutsch vor. Bei mehrsprachigen Ländern ist die Sprache nur eine Vorauswahl und kann geändert werden. Namen werden aus den Codes gemäß Intl lokalisiert; gespeichert werden nur Codes und Locale.','Search by ISO code or language/country name. DE selects Germany and suggests German. For multilingual countries the language is only a suggestion and can be changed. Names are localized from codes with Intl; only codes and locale are stored.')}</p>
    </div>}
   </section>
   {loadError&&<div className="mb-4 rounded-xl border-2 border-amber-500 bg-amber-50 p-3 text-sm text-amber-800">{t('Die gespeicherten Localization-Daten konnten nicht vollständig geladen werden. Speichern und KI-Erstellung sind deshalb gesperrt, damit keine vorhandenen Werte überschrieben werden.','Some saved localization data could not be loaded. Saving and AI generation are disabled to prevent overwriting existing values.')}</div>}
   {error&&<div role="alert" className="mb-4 rounded-xl border-2 border-red-500 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
   {notice&&<div role="status" className="mb-4 rounded-xl border-2 border-emerald-600 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</div>}
   <section className={card+' mb-5 p-4 sm:p-5'}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">{t('Textkatalog','String catalog')}</h2><p className="text-xs text-black/45">{t('Rubriziert nach Bereichen und Fundorten in der Oberfläche.','Grouped by sections and where strings appear in the interface.')}</p></div><label className="flex h-11 w-full max-w-md items-center gap-2 rounded-xl border-2 border-[#171717] bg-white px-3 shadow-[2px_2px_0_#171717]"><span>⌕</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={t('Schlüssel oder Text suchen …','Search key or text …')} className="min-w-0 flex-1 bg-transparent text-xs font-semibold outline-none"/></label></div>
   </section>
   <div className="space-y-4">{Object.entries(groups).map(([group,items])=><details key={group} open className={card+' overflow-hidden'}><summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 border-b-2 border-[#171717] bg-[#ffe500] px-4 py-4 sm:px-5"><span><span className="text-[10px] font-black tracking-[.18em] text-black/45">{group.toUpperCase()}</span><span className="ml-3 text-base font-black">{sectionLabel(group)}</span></span><span className="rounded-full border-2 border-[#171717] bg-white px-3 py-1 text-[10px] font-black">{items.length}</span></summary>
    <div className="divide-y divide-black/10">{items.map(entry=>{const locked=lockedKeys.includes(entry.key),storedValue=getPath(active,entry.key),value=storedValue===undefined?entry.value:storedValue;return <article key={entry.key} className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(190px,.75fr)_minmax(250px,1fr)_minmax(280px,1.2fr)_auto] lg:items-start">
     <div className="min-w-0"><p className="break-all font-mono text-[11px] font-bold text-[#e9167b]">{entry.key}</p><p className="mt-1 text-[10px] text-black/35">{entry.key.split('.').slice(0,-1).join(' / ')||t('Allgemein','General')}</p></div>
     <div className="rounded-lg bg-[#f7f5f0] p-3"><p className="mb-1 text-[9px] font-black tracking-[.12em] text-black/35">DE · {t('MAIN','SOURCE')}</p><p className="whitespace-pre-wrap break-words text-xs leading-relaxed">{entry.value||<span className="italic text-black/30">{t('Leer','Empty')}</span>}</p></div>
     <div><label className="mb-1 block text-[9px] font-black tracking-[.12em] text-black/35">{selected.toUpperCase()} · {t('ÜBERSETZUNG / TEXT','TRANSLATION / TEXT')}</label><textarea rows={Math.min(5,Math.max(2,Math.ceil(value.length/90)))} value={value} onChange={event=>updateValue(entry.key,event.target.value)} disabled={!selectedLanguage?.enabled||(selected!=='de'&&locked)} className="min-h-[64px] w-full resize-y rounded-lg border-2 border-black/15 bg-white px-3 py-2 text-xs leading-relaxed outline-none transition focus:border-[#e9167b] disabled:bg-[#f1efe9] disabled:text-black/45"/></div>
     <button type="button" onClick={()=>toggleLock(entry.key)} title={locked?t('Übersetzung freigeben','Unlock translation'):t('Wortlaut in allen Sprachen sperren','Lock wording across languages')} aria-pressed={locked} disabled={!selectedLanguage?.enabled} className={'flex min-h-10 items-center justify-center gap-2 rounded-lg border-2 px-3 text-[10px] font-black transition lg:mt-5 '+(locked?'border-[#171717] bg-[#171717] text-white shadow-[2px_2px_0_#e9167b]':'border-black/15 bg-white text-black/55 hover:border-black/50')}><span>{locked?'🔒':'🔓'}</span>{locked?t('Gesperrt','Locked'):t('Sperren','Lock')}</button>
    </article>})}</div>
   </details>)}</div>
   {entries.length===0&&<div className={card+' p-12 text-center text-sm text-black/45'}>{t('Keine passenden Texte gefunden.','No matching strings found.')}</div>}
   <footer className="mt-7 flex flex-wrap items-center justify-between gap-3 text-[10px] text-black/35"><span>RE4CT / ABYSS · LOCALIZATION CONTROL</span><span>{dirtyCount} {t('abweichende Texte im Katalog','customized strings in catalog')} · {t('Deutsch bleibt Main','German remains main')}</span></footer>
  </div>
 </main>;
}
