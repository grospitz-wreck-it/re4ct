'use client';

import {useEffect,useRef,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowClockwise,CheckCircle,Copy,Image as ImageIcon,MagicWand,Microphone,Paperclip,PencilSimple,Sparkle,WarningCircle,X} from '@phosphor-icons/react';

type SpeechRecognitionLike = {
 continuous:boolean; interimResults:boolean; lang:string;
 onresult:((event:{resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>} )=>void)|null;
 onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null;
 start:()=>void; stop:()=>void; abort:()=>void;
};
type SpeechRecognitionConstructor = new()=>SpeechRecognitionLike;
declare global { interface Window { SpeechRecognition?:SpeechRecognitionConstructor; webkitSpeechRecognition?:SpeechRecognitionConstructor; } }
type MicPermission='granted'|'denied'|'prompt'|'unknown';
type ProcessingStage='preparing'|'uploading'|'writing'|'image'|'saving'|'opening';
type TextPlacement='top-left'|'top-right'|'bottom-left'|'bottom-right'|'center';
function createDesignLayers(design:Record<string,unknown>,output:Record<string,unknown>,canvasWidth:number){
 const placement:TextPlacement=['top-left','top-right','bottom-left','bottom-right','center'].includes(String(design.textPlacement))?String(design.textPlacement) as TextPlacement:'bottom-left';
 const composition=['minimal','editorial','campaign'].includes(String(design.composition))?String(design.composition):'editorial';
 const light=design.overlay==='light';
 const textColor=light?'#171717':'#ffffff';
 const background='transparent';
 const fontFamilies=['Arial','Georgia','Impact','Trebuchet MS','Verdana'];
 const fontFamily=fontFamilies.includes(String(design.fontFamily))?String(design.fontFamily):'Arial';
 const anchorX=placement.endsWith('left')?34:placement.endsWith('right')?66:50;
 const anchorY=placement.startsWith('top')?19:placement.startsWith('bottom')?70:43;
 const headline=String(design.headline||output.hook||'').trim().replace(/\\s+/g,' ').slice(0,52);
 const subline=String(design.subline||'').trim().replace(/\\s+/g,' ').slice(0,72);
 const cta=String(output.cta||'').trim().replace(/\\s+/g,' ').slice(0,48);
 const layers:Array<Record<string,unknown>>=[];
 if(headline)layers.push({id:crypto.randomUUID(),type:'text',x:anchorX,y:anchorY,width:76,height:18,rotation:0,zIndex:2,visible:true,locked:false,text:headline,color:textColor,background,fontSize:composition==='campaign'?29:31,fontFamily,fontWeight:900,emoji:'✦'});
 if(subline&&composition!=='minimal')layers.push({id:crypto.randomUUID(),type:'text',x:anchorX,y:Math.min(placement.startsWith('bottom')?84:placement==='center'?57:32,anchorY+14),width:68,height:10,rotation:0,zIndex:3,visible:true,locked:false,text:subline,color:textColor,background,fontSize:16,fontFamily,fontWeight:600,emoji:'✦'});
 if(cta&&composition==='campaign')layers.push({id:crypto.randomUUID(),type:'cta',x:anchorX,y:Math.min(placement.startsWith('bottom')?94:placement==='center'?70:45,anchorY+27),width:Math.min(46,Math.max(26,cta.length*1.35)),height:7,rotation:0,zIndex:4,visible:true,locked:false,text:cta,color:light?'#ffffff':'#171717',background:light?'#171717':'#ffe500',fontSize:14,fontFamily,fontWeight:800,emoji:'✦',shape:'pill'});
 return layers;
}

