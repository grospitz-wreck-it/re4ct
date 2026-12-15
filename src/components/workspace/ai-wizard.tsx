'use client';

import {useEffect,useRef,useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowClockwise,CheckCircle,Copy,MagicWand,Microphone,Paperclip,Sparkle,WarningCircle,X} from '@phosphor-icons/react';

type SpeechRecognitionLike = {
 continuous:boolean; interimResults:boolean; lang:string;
 onresult:((event:{resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>} )=>void)|null;
 onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null;
 start:()=>void; stop:()=>void; abort:()=>void;
};
type SpeechRecognitionConstructor = new()=>SpeechRecognitionLike;
declare global { interface Window { SpeechRecognition?:SpeechRecognitionConstructor; webkitSpeechRecognition?:SpeechRecognitionConstructor; } }
type SkillId='content-creator'|'platform-adapter'|'creative-critic';
type ApiResult={skill:SkillId;output:Record<string,unknown>;provider:string;model:string};
type ApiDiagnostic={provider?:string;model?:string;upstreamStatus?:number|null;providerCode?:string|number|null};
const skills:{id:SkillId;label:string;description:string}[]=[
 {id:'content-creator',label:'Beitrag erstellen',description:'Aus einer Idee wird ein Social-Post.'},
 {id:'platform-adapter',label:'Plattformen anpassen',description:'Eine Vorlage wird für mehrere Kanäle adaptiert.'},
 {id:'creative-critic',label:'Kreativ-Check',description:'Ein Entwurf wird redaktionell geprüft.'}
];
function OutputView({result}:{result:ApiResult}){
 const output=result.output||{};
 if(result.skill==='content-creator'){
  const hashtags=Array.isArray(output.hashtags)?output.hashtags:[];
  return <div className="space-y-3">
   {typeof output.hook==='string'&&<div className="rounded-2xl bg-[#fff5b8] p-4"><p className="mb-1 text-[10px] font-black uppercase tracking-[.15em] text-[#8a7100]">Hook</p><p className="text-base font-black leading-snug">{output.hook}</p></div>}
   {typeof output.caption==='string'&&<div className="rounded-2xl border border-black/[.07] bg-white p-4"><p className="mb-1 text-[10px] font-black uppercase tracking-[.15em] text-black/35">Caption</p><p className="whitespace-pre-wrap text-sm leading-relaxed text-black/75">{output.caption}</p></div>}
   {typeof output.cta==='string'&&<div className="rounded-2xl border border-[#ff2e93]/20 bg-[#fff5fa] p-3"><p className="mb-1 text-[10px] font-black uppercase tracking-[.15em] text-[#e9167b]">Call to action</p><p className="text-sm font-semibold">{output.cta}</p></div>}
   {hashtags.length>0&&<div className="flex flex-wrap gap-1.5">{hashtags.map((tag,i)=><span key={i} className="rounded-full bg-[#f1f0eb] px-2.5 py-1 text-xs font-semibold text-black/60">{String(tag)}</span>)}</div>}
   {typeof output.rationale==='string'&&<p className="text-xs leading-relaxed text-black/45">{output.rationale}</p>}
  </div>;
 }
 if(result.skill==='platform-adapter'&&Array.isArray(output.variants)){
  return <div className="space-y-3">{output.variants.map((item,i)=>{const v=item as Record<string,unknown>;return <article key={i} className="rounded-2xl border border-black/[.08] bg-white p-4"><p className="mb-2 text-[10px] font-black uppercase tracking-[.14em] text-[#e9167b]">{String(v.platform||'Plattform')}</p>{typeof v.hook==='string'&&<p className="font-bold">{v.hook}</p>}{typeof v.caption==='string'&&<p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-black/70">{v.caption}</p>}{typeof v.cta==='string'&&<p className="mt-2 text-sm font-semibold">{v.cta}</p>}{Array.isArray(v.hashtags)&&<p className="mt-2 text-xs text-[#e9167b]">{v.hashtags.join(' ')}</p>}</article>;})}</div>;
 }
 return <pre className="max-h-[42vh] overflow-auto rounded-2xl bg-[#191919] p-4 text-xs leading-relaxed text-[#f7f5f0]">{JSON.stringify(output,null,2)}</pre>;
}
export function AiWizard(){
 const [open,setOpen]=useState(false);
 const [skill,setSkill]=useState<SkillId>('content-creator');
 const [input,setInput]=useState('Erstelle einen neugierig machenden Social-Media-Beitrag über die Eröffnung eines neuen Jugendzentrums.');
 const [loading,setLoading]=useState(false);
 const [result,setResult]=useState<ApiResult|null>(null);
 const [error,setError]=useState<{title:string;detail:string;status?:number;diagnostic?:ApiDiagnostic}|null>(null);
 const [copied,setCopied]=useState(false);
 const [listening,setListening]=useState(false);
 const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
 const fileInputRef=useRef<HTMLInputElement|null>(null);
 const [speechError,setSpeechError]=useState('');
 const recognitionRef=useRef<SpeechRecognitionLike|null>(null);
 useEffect(()=>()=>{recognitionRef.current?.abort();},[]);
 function reset(){setResult(null);setError(null);}
 function stopDictation(){
  const recognition=recognitionRef.current;
  recognitionRef.current=null;
  setListening(false);
  if(recognition){try{recognition.stop();}catch{try{recognition.abort();}catch{}}}
 }
 function startDictation(){
  if(listening)return;
  setSpeechError('');
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition)return;
  const recognition=new Recognition();
  const base=input.trim();
  let dictated='';
  recognition.lang='de-DE';recognition.continuous=true;recognition.interimResults=true;
  recognition.onresult=(event)=>{
   let interim='';
   for(let i=event.resultIndex;i<event.results.length;i++){
    const transcript=event.results[i][0]?.transcript||'';
    if(event.results[i].isFinal)dictated+=transcript+' ';
    else interim+=transcript;
   }
   if(dictated.trim())setInput([base,dictated.trim()].filter(Boolean).join(' '));
  };
  recognition.onerror=()=>{setListening(false);recognitionRef.current=null;};
  recognition.onend=()=>{setListening(false);recognitionRef.current=null;};
  recognitionRef.current=recognition;
  try{recognition.start();setListening(true);}
  catch{recognitionRef.current=null;setListening(false);}
 }
 async function run(){
  if(!input.trim()||loading)return;
  setLoading(true);reset();
  const controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),55000);
  try{
   const response=await fetch('/api/ai/generate',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:controller.signal,body:JSON.stringify({skill,input:input.trim(),context:{language:'de',platforms:['instagram','facebook']}})});
   const data=await response.json().catch(()=>({error:'Die Serverantwort war kein gültiges JSON.'}));
   if(!response.ok){
    const messages:Record<number,string>={401:'Bitte melde dich erneut an.',403:'Dein Workspace-Zugang reicht für diese Aktion nicht aus.',429:'Du hast gerade zu viele Anfragen gestellt. Bitte warte eine Minute.',503:'Der KI-Anbieter ist nicht korrekt konfiguriert oder gerade nicht verfügbar.',502:'Der KI-Anbieter hat einen Fehler zurückgegeben.'};
    setError({title:messages[response.status]||'Die Anfrage konnte nicht verarbeitet werden.',detail:typeof data.error==='string'?data.error:'Unbekannter Serverfehler.',status:response.status,diagnostic:data.diagnostic&&typeof data.diagnostic==='object'?data.diagnostic as ApiDiagnostic:undefined});
    return;
   }
   if(!data.output||typeof data.output!=='object')throw new Error('Die Antwort enthält kein verwertbares Ergebnis.');
   setResult(data as ApiResult);
  }catch(err){
   const aborted=err instanceof Error&&err.name==='AbortError';
   setError({title:aborted?'Die Anfrage dauert zu lange.':'Verbindung fehlgeschlagen.',detail:aborted?'Nach 55 Sekunden wurde abgebrochen. Prüfe den KI-Anbieter und versuche es erneut.':err instanceof Error?err.message:'Unbekannter Netzwerkfehler.'});
  }finally{window.clearTimeout(timeout);setLoading(false);}
 }
 async function copyResult(){
  if(!result)return;
  await navigator.clipboard.writeText(JSON.stringify(result.output,null,2));
  setCopied(true);window.setTimeout(()=>setCopied(false),1800);
 }
 return <>
  <button type="button" onClick={()=>setOpen(true)} aria-label="re4ct Wizard öffnen" className="fixed bottom-[calc(22px+env(safe-area-inset-bottom))] right-5 z-[60] inline-flex h-14 items-center gap-2.5 rounded-full border border-white/60 bg-[#171717] px-5 text-sm font-black text-white shadow-[0_12px_35px_rgba(20,16,10,.24)] transition hover:-translate-y-0.5 hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]">
   <span className="grid size-8 place-items-center rounded-full bg-[#ffe500] text-[#171717]"><MagicWand size={18} weight="fill"/></span><span>Wizard</span><Sparkle size={15} weight="fill" className="text-[#ff7db8]"/>
  </button>
  <Dialog.Root open={open} onOpenChange={next=>{if(!next)stopDictation();setOpen(next);}}>
   <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#171717]/45 backdrop-blur-sm"/>
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] flex max-h-[min(88dvh,820px)] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] border border-white/70 bg-[#f9f8f4] shadow-[0_28px_100px_rgba(0,0,0,.28)] focus:outline-none sm:rounded-[32px]">
     <div className="relative shrink-0 overflow-hidden bg-[#171717] px-5 pb-5 pt-5 text-white sm:px-7 sm:pt-6"><div aria-hidden="true" className="absolute -right-10 -top-20 size-48 rounded-full bg-[#ff2e93]/35 blur-3xl"/><div className="relative flex items-start justify-between gap-4"><div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.16em] text-[#ffe500]"><Sparkle size={13} weight="fill"/> re4ct AI</div><Dialog.Title className="text-2xl font-black tracking-[-.04em] sm:text-[30px]">Dein kreativer Wizard.</Dialog.Title><Dialog.Description className="mt-1.5 max-w-md text-xs leading-relaxed text-white/55 sm:text-sm">Teste die ersten KI-Skills. Ergebnisse bleiben Vorschläge – du entscheidest, was übernommen wird.</Dialog.Description></div><Dialog.Close asChild><button type="button" aria-label="Schließen" className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"><X size={19}/></button></Dialog.Close></div></div>
     <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
      <div className="grid grid-cols-3 gap-2">{skills.map(item=><button type="button" key={item.id} onClick={()=>{setSkill(item.id);reset();}} className={'min-h-[76px] rounded-2xl border p-3 text-left transition '+(skill===item.id?'border-[#ff2e93]/35 bg-[#fff0f7] shadow-[inset_0_0_0_1px_rgba(255,46,147,.08)]':'border-black/[.07] bg-white hover:border-black/15')}><span className={'block text-[11px] font-black leading-tight '+(skill===item.id?'text-[#df176f]':'text-black/75')}>{item.label}</span><span className="mt-1.5 block text-[10px] leading-snug text-black/40">{item.description}</span></button>)}</div>
      <label className="block"><span className="mb-2 block text-[10px] font-black uppercase tracking-[.15em] text-black/40">Deine Idee oder dein Entwurf</span><textarea value={input} onChange={e=>{setInput(e.target.value);if(error||result)reset();}} rows={4} maxLength={8000} placeholder="Was möchtest du erstellen oder prüfen lassen?" className="w-full resize-y rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93]/60 focus:ring-4 focus:ring-[#ff2e93]/10"/><div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4 sm:gap-5">
         <input ref={fileInputRef} type="file" accept="image/*" multiple className="sr-only" onChange={event=>{const files=Array.from(event.target.files||[]);setSelectedFiles(current=>[...current,...files].slice(0,10));event.target.value="";}}/>
         <button type="button" aria-label="Fotos hinzufügen" onClick={()=>fileInputRef.current?.click()} className="grid size-16 shrink-0 place-items-center rounded-full border border-[#171717]/10 bg-[#ffe500] text-[#171717] shadow-[0_8px_22px_rgba(20,16,10,.14)] transition hover:-translate-y-1 hover:rotate-[-5deg] hover:shadow-[0_12px_26px_rgba(20,16,10,.2)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffe500]"><Paperclip size={25} weight="bold"/></button>
         <button type="button" aria-label="Zum Sprechen gedrückt halten" aria-pressed={listening} onPointerDown={event=>{event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);startDictation();}} onPointerUp={event=>{event.preventDefault();stopDictation();if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}} onPointerCancel={stopDictation} onLostPointerCapture={stopDictation} onContextMenu={event=>event.preventDefault()} className={'relative grid size-28 touch-none select-none place-items-center rounded-full transition-transform duration-150 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93] '+(listening?'scale-105 bg-[#ff2e93] text-white shadow-[0_0_0_12px_rgba(255,46,147,.12),0_12px_35px_rgba(233,22,123,.3)]':'bg-[#171717] text-white shadow-[0_12px_30px_rgba(20,16,10,.18)] hover:scale-[1.03]')}><span className="absolute inset-2 flex items-center justify-center gap-[3px]" aria-hidden="true">{listening&&Array.from({length:13},(_,i)=><span key={i} className="w-[3px] rounded-full bg-white/80 animate-pulse" style={{height:(9+((i*7)%19))+'px',animationDelay:(i*55)+'ms',animationDuration:(420+(i%4)*110)+'ms'}}/>)}</span><Microphone size={listening?30:36} weight="fill" className="relative z-10"/></button>
         <button type="button" aria-label="KI generieren" onClick={run} disabled={loading||!input.trim()} className="relative grid size-16 shrink-0 place-items-center rounded-full bg-[#ff2e93] text-white shadow-[0_8px_24px_rgba(255,46,147,.28)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]"><span aria-hidden="true" className="absolute inset-[-5px] rounded-full border-2 border-[#ff2e93]/45 animate-ping [animation-duration:2.2s]"/><Sparkle size={27} weight="fill" className={loading?'animate-spin':'animate-pulse'}/></button>
        </div>
        {selectedFiles.length>0&&<div className="flex max-w-full flex-wrap justify-center gap-1.5">{selectedFiles.map((file,index)=><span key={file.name+file.lastModified+index} className="inline-flex max-w-[190px] items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[10px] text-black/60"><span className="truncate">{file.name}</span><button type="button" aria-label={file.name+" entfernen"} onClick={()=>setSelectedFiles(current=>current.filter((_,i)=>i!==index))} className="font-black text-black/40 hover:text-[#e9167b]">×</button></span>)}</div>}
       </div></label>
      <div className="flex justify-center"><p className="text-[10px] text-black/35">{input.length.toLocaleString('de-DE')} / 8.000 Zeichen</p></div>
      {loading&&<div className="rounded-2xl border border-[#ff2e93]/15 bg-[#fff0f7] p-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-white text-[#e9167b]"><Sparkle size={19} weight="fill" className="animate-pulse"/></span><div><p className="text-xs font-black">Dein Wizard denkt nach …</p><p className="mt-0.5 text-[11px] text-black/45">Das kann einen Moment dauern.</p></div></div></div>}
      {error&&<div role="alert" className="rounded-2xl border border-[#e45c54]/25 bg-[#fff1ef] p-4"><div className="flex items-start gap-3"><WarningCircle size={21} weight="fill" className="mt-0.5 shrink-0 text-[#d44d45]"/><div className="min-w-0"><p className="text-sm font-black text-[#9d302a]">{error.title}</p><p className="mt-1 text-xs leading-relaxed text-[#8e4843]">{error.detail}</p>{error.status&&<p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#a65a53]">HTTP {error.status}{error.diagnostic?.upstreamStatus?` · Cloudflare HTTP ${error.diagnostic.upstreamStatus}`:''}</p>}{error.diagnostic&&<div className="mt-2 rounded-xl border border-[#d44d45]/10 bg-white/70 p-2.5 text-[10px] leading-relaxed text-[#8e4843]"><p>Provider: {error.diagnostic.provider} · Modell: {error.diagnostic.model}</p>{error.diagnostic.providerCode&&<p>Cloudflare-Fehlercode: {error.diagnostic.providerCode}</p>}</div>}</div></div></div>}
      {result&&<section aria-live="polite" className="space-y-3"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-black text-[#24764d]"><CheckCircle size={18} weight="fill"/> Antwort erhalten</div><button type="button" onClick={copyResult} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 text-[10px] font-bold text-black/55 hover:bg-black/[.03]"><Copy size={13}/>{copied?'Kopiert':'JSON kopieren'}</button></div><OutputView result={result}/><div className="flex flex-wrap items-center gap-2 border-t border-black/[.07] pt-3 text-[10px] text-black/40"><span className="rounded-full bg-white px-2.5 py-1 font-bold uppercase">{result.provider}</span><span>{result.model}</span></div></section>}
      <p className="text-center text-[10px] leading-relaxed text-black/30">Testmodus · Noch keine Speicherung oder Veröffentlichung · maximal 10 Anfragen pro Minute</p>
     </div>
    </Dialog.Content>
   </Dialog.Portal>
  </Dialog.Root>
 </>;
}