type SkillId='content-creator'|'platform-adapter'|'creative-critic'|'image-generation';
type ApiResult={skill:SkillId;output:Record<string,unknown>;provider:string;model:string};
type ApiDiagnostic={provider?:string;model?:string;upstreamStatus?:number|null;providerCode?:string|number|null};
const skills:{id:SkillId;label:string;description:string}[]=[
 {id:'content-creator',label:'Beitrag erstellen',description:'Aus einer Idee wird ein Social-Post.'},
 {id:'platform-adapter',label:'Plattformen anpassen',description:'Eine Vorlage wird für mehrere Kanäle adaptiert.'},
 {id:'creative-critic',label:'Kreativ-Check',description:'Ein Entwurf wird redaktionell geprüft.'},
 {id:'image-generation',label:'Bild generieren',description:'Erzeuge ein neues Motiv aus deiner Beschreibung.'}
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
 const t=useTranslations('aiWizard');
 const locale=useLocale();
 const [open,setOpen]=useState(false);
 const [skill,setSkill]=useState<SkillId>('content-creator');
 const [input,setInput]=useState('');
 const [visualPrompt,setVisualPrompt]=useState('');
 const [dictationStage,setDictationStage]=useState<'briefing'|'visual'>('briefing');
 const [loading,setLoading]=useState(false);
 const [processingStage,setProcessingStage]=useState<ProcessingStage>('preparing');
 const [result,setResult]=useState<ApiResult|null>(null);
 const [error,setError]=useState<{title:string;detail:string;status?:number;diagnostic?:ApiDiagnostic}|null>(null);
 const [copied,setCopied]=useState(false);
 const [listening,setListening]=useState(false);
 const [micPermission,setMicPermission]=useState<MicPermission>('unknown');
 const [micError,setMicError]=useState<'unsupported'|'permissionDenied'|'startFailed'|null>(null);
 const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
 const fileInputRef=useRef<HTMLInputElement|null>(null);
 const recognitionRef=useRef<SpeechRecognitionLike|null>(null);
 useEffect(()=>()=>{recognitionRef.current?.abort();},[]);
 useEffect(()=>{
  if(!open)return;
  setMicPermission('unknown');
  let cancelled=false;
  let permissionStatus:PermissionStatus|undefined;
  if(!navigator.permissions?.query)return;
  navigator.permissions.query({name:'microphone' as PermissionName}).then(status=>{
   if(cancelled)return;
   permissionStatus=status;
   setMicPermission(status.state as MicPermission);
   status.onchange=()=>setMicPermission(status.state as MicPermission);
  }).catch(()=>setMicPermission('unknown'));
  return ()=>{cancelled=true;if(permissionStatus)permissionStatus.onchange=null;};
 },[open]);
 function reset(){setResult(null);setError(null);}
 function advanceDictationStage(){if(dictationStage==='briefing')setDictationStage('visual');}
 function selectDictationStage(stage:'briefing'|'visual'){
  if(listening)stopDictation(false);
  setDictationStage(stage);
  setMicError(null);
 }
 function stopDictation(advance=false){
  const recognition=recognitionRef.current;
  recognitionRef.current=null;
  setListening(false);
  if(advance)advanceDictationStage();
  if(recognition){try{recognition.stop();}catch{try{recognition.abort();}catch{}}}
 }
 function startDictation(){
  if(listening||recognitionRef.current)return;
  if(micPermission==='denied'){setMicError('permissionDenied');return;}
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){setMicError('unsupported');return;}
  const recognition=new Recognition();
  const target=dictationStage;
  const currentValue=target==='briefing'?input:visualPrompt;
  const base=currentValue.trim();
  let dictated='';
  recognition.lang=locale==='en'?'en-US':'de-DE';
  recognition.continuous=true;
  recognition.interimResults=true;
  recognition.onresult=(event)=>{
   for(let i=event.resultIndex;i<event.results.length;i++){
    const transcript=event.results[i][0]?.transcript||'';
    if(event.results[i].isFinal)dictated+=transcript+' ';
   }
   if(dictated.trim()){
    const nextValue=[base,dictated.trim()].filter(Boolean).join(' ');
    if(target==='briefing')setInput(nextValue);else setVisualPrompt(nextValue);
   }
  };
  recognition.onerror=(event)=>{
   if(recognitionRef.current!==recognition)return;
   recognitionRef.current=null;
   setListening(false);
   if(event.error==='not-allowed'||event.error==='service-not-allowed'){
    setMicPermission('denied');
    setMicError('permissionDenied');
   }else{
    setMicError('startFailed');
   }
  };
  recognition.onend=()=>{
   if(recognitionRef.current===recognition){
    recognitionRef.current=null;
    setListening(false);
    if(target==='briefing')advanceDictationStage();
   }
  };
  recognitionRef.current=recognition;
  setMicError(null);
  try{recognition.start();setListening(true);}
  catch{
   recognitionRef.current=null;
   setListening(false);
   setMicError('startFailed');
  }
 }
 function toggleDictation(){
  if(listening)stopDictation(true);
  else startDictation();
 }
  const legacyImagePrompt=/(?:\b(?:erstelle|generiere|erzeuge|zeichne|male|create|generate|draw)\b.{0,45}\b(?:bild|motiv|illustration|grafik|image|artwork|visual)\b|\b(?:bild|motiv|illustration|grafik|image|artwork|visual)\b.{0,45}\b(?:erstellen|generieren|erzeugen|create|generate|draw)\b)/i.test(input)?input.trim():'';
  const imagePrompt=skill==='image-generation'?input.trim():skill==='content-creator'?(visualPrompt.trim()||legacyImagePrompt):'';
  const imageIntent=skill==='image-generation'||(skill==='content-creator'&&Boolean(imagePrompt));
 async function run(){
  if((!input.trim()&&!(skill==='content-creator'&&visualPrompt.trim()))||loading)return;
  if(imageIntent&&selectedFiles.length){setError({title:t('imageGenFailed'),detail:locale==='en'?'Reference-image editing is not available yet. Remove attachments and try again.':'Bildgenerierung mit Referenzbildern ist noch nicht verfügbar. Bitte entferne die Anhänge und versuche es erneut.'});return;}
  setLoading(true);setProcessingStage('preparing');reset();
  const controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),120000);
  try{
   let draft:{id:string;workspaceId:string}|null=null;
   const elements:Array<Record<string,unknown>>=[];
   
   if(skill==='content-creator'||imageIntent){
    setProcessingStage('preparing');
    const initialized=await fetch('/api/ai/draft',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({initialize:true})});
    const initialData=await initialized.json().catch(()=>({error:'Entwurf konnte nicht vorbereitet werden.'}));
    if(!initialized.ok||!initialData.id||!initialData.workspaceId)throw new Error(initialData.error||'Der Entwurf konnte nicht vorbereitet werden.');
    draft={id:initialData.id,workspaceId:initialData.workspaceId};
    if(selectedFiles.length)setProcessingStage('uploading');
    for(const file of selectedFiles){
     if(elements.length>=10)throw new Error('Maximal 10 Bilder pro Beitrag.');
     if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Bitte JPEG, PNG oder WebP verwenden. AVIF wird für die Bildanalyse noch nicht unterstützt.');
     if(file.size>10*1024*1024)throw new Error('Maximal 10 MB pro Bild.');
     const bitmap=await createImageBitmap(file),imageWidth=bitmap.width,imageHeight=bitmap.height;bitmap.close();
     if(imageWidth>12000||imageHeight>12000)throw new Error('Das Bild hat eine zu hohe Auflösung.');
     const formData=new FormData();
     formData.set('file',file,file.name);
     formData.set('workspaceId',draft.workspaceId);
     formData.set('contentPieceId',draft.id);
     formData.set('width',String(imageWidth));
     formData.set('height',String(imageHeight));
     const uploaded=await fetch('/api/media/upload',{method:'POST',credentials:'same-origin',body:formData});
     const uploadedData=await uploaded.json().catch(()=>({error:'Der Upload-Endpunkt hat keine gültige Antwort geliefert.'}));
     if(!uploaded.ok||!uploadedData.asset?.id)throw new Error(uploadedData.error||'Bild konnte nicht gespeichert werden.');
     elements.push({id:uploadedData.asset.id,assetId:uploadedData.asset.id,type:'image',x:0,y:0,width:imageWidth,height:imageHeight,scale:1,rotation:0,adjustments:{brightness:100,contrast:100,saturation:100,warmth:0,vignette:0,preset:'original'},zIndex:elements.length+1});
    }
   }
   setProcessingStage('writing');
   const response=await fetch('/api/ai/generate',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:controller.signal,body:JSON.stringify({skill:skill==='image-generation'?'content-creator':skill,input:(input.trim()||imagePrompt.trim()),contentPieceId:draft?.id,imageAssetIds:elements.map(element=>String(element.assetId)),context:{language:locale==='en'?'en':'de',platforms:['instagram','facebook']}})});
   const data=await response.json().catch(()=>({error:'Die Serverantwort war kein gültiges JSON.'}));
   if(!response.ok){
    const messages:Record<number,string>={504:'Die KI hat nicht rechtzeitig geantwortet. Bitte versuche es erneut.',401:'Bitte melde dich erneut an.',403:'Dein Workspace-Zugang reicht für diese Aktion nicht aus.',429:'Du hast gerade zu viele Anfragen gestellt. Bitte warte eine Minute.',503:'Der KI-Anbieter ist nicht korrekt konfiguriert oder gerade nicht verfügbar.',502:'Der KI-Anbieter hat einen Fehler zurückgegeben.'};
    setError({title:messages[response.status]||'Die Anfrage konnte nicht verarbeitet werden.',detail:typeof data.error==='string'?data.error:'Unbekannter Serverfehler.',status:response.status,diagnostic:data.diagnostic&&typeof data.diagnostic==='object'?data.diagnostic as ApiDiagnostic:undefined});
    return;
   }
   if(!data.output||typeof data.output!=='object')throw new Error('Die Antwort enthält kein verwertbares Ergebnis.');
   const generated=data as ApiResult;
   if(imageIntent){
    setProcessingStage('image');
    if(!draft)throw new Error('Der Entwurf konnte nicht vorbereitet werden.');
    const generatedImage=await fetch('/api/ai/image',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:controller.signal,body:JSON.stringify({contentPieceId:draft.id,prompt:imagePrompt})});
    const imageData=await generatedImage.json().catch(()=>({error:'Ungültige Bildgenerierungs-Antwort.'}));
    if(!generatedImage.ok||!imageData.asset?.id)throw new Error(imageData.code==='POLICY_VIOLATION'?t('imageGenPolicy'):imageData.error||t('imageGenFailed'));
    const output=generated.output;
    const design=(output.design&&typeof output.design==='object'?output.design:{}) as Record<string,unknown>;
    const formats=['portrait','square','landscape','story'];
    const format=formats.includes(String(design.format))?String(design.format):'portrait';
    const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
    const [width,height]=dimensions[format];
    elements.push({id:imageData.asset.id,assetId:imageData.asset.id,type:'image',x:0,y:0,width:imageData.asset.width||width,height:imageData.asset.height||height,scale:1,rotation:0,adjustments:{brightness:100,contrast:100,saturation:100,warmth:0,vignette:0,preset:'original'},zIndex:1});
    const layers=createDesignLayers(design,output,width);
    const canvasDocument={version:3,format,mode:'single',width,height,elements,layers};
    setProcessingStage('saving');
    setProcessingStage('saving');
   const saved=await fetch('/api/ai/draft',{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:draft.id,canvasDocument,title:String(output.hook||input.trim()).slice(0,160)||'KI-Entwurf',hook:String(output.hook||'').slice(0,500),caption:String(output.caption||'').slice(0,10000),cta:String(output.cta||'').slice(0,500),hashtags:Array.isArray(output.hashtags)?output.hashtags:[]})});
    const savedData=await saved.json().catch(()=>({error:'Design konnte nicht gespeichert werden.'}));
    if(!saved.ok)throw new Error(savedData.error||'Das Design konnte nicht gespeichert werden.');
    setProcessingStage('opening');
    window.location.assign('/workspace/studio?id='+encodeURIComponent(draft.id));
    return;
   }
   if(skill!=='content-creator'){setResult(generated);return;}
   const output=generated.output;
   const design=(output.design&&typeof output.design==='object'?output.design:{}) as Record<string,unknown>;
   const formats=['portrait','square','landscape','story'];
   const format=formats.includes(String(design.format))?String(design.format):'portrait';
   const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
   const [width,height]=dimensions[format];
   const headline=String(design.headline||output.hook||'').trim().slice(0,52);
   const layers=createDesignLayers(design,output,width);
   if(!draft)throw new Error('Der Entwurf konnte nicht vorbereitet werden.');
   const treatment=String(design.imageTreatment||'original');
   const adjustments=treatment==='warm'?{brightness:103,contrast:104,saturation:112,warmth:18,vignette:0,preset:'warm'}:treatment==='pop'?{brightness:104,contrast:116,saturation:132,warmth:0,vignette:0,preset:'pop'}:treatment==='mono'?{brightness:102,contrast:112,saturation:0,warmth:0,vignette:0,preset:'mono'}:treatment==='film'?{brightness:98,contrast:108,saturation:82,warmth:10,vignette:28,preset:'film'}:{brightness:100,contrast:100,saturation:100,warmth:0,vignette:0,preset:'original'};
   for(const element of elements)element.adjustments=adjustments;
   const canvasDocument={version:3,format,mode:elements.length>1?'carousel':'single',width,height,elements,layers};
   const saved=await fetch('/api/ai/draft',{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:draft.id,canvasDocument,title:headline||'KI-Entwurf',hook:String(output.hook||headline).slice(0,500),caption:String(output.caption||'').slice(0,10000),cta:String(output.cta||'').slice(0,500),hashtags:Array.isArray(output.hashtags)?output.hashtags:[]})});
   const savedData=await saved.json().catch(()=>({error:'Design konnte nicht gespeichert werden.'}));
   if(!saved.ok)throw new Error(savedData.error||'Das Design konnte nicht gespeichert werden.');
   setProcessingStage('opening');
   window.location.assign('/workspace/studio?id='+encodeURIComponent(draft.id));
  }catch(err){
   const aborted=err instanceof Error&&err.name==='AbortError';
   setError({title:aborted?'Die Anfrage dauert zu lange.':'Der Entwurf konnte nicht erstellt werden.',detail:aborted?'Nach 120 Sekunden wurde abgebrochen. Prüfe den KI-Anbieter und versuche es erneut.':err instanceof Error?err.message:'Unbekannter Netzwerkfehler.'});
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
      <label className="block"><span className="mb-2 block text-[10px] font-black uppercase tracking-[.15em] text-black/40">{t('briefingLabel')}</span><textarea value={input} onChange={e=>{setInput(e.target.value);if(error||result)reset();}} rows={4} maxLength={8000} placeholder={t('briefingPlaceholder')} className="w-full resize-y rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93]/60 focus:ring-4 focus:ring-[#ff2e93]/10"/>
      {dictationStage==='visual'&&<div className="mt-3"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-[10px] font-black uppercase tracking-[.15em] text-black/40">{t('visualPromptLabel')}</span><span className="text-[10px] text-black/30">{t('optional')}</span></div><textarea value={visualPrompt} onChange={e=>{setVisualPrompt(e.target.value);if(error||result)reset();}} rows={3} maxLength={3000} placeholder={t('visualPromptPlaceholder')} className="w-full resize-y rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm leading-relaxed text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93]/60 focus:ring-4 focus:ring-[#ff2e93]/10"/></div>}
      <details className="mt-3 rounded-xl border border-black/[.07] bg-white px-3 py-2"><summary className="cursor-pointer text-[11px] font-semibold text-black/50">{t('otherActions')}</summary><div className="mt-2 grid grid-cols-1 gap-1">{skills.filter(item=>item.id!=='content-creator').map(item=><button type="button" key={item.id} onClick={()=>{setSkill(item.id);reset();}} className={'rounded-lg px-2.5 py-2 text-left text-xs '+(skill===item.id?'bg-[#fff0f7] font-bold text-[#df176f]':'text-black/60 hover:bg-black/[.03]')}>{item.id==='image-generation'?t('imageGenLabel'):item.label}<span className="ml-2 text-[10px] text-black/35">{item.id==='image-generation'?t('imageGenDescription'):item.description}</span></button>)}</div></details>
      <div className="mt-4 flex flex-col items-center gap-3">
       <div className="grid w-full max-w-[340px] grid-cols-2 rounded-full bg-black/[.05] p-1" role="group" aria-label={locale==='en'?'Choose dictation target':'Ziel der Spracheingabe wählen'}>
        <button type="button" aria-pressed={dictationStage==='briefing'} onClick={()=>selectDictationStage('briefing')} className={'min-h-10 rounded-full px-3 text-[11px] font-bold transition '+(dictationStage==='briefing'?'bg-[#171717] text-white shadow-sm':'text-black/50 hover:bg-white')}>{locale==='en'?'Text / post':'Text / Beitrag'}</button>
        <button type="button" aria-pressed={dictationStage==='visual'} onClick={()=>selectDictationStage('visual')} className={'min-h-10 rounded-full px-3 text-[11px] font-bold transition '+(dictationStage==='visual'?'bg-[#171717] text-white shadow-sm':'text-black/50 hover:bg-white')}>{locale==='en'?'Image prompt':'Bildbeschreibung'}</button>
       </div>
        <div className="flex items-center justify-center gap-4 sm:gap-5">
         <input ref={fileInputRef} type="file" accept="image/*" multiple className="sr-only" onChange={event=>{const files=Array.from(event.target.files||[]);setSelectedFiles(current=>[...current,...files].slice(0,10));event.target.value="";}}/>
         <button type="button" aria-label="Fotos hinzufügen" onClick={()=>fileInputRef.current?.click()} className="grid size-16 shrink-0 place-items-center rounded-full border border-[#171717]/10 bg-[#ffe500] text-[#171717] shadow-[0_8px_22px_rgba(20,16,10,.14)] transition hover:-translate-y-1 hover:rotate-[-5deg] hover:shadow-[0_12px_26px_rgba(20,16,10,.2)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffe500]"><Paperclip size={25} weight="bold"/></button>
         <button type="button" aria-label={listening?t('microphoneStop'):dictationStage==='briefing'?t('microphoneBriefingStart'):t('microphoneVisualStart')} aria-pressed={listening} onClick={toggleDictation} className={'relative grid size-28 touch-manipulation select-none place-items-center rounded-full transition-transform duration-150 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93] '+(listening?'scale-105 bg-[#ff2e93] text-white shadow-[0_0_0_12px_rgba(255,46,147,.12),0_12px_35px_rgba(233,22,123,.3)]':'bg-[#171717] text-white shadow-[0_12px_30px_rgba(20,16,10,.18)] hover:scale-[1.03]')}><span className="absolute inset-2 flex items-center justify-center gap-[3px]" aria-hidden="true">{listening&&Array.from({length:13},(_,i)=><span key={i} className="w-[3px] rounded-full bg-white/80 animate-pulse" style={{height:(9+((i*7)%19))+'px',animationDelay:(i*55)+'ms',animationDuration:(420+(i%4)*110)+'ms'}}/>)}</span><Microphone size={listening?30:36} weight="fill" className="relative z-10"/>{!listening&&<span className="absolute bottom-4 right-4 grid size-7 place-items-center rounded-full border-2 border-[#171717] bg-[#ffe500] text-[#171717]">{dictationStage==='briefing'?<PencilSimple size={14} weight="bold"/>:<ImageIcon size={14} weight="bold"/>}</span>}</button>
         <button type="button" aria-label="KI generieren" onClick={run} disabled={loading||(!input.trim()&&!(skill==='content-creator'&&visualPrompt.trim()))} className="relative grid size-16 shrink-0 place-items-center rounded-full bg-[#ff2e93] text-white shadow-[0_8px_24px_rgba(255,46,147,.28)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]"><span aria-hidden="true" className="absolute inset-[-5px] rounded-full border-2 border-[#ff2e93]/45 animate-ping [animation-duration:2.2s]"/><Sparkle size={27} weight="fill" className={loading?'animate-spin':'animate-pulse'}/></button>
        </div>
        <p className="text-center text-[10px] text-black/40">{listening?t('microphoneListening'):dictationStage==='briefing'?t('microphoneBriefingHint'):t('microphoneVisualHint')}</p>
        {micError==='unsupported'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphoneUnsupported')}</p>}
        {micError==='permissionDenied'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphonePermissionDenied')}</p>}
        {micError==='startFailed'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphoneStartFailed')}</p>}
        {selectedFiles.length>0&&<div className="flex max-w-full flex-wrap justify-center gap-1.5">{selectedFiles.map((file,index)=><span key={file.name+file.lastModified+index} className="inline-flex max-w-[190px] items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[10px] text-black/60"><span className="truncate">{file.name}</span><button type="button" aria-label={file.name+" entfernen"} onClick={()=>setSelectedFiles(current=>current.filter((_,i)=>i!==index))} className="font-black text-black/40 hover:text-[#e9167b]">×</button></span>)}</div>}
       </div></label>
      <div className="flex justify-center"><p className="text-[10px] text-black/35">{input.length.toLocaleString('de-DE')} / 8.000 Zeichen</p></div>
      {loading&&<div role="status" aria-live="polite" aria-atomic="true" className="rounded-2xl border border-[#ff2e93]/15 bg-[#fff0f7] p-4"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-white text-[#e9167b]"><Sparkle size={19} weight="fill" className="animate-pulse"/></span><div><p className="text-xs font-black">{t('progressTitle')}</p><p className="mt-0.5 text-sm font-semibold text-[#171717]">{t(`progress${processingStage[0].toUpperCase()+processingStage.slice(1)}` as 'progressPreparing'|'progressUploading'|'progressWriting'|'progressImage'|'progressSaving'|'progressOpening')}</p><p className="mt-0.5 text-[11px] text-black/50">{t(`progress${processingStage[0].toUpperCase()+processingStage.slice(1)}Time` as 'progressPreparingTime'|'progressUploadingTime'|'progressWritingTime'|'progressImageTime'|'progressSavingTime'|'progressOpeningTime')}</p></div></div><span className="shrink-0 text-xs font-black tabular-nums text-[#df176f]">{{preparing:8,uploading:20,writing:45,image:72,saving:90,opening:98}[processingStage]}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-gradient-to-r from-[#ff2e93] to-[#ff8cbe] transition-[width] duration-700 ease-out" style={{width:({preparing:8,uploading:20,writing:45,image:72,saving:90,opening:98}[processingStage])+'%'}}/></div><div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-black/35"><span className={processingStage==='preparing'?'font-bold text-[#df176f]':''}>{t('progressStepPrepare')}</span><span className={processingStage==='writing'?'font-bold text-[#df176f]':''}>{t('progressStepText')}</span>{imageIntent&&<span className={processingStage==='image'?'font-bold text-[#df176f]':''}>{t('progressStepImage')}</span>}<span className={processingStage==='saving'?'font-bold text-[#df176f]':''}>{t('progressStepSave')}</span></div></div>}
      {error&&<div role="alert" className="rounded-2xl border border-[#e45c54]/25 bg-[#fff1ef] p-4"><div className="flex items-start gap-3"><WarningCircle size={21} weight="fill" className="mt-0.5 shrink-0 text-[#d44d45]"/><div className="min-w-0"><p className="text-sm font-black text-[#9d302a]">{error.title}</p><p className="mt-1 text-xs leading-relaxed text-[#8e4843]">{error.detail}</p>{error.status&&<p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#a65a53]">HTTP {error.status}{error.diagnostic?.upstreamStatus?` · Cloudflare HTTP ${error.diagnostic.upstreamStatus}`:''}</p>}{error.diagnostic&&<div className="mt-2 rounded-xl border border-[#d44d45]/10 bg-white/70 p-2.5 text-[10px] leading-relaxed text-[#8e4843]"><p>Provider: {error.diagnostic.provider} · Modell: {error.diagnostic.model}</p>{error.diagnostic.providerCode&&<p>Cloudflare-Fehlercode: {error.diagnostic.providerCode}</p>}</div>}</div></div></div>}
      {result&&<section aria-live="polite" className="space-y-3"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-black text-[#24764d]"><CheckCircle size={18} weight="fill"/> Antwort erhalten</div><button type="button" onClick={copyResult} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 text-[10px] font-bold text-black/55 hover:bg-black/[.03]"><Copy size={13}/>{copied?'Kopiert':'JSON kopieren'}</button></div><OutputView result={result}/><div className="flex flex-wrap items-center gap-2 border-t border-black/[.07] pt-3 text-[10px] text-black/40"><span className="rounded-full bg-white px-2.5 py-1 font-bold uppercase">{result.provider}</span><span>{result.model}</span></div></section>}
      <p className="text-center text-[10px] leading-relaxed text-black/30">Testmodus · Noch keine Speicherung oder Veröffentlichung · maximal 10 Anfragen pro Minute</p>
     </div>
    </Dialog.Content>
   </Dialog.Portal>
  </Dialog.Root>
 </>;
}
