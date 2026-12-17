'use client';

import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {useLocale,useTranslations} from 'next-intl';
import {TEMPLATE_FIELD_IDS} from '@/lib/templates/content-fields';
import {adaptTemplateForFormat} from '@/lib/templates/runtime';
import type {RuntimeBrand} from '@/lib/templates/runtime';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowClockwise,CheckCircle,Copy,DotsSixVertical,Image as ImageIcon,MagicWand,Microphone,Newspaper,Paperclip,GearSix,PencilSimple,Sparkle,Trash,WarningCircle,X} from '@phosphor-icons/react';

type RecordingStatus='idle'|'recording'|'transcribing';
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
 const captionOnImage=String(design.caption||'').trim().replace(/\\s+/g,' ').slice(0,120);
 const layers:Array<Record<string,unknown>>=[];
 if(headline)layers.push({id:crypto.randomUUID(),type:'text',fieldKey:TEMPLATE_FIELD_IDS.hook,x:anchorX,y:anchorY,width:76,height:18,rotation:0,zIndex:2,visible:true,locked:false,text:headline,color:textColor,background,fontSize:composition==='campaign'?29:31,fontFamily,fontWeight:900,emoji:'✦'});
 if(subline&&composition!=='minimal')layers.push({id:crypto.randomUUID(),type:'text',fieldKey:TEMPLATE_FIELD_IDS.subline,x:anchorX,y:Math.min(placement.startsWith('bottom')?84:placement==='center'?57:32,anchorY+14),width:68,height:10,rotation:0,zIndex:3,visible:true,locked:false,text:subline,color:textColor,background,fontSize:16,fontFamily,fontWeight:600,emoji:'✦'});
 if(captionOnImage)layers.push({id:crypto.randomUUID(),type:'text',fieldKey:TEMPLATE_FIELD_IDS.caption,x:anchorX,y:Math.min(placement.startsWith('bottom')?91:placement==='center'?68:44,anchorY+26),width:74,height:16,rotation:0,zIndex:4,visible:true,locked:false,text:captionOnImage,color:textColor,background,fontSize:13,fontFamily,fontWeight:500,emoji:'✦'});
 if(cta&&composition==='campaign')layers.push({id:crypto.randomUUID(),type:'cta',fieldKey:TEMPLATE_FIELD_IDS.cta,x:anchorX,y:Math.min(placement.startsWith('bottom')?94:placement==='center'?70:45,anchorY+27),width:Math.min(46,Math.max(26,cta.length*1.35)),height:7,rotation:0,zIndex:4,visible:true,locked:false,text:cta,color:light?'#ffffff':'#171717',background:light?'#171717':'#ffe500',fontSize:14,fontFamily,fontWeight:800,emoji:'✦',shape:'pill'});
 return layers;
}

type SkillId='content-creator'|'platform-adapter'|'creative-critic'|'image-generation';
type ApiResult={skill:SkillId;output:Record<string,unknown>;provider:string;model:string};
type WizardTemplate={id:string;name:string;set_key:'editorial'|'publisher';format:string;document:unknown};
type WizardBrand=RuntimeBrand & {id:string;name:string};
type ApiDiagnostic={provider?:string;model?:string;upstreamStatus?:number|null;providerCode?:string|number|null};
type WikiArticle={headline:string|null;teaser:string|null;body:string|null;author:string|null;publisher:string|null;canonicalUrl:string|null;publishedAt:string|null;updatedAt:string|null;keywords:string[];images:Array<{url:string;mimeType:string|null;width:number|null;height:number|null;photographer:string|null;alt:string|null;caption:string|null;creditLine:string|null;rightsUsageTerms:string|null}>;sourceReferences:Array<{title:string;url:string}>;sections:Array<{heading:string;text:string}>;revisionId:string|null;permanentUrl:string|null;license:string|null;rights:{attributionRequired:boolean|null}};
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
export function AiWizard({canImportWiki=false,templates=[],brands=[]}:{canImportWiki?:boolean;templates?:WizardTemplate[];brands?:WizardBrand[]}){
 const t=useTranslations('aiWizard');
 const locale=useLocale();
 const [open,setOpen]=useState(false);
 const [selectedTemplateId,setSelectedTemplateId]=useState(templates[0]?.id||'');
 const [selectedBrandId,setSelectedBrandId]=useState(brands[0]?.id||'');
 const [selectedFormat,setSelectedFormat]=useState<'portrait'|'square'|'landscape'|'story'>((templates[0]?.format as any)||'portrait');
 const selectedTemplate=templates.find(template=>template.id===selectedTemplateId)||null;
 const selectedBrand=brands.find(brand=>brand.id===selectedBrandId)||null;
 const [wizardExpanded,setWizardExpanded]=useState(false);
 const wizardPointer=useRef<{x:number;y:number;dragged:boolean;startWidth:number}|null>(null);
 const suppressWizardClick=useRef(false);
 const [skill]=useState<SkillId>('content-creator');
 const [input,setInput]=useState('');
 const [visualPrompt,setVisualPrompt]=useState('');
 const [dictationStage,setDictationStage]=useState<'briefing'|'visual'>('briefing');
 const [articleMode,setArticleMode]=useState(false);
 const [sourceInput,setSourceInput]=useState('');
 const [wikiLoading,setWikiLoading]=useState(false);
 const [wikiError,setWikiError]=useState<string|null>(null);
 const [loading,setLoading]=useState(false);
 const [processingStage,setProcessingStage]=useState<ProcessingStage>('preparing');
 const [result,setResult]=useState<ApiResult|null>(null);
 const [error,setError]=useState<{title:string;detail:string;status?:number;diagnostic?:ApiDiagnostic}|null>(null);
 const [copied,setCopied]=useState(false);
 const [recordingStatus,setRecordingStatus]=useState<RecordingStatus>('idle');
 const [recordingSeconds,setRecordingSeconds]=useState(0);
 const [micError,setMicError]=useState<'unsupported'|'permissionDenied'|'startFailed'|null>(null);
 const [micErrorMessage,setMicErrorMessage]=useState<string|null>(null);
 const mediaRecorderRef=useRef<MediaRecorder|null>(null);
 const mediaStreamRef=useRef<MediaStream|null>(null);
 const recordingChunksRef=useRef<Blob[]>([]);
 const recordingTargetRef=useRef<'briefing'|'visual'|null>(null);
 const recordingTimerRef=useRef<number|null>(null);
 const discardRecordingRef=useRef(false);
 const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
 const [filePreviewUrls,setFilePreviewUrls]=useState<string[]>([]);
 const [activeFileIndex,setActiveFileIndex]=useState<number|null>(null);
 const fileInputRef=useRef<HTMLInputElement|null>(null);
 const thumbListRef=useRef<HTMLDivElement|null>(null);
 const thumbDragRef=useRef<{index:number;pointerId:number;startX:number;startY:number;active:boolean;timer:ReturnType<typeof setTimeout>|null}|null>(null);
 const suppressThumbClick=useRef(false);
 useEffect(()=>()=>{
  if(recordingTimerRef.current!==null)window.clearInterval(recordingTimerRef.current);
  const recorder=mediaRecorderRef.current;
  if(recorder){recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null;try{if(recorder.state!=='inactive')recorder.stop();}catch{}}
  mediaStreamRef.current?.getTracks().forEach(track=>track.stop());
  mediaRecorderRef.current=null;
  mediaStreamRef.current=null;
 },[]);
 useEffect(()=>{const urls=selectedFiles.map(file=>URL.createObjectURL(file));setFilePreviewUrls(urls);return()=>urls.forEach(url=>URL.revokeObjectURL(url));},[selectedFiles]);
 async function importWikiSource(){
  if(!sourceInput.trim()||wikiLoading)return;
  setWikiLoading(true);setWikiError(null);reset();
  try{
   const response=await fetch('/api/publisher/import-wiki',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({url:sourceInput.trim()})});
   const data=await response.json().catch(()=>({error:'Ungültige Serverantwort.'}));
   if(!response.ok)throw new Error(typeof data.error==='string'?data.error:'Der Wiki-Artikel konnte nicht importiert werden.');
   const article=data.article as WikiArticle;
   const image=article.images.find(item=>/^https:\/\/upload\.wikimedia\.org\//i.test(item.url));
   let imageNote='';
   if(image){
    try{
     if(selectedFiles.length>=10)throw new Error('Maximal 10 Anhänge pro Beitrag.');
     const imageResponse=await fetch('/api/publisher/import-wiki/image?url='+encodeURIComponent(image.url),{credentials:'same-origin'});
     if(!imageResponse.ok)throw new Error('Bild konnte nicht geladen werden.');
     const blob=await imageResponse.blob();
     const mime=blob.type||image.mimeType||'image/jpeg';
     const extension=mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg';
     const file=new File([blob],(image.alt||'wiki-bild').replace(/[^a-z0-9_-]+/gi,'-').slice(0,70)+'.'+extension,{type:mime});
     if(file.size>10*1024*1024)throw new Error('Bild ist größer als 10 MB.');
     setSelectedFiles(current=>[...current,file]);
     imageNote='\n\nBILDQUELLE: '+image.url+'\nBildnachweis: '+(image.creditLine||image.photographer||'nicht angegeben')+'\nLizenz: '+(image.rightsUsageTerms||article.license||'nicht ermittelt')+'\nBildbeschreibung: '+(image.caption||image.alt||'nicht angegeben');
    }catch(imageError){imageNote='\n\nHINWEIS: Das Bild konnte nicht angehängt werden: '+(imageError instanceof Error?imageError.message:'Unbekannter Bildfehler')+'.';}
   }
   const refs=article.sourceReferences.slice(0,12).map((item,index)=>(index+1)+'. '+item.title+': '+item.url).join('\n');
   const sourceText=['QUELLE: '+(article.headline||'Wiki-Artikel'),'URL: '+(article.permanentUrl||article.canonicalUrl||sourceInput),'Autor: '+(article.author||'nicht angegeben'),'Veröffentlicht: '+(article.publishedAt||'unbekannt'),'Lizenz: '+(article.license||'nicht automatisch ermittelt'),'','ARTIKELTEXT:',(article.body||'').slice(0,6500),refs?'\nVERLINKTE QUELLEN:\n'+refs:'',imageNote].join('\n');
   setInput(('Nutze den folgenden recherchierten Artikel als Quellenmaterial für den angeforderten Content. Trenne gesicherte Fakten von Einordnung und übernimm keine unbelegten Behauptungen. Füge keine Informationen hinzu, die nicht im Material stehen.\n\n'+sourceText).slice(0,7900));
  }catch(error){setWikiError(error instanceof Error?error.message:'Der Wiki-Import ist fehlgeschlagen.');}
  finally{setWikiLoading(false);}
 }
 function reset(){setResult(null);setError(null);}
 function clearRecordingTimer(){
  if(recordingTimerRef.current!==null){window.clearInterval(recordingTimerRef.current);recordingTimerRef.current=null;}
 }
 function releaseRecordingStream(){
  mediaStreamRef.current?.getTracks().forEach(track=>track.stop());
  mediaStreamRef.current=null;
 }
 function resetDictation(){
  discardRecordingRef.current=true;
  clearRecordingTimer();
  const recorder=mediaRecorderRef.current;
  if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;try{recorder.stop();}catch{}}
  mediaRecorderRef.current=null;
  releaseRecordingStream();
  recordingChunksRef.current=[];
  recordingTargetRef.current=null;
  setRecordingStatus('idle');
  setRecordingSeconds(0);
 }
 async function transcribeRecording(blob:Blob,target:'briefing'|'visual'){
  if(discardRecordingRef.current)return;
  setRecordingStatus('transcribing');
  setMicError(null);
  setMicErrorMessage(null);
  const formData=new FormData();
  const extension=blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm';
  formData.set('audio',blob,'recording.'+extension);
  formData.set('language',locale==='en'?'en':'de');
  const controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),60_000);
  try{
   const response=await fetch('/api/ai/transcribe',{method:'POST',credentials:'same-origin',body:formData,signal:controller.signal});
   const data=await response.json().catch(()=>({error:'Die Transkription hat keine gültige Antwort geliefert.'}));
   if(!response.ok)throw new Error(typeof data.error==='string'?data.error:'Die Aufnahme konnte nicht transkribiert werden.');
   const transcript=typeof data.text==='string'?data.text.trim():'';
   if(!transcript)throw new Error(locale==='en'?'No speech was recognized. Please try again.':'Es wurde keine Sprache erkannt. Bitte versuche es erneut.');
   if(target==='briefing')setInput(transcript);else setVisualPrompt(transcript);
   reset();
  }catch(error){
   setMicError('startFailed');
   setMicErrorMessage(error instanceof Error?(error.name==='AbortError'?(locale==='en'?'Transcription timed out. Please try again.':'Die Transkription hat zu lange gedauert. Bitte versuche es erneut.'):error.message):(locale==='en'?'Transcription failed.':'Die Transkription ist fehlgeschlagen.'));
  }finally{
   window.clearTimeout(timeout);
   if(!discardRecordingRef.current)setRecordingStatus('idle');
   setRecordingSeconds(0);
  }
 }
 async function startRecording(){
  if(recordingStatus!=='idle')return;
  setMicError(null);
  setMicErrorMessage(null);
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setMicError('unsupported');return;}
  discardRecordingRef.current=false;
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
   if(!open){stream.getTracks().forEach(track=>track.stop());return;}
   mediaStreamRef.current=stream;
   const candidates=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];
   const mimeType=candidates.find(type=>MediaRecorder.isTypeSupported(type));
   const recorder=mimeType?new MediaRecorder(stream,{mimeType}):new MediaRecorder(stream);
   mediaRecorderRef.current=recorder;
   recordingTargetRef.current=dictationStage;
   recordingChunksRef.current=[];
   recorder.ondataavailable=event=>{if(event.data.size>0)recordingChunksRef.current.push(event.data);};
   recorder.onerror=()=>{
    clearRecordingTimer();releaseRecordingStream();mediaRecorderRef.current=null;
    setRecordingStatus('idle');setMicError('startFailed');
    setMicErrorMessage(locale==='en'?'The recording could not be completed. Please try again.':'Die Aufnahme konnte nicht abgeschlossen werden. Bitte versuche es erneut.');
   };
   recorder.onstop=()=>{
    clearRecordingTimer();
    const recordedType=recorder.mimeType||mimeType?.split(';')[0]||'audio/webm';
    const blob=new Blob(recordingChunksRef.current,{type:recordedType});
    recordingChunksRef.current=[];
    mediaRecorderRef.current=null;
    releaseRecordingStream();
    const target=recordingTargetRef.current;
    recordingTargetRef.current=null;
    if(discardRecordingRef.current)return;
    if(blob.size<1000){
     setRecordingStatus('idle');setMicError('startFailed');
     setMicErrorMessage(locale==='en'?'The recording was too short. Please try again.':'Die Aufnahme war zu kurz. Bitte versuche es erneut.');
     return;
    }
    if(target)void transcribeRecording(blob,target);
   };
   recorder.start(250);
   setRecordingSeconds(0);
   setRecordingStatus('recording');
   const startedAt=Date.now();
   clearRecordingTimer();
   recordingTimerRef.current=window.setInterval(()=>{
    const elapsed=Math.floor((Date.now()-startedAt)/1000);
    setRecordingSeconds(elapsed);
    if(elapsed>=120)stopRecording();
   },500);
  }catch(error){
   releaseRecordingStream();mediaRecorderRef.current=null;setRecordingStatus('idle');
   const denied=error instanceof DOMException&&(error.name==='NotAllowedError'||error.name==='SecurityError');
   setMicError(denied?'permissionDenied':'startFailed');
   setMicErrorMessage(denied?null:(error instanceof Error?error.message:(locale==='en'?'Microphone access failed.':'Mikrofonzugriff fehlgeschlagen.')));
  }
 }
 function stopRecording(){
  const recorder=mediaRecorderRef.current;
  if(!recorder||recorder.state==='inactive')return;
  clearRecordingTimer();
  setRecordingStatus('transcribing');
  try{recorder.stop();}catch{
   releaseRecordingStream();mediaRecorderRef.current=null;setRecordingStatus('idle');
   setMicError('startFailed');setMicErrorMessage(locale==='en'?'The recording could not be stopped.':'Die Aufnahme konnte nicht beendet werden.');
  }
 }
 function toggleRecording(){
  if(recordingStatus==='recording')stopRecording();
  else if(recordingStatus==='idle')void startRecording();
 }
 function selectDictationStage(stage:'briefing'|'visual'){
  if(recordingStatus==='recording')stopRecording();
  setDictationStage(stage);
  setMicError(null);
  setMicErrorMessage(null);
 }
 function removeSelectedFile(index:number){setSelectedFiles(current=>current.filter((_,i)=>i!==index));setActiveFileIndex(null);}
 function reorderSelectedFiles(from:number,to:number){setSelectedFiles(current=>{if(from===to||from<0||to<0||from>=current.length||to>=current.length)return current;const next=[...current];const [item]=next.splice(from,1);next.splice(to,0,item);return next;});setActiveFileIndex(active=>active===null?null:active===from?to:from<active&&to>=active?active-1:from>active&&to<=active?active+1:active);}
 function beginThumbPointer(event:React.PointerEvent<HTMLDivElement>,index:number){if(event.pointerType==='mouse')return;const drag={index,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,active:false,timer:null as ReturnType<typeof setTimeout>|null};thumbDragRef.current=drag;drag.timer=setTimeout(()=>{if(thumbDragRef.current!==drag)return;drag.active=true;suppressThumbClick.current=true;if(navigator.vibrate)navigator.vibrate(12);},380);}
 function moveThumbPointer(event:React.PointerEvent<HTMLDivElement>){const drag=thumbDragRef.current;if(!drag||drag.pointerId!==event.pointerId)return;if(!drag.active){const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;if(Math.abs(dy)>12){if(drag.timer)clearTimeout(drag.timer);thumbDragRef.current=null;return;}if(Math.abs(dx)>7){if(drag.timer)clearTimeout(drag.timer);suppressThumbClick.current=true;return;}return;}event.preventDefault();const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('[data-thumb-index]');if(!target)return;const to=Number(target.dataset.thumbIndex);if(Number.isInteger(to)&&to!==drag.index){reorderSelectedFiles(drag.index,to);drag.index=to;}}
 function endThumbPointer(event:React.PointerEvent<HTMLDivElement>){const drag=thumbDragRef.current;if(!drag||drag.pointerId!==event.pointerId)return;if(drag.timer)clearTimeout(drag.timer);if(drag.active||suppressThumbClick.current){suppressThumbClick.current=true;window.setTimeout(()=>{suppressThumbClick.current=false;},100);}thumbDragRef.current=null;}
 function beginMouseThumbDrag(event:React.DragEvent<HTMLDivElement>,index:number){event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',String(index));}
 function dropMouseThumb(event:React.DragEvent<HTMLDivElement>,to:number){event.preventDefault();const from=Number(event.dataTransfer.getData('text/plain'));if(Number.isInteger(from))reorderSelectedFiles(from,to);}
  const activePrompt=skill==='image-generation'?input.trim():dictationStage==='briefing'?input.trim():visualPrompt.trim();
  const imagePrompt=skill==='image-generation'?input.trim():skill==='content-creator'&&dictationStage==='visual'?visualPrompt.trim():'';
  const imageIntent=skill==='image-generation'||(skill==='content-creator'&&dictationStage==='visual'&&Boolean(imagePrompt));
 async function run(){
  if(!activePrompt||loading)return;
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
    if(selectedFiles.length){setProcessingStage('uploading');}
    for(const file of selectedFiles){
     if(file.type.startsWith('video/')||/\.(mp4|mov)$/i.test(file.name)){
      if(selectedFiles.length!==1)throw new Error('Ein Video kann nicht mit Fotos kombiniert werden.');
      const extension=file.name.toLowerCase().split('.').pop()||'';
      const mimeType=['video/mp4','video/quicktime'].includes(file.type)?file.type:extension==='mov'?'video/quicktime':extension==='mp4'?'video/mp4':'';
      if(!mimeType)throw new Error('Bitte MP4 oder MOV verwenden.');
      if(file.size<1||file.size>200*1024*1024)throw new Error('Das Video darf maximal 200 MB groß sein.');
      const objectUrl=URL.createObjectURL(file);
      try{
       const meta=await new Promise<{width:number;height:number;duration:number}>((resolve,reject)=>{const video=document.createElement('video');video.preload='metadata';video.onloadedmetadata=()=>resolve({width:video.videoWidth,height:video.videoHeight,duration:video.duration});video.onerror=()=>reject(new Error('Videodaten konnten nicht gelesen werden.'));video.src=objectUrl;});
       if(!meta.width||!meta.height||meta.width>12000||meta.height>12000||!Number.isFinite(meta.duration)||meta.duration<=0||meta.duration>900)throw new Error('Das Video muss gültige Maße haben und darf maximal 15 Minuten lang sein.');
       const prepared=await fetch('/api/media/upload-url',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({workspaceId:draft.workspaceId,contentPieceId:draft.id,contentType:mimeType,byteSize:file.size})});
       const upload=await prepared.json();if(!prepared.ok)throw new Error(upload.error||'Video-Upload konnte nicht vorbereitet werden.');
       const put=await fetch(upload.uploadUrl,{method:'PUT',headers:{'Content-Type':mimeType},body:file});if(!put.ok)throw new Error('Das Video konnte nicht übertragen werden.');
       const completed=await fetch('/api/media/complete',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({workspaceId:draft.workspaceId,contentPieceId:draft.id,assetId:upload.assetId,storagePath:upload.storagePath,mimeType,byteSize:file.size,width:meta.width,height:meta.height,durationMs:Math.round(meta.duration*1000),title:file.name.replace(/\.(mp4|mov)$/i,'')})});
       const result=await completed.json();if(!completed.ok)throw new Error(result.error||'Video konnte nicht gespeichert werden.');
      }finally{URL.revokeObjectURL(objectUrl);}
      continue;
     }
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
   const response=await fetch('/api/ai/generate',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:controller.signal,body:JSON.stringify({skill:skill==='image-generation'?'content-creator':skill,input:activePrompt,contentPieceId:draft?.id,imageAssetIds:elements.map(element=>String(element.assetId)),context:{language:locale==='en'?'en':'de',platforms:['instagram','facebook','linkedin']}})});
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
    const format=(selectedTemplate?selectedFormat:formats.includes(String(design.format))?String(design.format):'portrait') as 'portrait'|'square'|'landscape'|'story';
    const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
    const [width,height]=dimensions[format];
    elements.push({id:imageData.asset.id,assetId:imageData.asset.id,type:'image',x:0,y:0,width:imageData.asset.width||width,height:imageData.asset.height||height,scale:1,rotation:0,adjustments:{brightness:100,contrast:100,saturation:100,warmth:0,vignette:0,preset:'original'},zIndex:1});
    const mappedOutput={...design,...output,hook:output.hook||design.headline,eyebrow:output.eyebrow||design.eyebrow,subline:output.subline||design.subline};
    const adaptation=selectedTemplate?adaptTemplateForFormat(selectedTemplate.document,mappedOutput,selectedBrand,format):null;
    const layers=(adaptation?.layers||createDesignLayers(design,output,width)) as any[];
    if(adaptation&&elements[0])elements[0].focalPoint=adaptation.photoFocalPoint;
    const canvasDocument={version:3,format,mode:'single',width,height,elements,layers,...(selectedTemplate?{templateId:selectedTemplate.id,templateVersion:Number((selectedTemplate.document as any)?.version)||1,adaptationWarnings:adaptation?.warnings||[]}:{}),brandId:selectedBrandId||null};
    setProcessingStage('saving');
    setProcessingStage('saving');
   const saved=await fetch('/api/ai/draft',{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:draft.id,canvasDocument,brandId:selectedBrandId||null,title:String(output.hook||activePrompt).slice(0,160)||'KI-Entwurf',hook:String(output.hook||'').slice(0,500),caption:String(output.caption||'').slice(0,10000),cta:String(output.cta||'').slice(0,500),hashtags:Array.isArray(output.hashtags)?output.hashtags:[]})});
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
   const format=(selectedTemplate?selectedFormat:formats.includes(String(design.format))?String(design.format):'portrait') as 'portrait'|'square'|'landscape'|'story';
   const dimensions:Record<string,[number,number]>={portrait:[1080,1350],square:[1080,1080],landscape:[1920,1080],story:[1080,1920]};
   const [width,height]=dimensions[format];
   const headline=String(design.headline||output.hook||'').trim().slice(0,52);
   const mappedOutput={...design,...output,hook:output.hook||design.headline,eyebrow:output.eyebrow||design.eyebrow,subline:output.subline||design.subline};
    const adaptation=selectedTemplate?adaptTemplateForFormat(selectedTemplate.document,mappedOutput,selectedBrand,format):null;
    const layers=(adaptation?.layers||createDesignLayers(design,output,width)) as any[];
   if(!draft)throw new Error('Der Entwurf konnte nicht vorbereitet werden.');
   const treatment=String(design.imageTreatment||'original');
   const adjustments=treatment==='warm'?{brightness:103,contrast:104,saturation:112,warmth:18,vignette:0,preset:'warm'}:treatment==='pop'?{brightness:104,contrast:116,saturation:132,warmth:0,vignette:0,preset:'pop'}:treatment==='mono'?{brightness:102,contrast:112,saturation:0,warmth:0,vignette:0,preset:'mono'}:treatment==='film'?{brightness:98,contrast:108,saturation:82,warmth:10,vignette:28,preset:'film'}:{brightness:100,contrast:100,saturation:100,warmth:0,vignette:0,preset:'original'};
   for(const element of elements)element.adjustments=adjustments;
   if(adaptation&&elements[0])elements[0].focalPoint=adaptation.photoFocalPoint;
   const canvasDocument={version:3,format,mode:elements.length>1?'carousel':'single',width,height,elements,layers,...(selectedTemplate?{templateId:selectedTemplate.id,templateVersion:Number((selectedTemplate.document as any)?.version)||1,adaptationWarnings:adaptation?.warnings||[]}:{}),brandId:selectedBrandId||null};
   const saved=await fetch('/api/ai/draft',{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:draft.id,canvasDocument,brandId:selectedBrandId||null,title:headline||'KI-Entwurf',hook:String(output.hook||headline).slice(0,500),caption:String(output.caption||'').slice(0,10000),cta:String(output.cta||'').slice(0,500),hashtags:Array.isArray(output.hashtags)?output.hashtags:[]})});
   const savedData=await saved.json().catch(()=>({error:'Design konnte nicht gespeichert werden.'}));
   if(!saved.ok)throw new Error(savedData.error||'Das Design konnte nicht gespeichert werden.');
   setProcessingStage('opening');
   window.location.assign('/workspace/studio?id='+encodeURIComponent(draft.id));
  }catch(err){
   const aborted=err instanceof Error&&err.name==='AbortError';
   setError({title:aborted?'Die Anfrage dauert zu lange.':'Der Entwurf konnte nicht erstellt werden.',detail:aborted?'Nach 120 Sekunden wurde abgebrochen. Prüfe den KI-Anbieter und versuche es erneut.':err instanceof Error?err.message:'Unbekannter Netzwerkfehler.'});
  }finally{window.clearTimeout(timeout);setLoading(false);}
 }
 function handleWizardPointerDown(event:React.PointerEvent<HTMLButtonElement>){
  if(event.button!==0&&event.pointerType==='mouse')return;
  const button=event.currentTarget;
  wizardPointer.current={x:event.clientX,y:event.clientY,dragged:false,startWidth:button.getBoundingClientRect().width};
  suppressWizardClick.current=false;
  button.style.transition='none';
  button.setPointerCapture(event.pointerId);
 }
 function handleWizardPointerMove(event:React.PointerEvent<HTMLButtonElement>){
  const start=wizardPointer.current;if(!start)return;
  const dx=event.clientX-start.x,dy=event.clientY-start.y;
  if(Math.abs(dx)>7||Math.abs(dy)>12)start.dragged=true;
  if(!start.dragged||Math.abs(dx)<Math.abs(dy))return;
  const pull=Math.max(-42,Math.min(112,-dx));
  const resistance=pull>0?pull*.86:pull*.72;
  event.currentTarget.style.width=Math.max(48,start.startWidth+resistance)+'px';
  event.currentTarget.style.transform=pull>0?'translateX(-1px) scaleX(1.015)':'translateX(0) scaleX(.985)';
 }
 function finishWizardPointer(event?:React.PointerEvent<HTMLButtonElement>){
  const start=wizardPointer.current;wizardPointer.current=null;
  if(start?.dragged){
   suppressWizardClick.current=true;
   if(event){event.preventDefault();event.stopPropagation();}
   const delta=start.x-(event?.clientX??start.x);
   setWizardExpanded(delta>42?true:delta< -42?false:wizardExpanded);
  }
  if(event){
   event.currentTarget.style.transition='';
   event.currentTarget.style.width='';
   event.currentTarget.style.transform='';
  }
 }
 function handleWizardPointerUp(event:React.PointerEvent<HTMLButtonElement>){finishWizardPointer(event);}
async function copyResult(){
  if(!result)return;
  await navigator.clipboard.writeText(JSON.stringify(result.output,null,2));
  setCopied(true);window.setTimeout(()=>setCopied(false),1800);
 }
 return <>
  {typeof document!=='undefined'&&createPortal(<button type="button" onClick={()=>{if(suppressWizardClick.current){suppressWizardClick.current=false;return;}setOpen(true);}} onPointerDown={handleWizardPointerDown} onPointerMove={handleWizardPointerMove} onPointerUp={handleWizardPointerUp} onPointerCancel={()=>finishWizardPointer()} aria-label="re4ct Wizard öffnen; nach links ziehen zum Ausklappen" title="Ziehen oder antippen" style={{width:wizardExpanded?165:68}} className="fixed bottom-[calc(22px+env(safe-area-inset-bottom))] right-[-8px] z-[60] inline-flex h-[70px] items-center justify-start gap-2.5 overflow-hidden rounded-l-[22px] rounded-r-none border border-r-0 border-white/60 bg-[#171717] py-2.5 pl-3 pr-3.5 text-sm font-black text-white shadow-[0_12px_35px_rgba(20,16,10,.24)] transition-[width,transform,background-color] duration-300 [transition-timing-function:cubic-bezier(.2,.85,.25,1)] hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]">
   <span className="relative grid size-[45px] shrink-0 place-items-center rounded-[14px] bg-[#ffe500] text-[#171717] transition-transform duration-500 [transition-timing-function:cubic-bezier(.18,1.55,.38,1)]" style={{transform:wizardExpanded?'rotate(-15deg) scale(1.08)':'rotate(0deg)'}}><MagicWand size={26} weight="fill" className="animate-[wizard-wand_2.8s_ease-in-out_infinite] motion-reduce:animate-none"/><Sparkle size={15} weight="fill" className="absolute -right-1.5 -top-1.5 text-[#ff2e93] animate-[wizard-spark_1.8s_ease-in-out_infinite] motion-reduce:animate-none"/></span>
   <span className={'whitespace-nowrap transition-all duration-200 '+(wizardExpanded?'translate-x-0 opacity-100':'-translate-x-2 opacity-0')}>Wizard</span>
   <style jsx>{`@keyframes wizard-wand{0%,82%,100%{transform:rotate(0) scale(1)}88%{transform:rotate(-13deg) scale(1.08)}94%{transform:rotate(7deg) scale(1.02)}}@keyframes wizard-spark{0%,100%{opacity:.35;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(35deg)}}`}</style>
  </button>,document.body)}
  <Dialog.Root open={open} onOpenChange={next=>{if(!next)resetDictation();setOpen(next);}}>
   <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#171717]/45 backdrop-blur-sm"/>
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] flex max-h-[min(88dvh,820px)] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] border border-white/70 bg-[#f9f8f4] shadow-[0_28px_100px_rgba(0,0,0,.28)] focus:outline-none sm:rounded-[32px]">
     <div className="relative shrink-0 overflow-hidden border-b border-white/10 bg-[#171717] px-5 py-3.5 text-white sm:px-7 sm:py-4"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 size-48 rounded-full bg-[#ff2e93]/25 blur-3xl"/><div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#ffe500] via-[#ff2e93] to-transparent"/><div className="relative flex items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-3.5"><div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[.07] p-1.5 shadow-[0_6px_22px_rgba(0,0,0,.2)] sm:size-12"><img src="/brand/react-logo-icon.webp" alt="" className="size-full object-contain"/></div><div className="min-w-0"><Dialog.Title className="text-base font-black uppercase tracking-[.12em] sm:text-lg sm:tracking-[.16em]">RE4CT AI WIZARD</Dialog.Title><div aria-hidden="true" className="mt-1.5 flex items-center gap-1.5"><span className="h-1 w-7 rounded-full bg-[#ffe500]"/><span className="h-1 w-3 rounded-full bg-[#ff2e93]"/><span className="h-1 w-1 rounded-full bg-white/30"/></div></div></div><Dialog.Close asChild><button type="button" aria-label="Schließen" className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.07] text-white/70 transition hover:border-white/30 hover:bg-white/15 hover:text-white sm:size-10"><X size={18}/></button></Dialog.Close></div></div>
     <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
      {canImportWiki&&articleMode&&<div className="block">
       <label htmlFor="ai-wizard-source" className="sr-only">MediaWiki-Quelle</label>
       <div className="flex h-12 overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[3px_3px_0_#171717] transition focus-within:-translate-y-0.5 focus-within:shadow-[4px_4px_0_#171717]">
        <input id="ai-wizard-source" type="url" inputMode="url" autoComplete="url" value={sourceInput} onChange={event=>{setSourceInput(event.target.value);setWikiError(null);if(error||result)reset();}} placeholder="Artikel-URL einfügen …" className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-sm font-medium outline-none ring-0 placeholder:text-black/35 focus:outline-none focus:ring-0"/>
        <button type="button" onClick={importWikiSource} disabled={wikiLoading||!sourceInput.trim()} aria-label={wikiLoading?'Artikel wird importiert':'Artikel importieren'} title={wikiLoading?'Artikel wird importiert':'Artikel importieren'} className="flex h-full w-12 shrink-0 items-center justify-center border-l-2 border-[#171717] bg-[#ffe500] text-[#171717] transition hover:bg-[#ffdc00] active:translate-y-0.5 disabled:cursor-wait disabled:opacity-70">{wikiLoading?<ArrowClockwise size={20} className="animate-spin"/>:<GearSix size={20} weight="bold"/>}</button>
       </div>
       {wikiError&&<p role="alert" className="mt-2 text-xs font-semibold text-[#a3332d]">{wikiError}</p>}
      </div>}
      <div className="block">
       <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[10px] font-black uppercase tracking-[.15em] text-black/40">{dictationStage==='briefing'?(locale==='en'?'Post':'Dein Post'):(locale==='en'?'Image description':'Bildbeschreibung')}</span>
       </div>
       <textarea value={dictationStage==='briefing'?input:visualPrompt} onChange={e=>{if(dictationStage==='briefing')setInput(e.target.value);else setVisualPrompt(e.target.value);if(error||result)reset();}} rows={4} maxLength={dictationStage==='briefing'?8000:3000} placeholder={dictationStage==='briefing'?t('briefingPlaceholder'):t('visualPromptPlaceholder')} className="h-36 w-full resize-none rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93]/60 focus:ring-4 focus:ring-[#ff2e93]/10"/>
       {recordingStatus==='recording'&&<p role="status" aria-live="polite" className="mt-2 text-center text-[11px] font-semibold text-[#8a7100]">{locale==='en'?'Recording … '+recordingSeconds+'s':'Aufnahme läuft … '+recordingSeconds+' s'}</p>}
        {recordingStatus==='transcribing'&&<p role="status" aria-live="polite" className="mt-2 text-center text-[11px] font-semibold text-[#8a7100]">{locale==='en'?'Transcribing recording …':'Aufnahme wird transkribiert …'}</p>}
      </div>
        {(templates.length>0||brands.length>0)&&<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
       {templates.length>0&&<label className="block text-[10px] font-black uppercase tracking-[.12em] text-black/45">Abyss-Layout
        <select value={selectedTemplateId} onChange={event=>{const next=templates.find(item=>item.id===event.target.value);setSelectedTemplateId(event.target.value);if(next&&['portrait','square','landscape','story'].includes(next.format))setSelectedFormat(next.format as 'portrait'|'square'|'landscape'|'story');}} className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-xs font-bold text-[#171717] outline-none focus:border-[#ff2e93]">
         {templates.map(template=><option key={template.id} value={template.id}>{template.set_key==='publisher'?'Publisher':'Editorial'} · {template.name}</option>)}
        </select>
        {selectedTemplate&&<span className="mt-1 block text-[10px] font-medium normal-case tracking-normal text-black/40">{selectedTemplate.format} · {Array.isArray((selectedTemplate.document as any)?.layers)?(selectedTemplate.document as any).layers.length:0} Ebenen · wird im Content Studio weiterbearbeitbar geöffnet</span>}
       </label>}
       {selectedTemplate&&<label className="block text-[10px] font-black uppercase tracking-[.12em] text-black/45">Zielformat
        <select value={selectedFormat} onChange={event=>setSelectedFormat(event.target.value as 'portrait'|'square'|'landscape'|'story')} className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-xs font-bold text-[#171717] outline-none focus:border-[#ff2e93]">
         <option value="portrait">Hochformat · 4:5</option><option value="square">Quadrat · 1:1</option><option value="landscape">Querformat · 16:9</option><option value="story">Story · 9:16</option>
        </select><span className="mt-1 block text-[10px] font-medium normal-case tracking-normal text-black/40">Layout, Abstände und Schrift werden automatisch angepasst.</span>
       </label>}
       {brands.length>0&&<label className="block text-[10px] font-black uppercase tracking-[.12em] text-black/45">Brand Kit
        <select value={selectedBrandId} onChange={event=>setSelectedBrandId(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-xs font-bold text-[#171717] outline-none focus:border-[#ff2e93]">
         <option value="">Ohne Brand Kit</option>{brands.map(brand=><option key={brand.id} value={brand.id}>{brand.name}</option>)}
        </select>
       </label>}
      </div>}
      {selectedFiles.length>0&&<div className="w-full min-w-0"><div ref={thumbListRef} onPointerMove={moveThumbPointer} onPointerUp={endThumbPointer} onPointerCancel={endThumbPointer} className="flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-1 py-1" style={{touchAction:'pan-y',scrollbarWidth:'thin'}}>{selectedFiles.map((file,index)=><div key={file.name+file.lastModified+file.size+index} data-thumb-index={index} draggable onDragStart={e=>beginMouseThumbDrag(e,index)} onDragOver={e=>e.preventDefault()} onDrop={e=>dropMouseThumb(e,index)} onPointerDown={e=>beginThumbPointer(e,index)} onContextMenu={e=>e.preventDefault()} className={'relative size-[68px] min-w-[68px] shrink-0 select-none overflow-visible rounded-xl border-2 bg-white transition '+(activeFileIndex===index?'border-[#ff2e93] shadow-[0_0_0_2px_rgba(255,46,147,.12)]':'border-transparent')}><button type="button" onClick={()=>{if(suppressThumbClick.current){suppressThumbClick.current=false;return;}setActiveFileIndex(activeFileIndex===index?null:index);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActiveFileIndex(activeFileIndex===index?null:index);}}} aria-label={locale==='en'?'Select media '+(index+1):'Medium '+(index+1)+' auswählen'} className="size-full overflow-hidden rounded-[9px] bg-white">{file.type.startsWith("video/")||/\.(mp4|mov)$/i.test(file.name)?<video src={filePreviewUrls[index]} muted playsInline preload="metadata" className="pointer-events-none size-full object-cover"/>:<img src={filePreviewUrls[index]} alt={file.name} draggable={false} className="pointer-events-none size-full object-cover"/>}<span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">{index+1}</span><span className="absolute left-1 top-1 rounded bg-white/90 p-1 text-black/50"><DotsSixVertical size={12}/></span></button>{activeFileIndex===index&&<button type="button" aria-label={locale==='en'?'Remove image':'Bild entfernen'} onClick={()=>removeSelectedFile(index)} className="absolute -right-2 -top-2 z-10 grid size-6 place-items-center rounded-full border-2 border-white bg-[#e53935] text-white shadow-md"><Trash size={12} weight="bold"/></button>}</div>)}</div></div>}
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4 sm:gap-5">
         <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,.mp4,.mov" multiple className="sr-only" onChange={event=>{const files=Array.from(event.target.files||[]),videos=files.filter(file=>file.type.startsWith("video/")||/\.(mp4|mov)$/i.test(file.name));if(videos.length){if(videos.length!==1||files.length!==1||selectedFiles.length){setMicError("startFailed");setMicErrorMessage(locale==="en"?"Choose either one video or up to ten photos.":"Bitte entweder ein Video oder bis zu zehn Fotos auswählen.");event.target.value="";return;}setSelectedFiles([videos[0]]);}else if(selectedFiles.some(file=>file.type.startsWith("video/"))){setMicError("startFailed");setMicErrorMessage(locale==="en"?"A video cannot be combined with photos.":"Ein Video kann nicht mit Fotos kombiniert werden.");}else setSelectedFiles(current=>[...current,...files].slice(0,10));event.target.value="";}}/>
         <button type="button" aria-label="Fotos und Videos hinzufügen" onClick={()=>fileInputRef.current?.click()} disabled={selectedFiles.length>=10} className="grid size-16 shrink-0 place-items-center rounded-full border border-[#171717]/10 bg-[#ffe500] text-[#171717] shadow-[0_8px_22px_rgba(20,16,10,.14)] transition hover:-translate-y-1 hover:rotate-[-5deg] hover:shadow-[0_12px_26px_rgba(20,16,10,.2)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffe500]"><Paperclip size={25} weight="bold"/></button>
         <button type="button" aria-label={recordingStatus==='transcribing'?(locale==='en'?'Transcribing recording':'Aufnahme wird transkribiert'):recordingStatus==='recording'?(locale==='en'?'Finish recording':'Aufnahme beenden'):dictationStage==='briefing'?t('microphoneBriefingStart'):t('microphoneVisualStart')} aria-pressed={recordingStatus==='recording'} onClick={toggleRecording} disabled={recordingStatus==='transcribing'} className={'relative grid size-28 touch-manipulation select-none place-items-center rounded-full '+(recordingStatus==='recording'?'bg-[#ff2e93] scale-105':'bg-[#171717]')+' text-white shadow-[0_12px_30px_rgba(20,16,10,.18)] transition-colors duration-300 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93] '+(recordingStatus==='transcribing'?' cursor-wait opacity-80':' hover:scale-[1.03]')}>
          {recordingStatus==='recording'&&<svg aria-hidden="true" viewBox="0 0 112 112" className="pointer-events-none absolute inset-0 size-full">{Array.from({length:12},(_,i)=><circle key={i} cx="56" cy="5" r="2" fill="#ffe500" opacity={recordingSeconds%12>i?1:.12} transform={`rotate(${i*30} 56 56)`}/>)}</svg>}
          {recordingStatus==='recording'&&<span className="absolute inset-2 flex items-center justify-center gap-[3px]" aria-hidden="true">{Array.from({length:13},(_,i)=><span key={i} className="w-[3px] rounded-full bg-white/80 animate-pulse" style={{height:(9+((i*7)%19))+'px',animationDelay:(i*55)+'ms',animationDuration:(420+(i%4)*110)+'ms'}}/>)}</span>}
          <span className="relative z-10">{recordingStatus==='transcribing'?<ArrowClockwise size={30} className="animate-spin"/>:<Microphone size={recordingStatus==='recording'?30:36} weight="fill"/>}</span>
          {recordingStatus==='idle'&&<span className="absolute bottom-4 right-4 grid size-7 place-items-center rounded-full border-2 border-[#171717] bg-[#ffe500] text-[#171717]">{dictationStage==='briefing'?<PencilSimple size={14} weight="bold"/>:<ImageIcon size={14} weight="bold"/>}</span>}
         </button>
         <button type="button" aria-label="KI generieren" onClick={run} disabled={loading||!(dictationStage==='briefing'?input.trim():visualPrompt.trim())} className="relative grid size-16 shrink-0 place-items-center rounded-full bg-[#ff2e93] text-white shadow-[0_8px_24px_rgba(255,46,147,.28)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]"><span aria-hidden="true" className="absolute inset-[-5px] rounded-full border-2 border-[#ff2e93]/45 animate-ping [animation-duration:2.2s]"/><Sparkle size={27} weight="fill" className={loading?'animate-spin':'animate-pulse'}/></button>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-[#171717] bg-[#171717] p-1.5 shadow-[0_6px_18px_rgba(20,16,10,.16)]" role="group" aria-label={locale==='en'?'Choose input type':'Eingabeart wählen'}>
         <button type="button" aria-pressed={dictationStage==='briefing'&&!articleMode} onClick={()=>{setArticleMode(false);selectDictationStage('briefing');}} className={'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-black transition '+(dictationStage==='briefing'&&!articleMode?'bg-[#ffe500] text-[#171717] shadow-sm':'text-white/65 hover:text-white')}><PencilSimple size={15} weight="bold"/>Post</button>
         <button type="button" aria-pressed={dictationStage==='visual'&&!articleMode} onClick={()=>{setArticleMode(false);selectDictationStage('visual');}} className={'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-black transition '+(dictationStage==='visual'&&!articleMode?'bg-[#ffe500] text-[#171717] shadow-sm':'text-white/65 hover:text-white')}><ImageIcon size={15} weight="bold"/>Bild</button>
         {canImportWiki&&<button type="button" aria-pressed={articleMode} onClick={()=>{setArticleMode(true);setDictationStage('briefing');setMicError(null);setMicErrorMessage(null);}} className={'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-black transition '+(articleMode?'bg-[#ffe500] text-[#171717] shadow-sm':'text-white/65 hover:text-white')}><Newspaper size={15} weight="bold"/>Artikel</button>}
        </div>
        {micError==='unsupported'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphoneUnsupported')}</p>}
        {micError==='permissionDenied'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphonePermissionDenied')}</p>}
        {micError==='startFailed'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{micErrorMessage||t('microphoneStartFailed')}</p>}

       </div>
      {loading&&<div role="status" aria-live="polite" aria-atomic="true" className="rounded-2xl border border-[#ff2e93]/15 bg-[#fff0f7] p-4"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-white text-[#e9167b]"><Sparkle size={19} weight="fill" className="animate-pulse"/></span><div><p className="text-xs font-black">{t('progressTitle')}</p><p className="mt-0.5 text-sm font-semibold text-[#171717]">{t(`progress${processingStage[0].toUpperCase()+processingStage.slice(1)}` as 'progressPreparing'|'progressUploading'|'progressWriting'|'progressImage'|'progressSaving'|'progressOpening')}</p><p className="mt-0.5 text-[11px] text-black/50">{t(`progress${processingStage[0].toUpperCase()+processingStage.slice(1)}Time` as 'progressPreparingTime'|'progressUploadingTime'|'progressWritingTime'|'progressImageTime'|'progressSavingTime'|'progressOpeningTime')}</p></div></div><span className="shrink-0 text-xs font-black tabular-nums text-[#df176f]">{{preparing:8,uploading:20,writing:45,image:72,saving:90,opening:98}[processingStage]}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-gradient-to-r from-[#ff2e93] to-[#ff8cbe] transition-[width] duration-700 ease-out" style={{width:({preparing:8,uploading:20,writing:45,image:72,saving:90,opening:98}[processingStage])+'%'}}/></div><div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-black/35"><span className={processingStage==='preparing'?'font-bold text-[#df176f]':''}>{t('progressStepPrepare')}</span><span className={processingStage==='writing'?'font-bold text-[#df176f]':''}>{t('progressStepText')}</span>{imageIntent&&<span className={processingStage==='image'?'font-bold text-[#df176f]':''}>{t('progressStepImage')}</span>}<span className={processingStage==='saving'?'font-bold text-[#df176f]':''}>{t('progressStepSave')}</span></div></div>}
      {error&&<div role="alert" className="rounded-2xl border border-[#e45c54]/25 bg-[#fff1ef] p-4"><div className="flex items-start gap-3"><WarningCircle size={21} weight="fill" className="mt-0.5 shrink-0 text-[#d44d45]"/><div className="min-w-0"><p className="text-sm font-black text-[#9d302a]">{error.title}</p><p className="mt-1 text-xs leading-relaxed text-[#8e4843]">{error.detail}</p>{error.status&&<p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#a65a53]">HTTP {error.status}{error.diagnostic?.upstreamStatus?` · Cloudflare HTTP ${error.diagnostic.upstreamStatus}`:''}</p>}{error.diagnostic&&<div className="mt-2 rounded-xl border border-[#d44d45]/10 bg-white/70 p-2.5 text-[10px] leading-relaxed text-[#8e4843]"><p>Provider: {error.diagnostic.provider} · Modell: {error.diagnostic.model}</p>{error.diagnostic.providerCode&&<p>Cloudflare-Fehlercode: {error.diagnostic.providerCode}</p>}</div>}</div></div></div>}
      {result&&<section aria-live="polite" className="space-y-3"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-black text-[#24764d]"><CheckCircle size={18} weight="fill"/> Antwort erhalten</div><button type="button" onClick={copyResult} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 text-[10px] font-bold text-black/55 hover:bg-black/[.03]"><Copy size={13}/>{copied?'Kopiert':'JSON kopieren'}</button></div><OutputView result={result}/><div className="flex flex-wrap items-center gap-2 border-t border-black/[.07] pt-3 text-[10px] text-black/40"><span className="rounded-full bg-white px-2.5 py-1 font-bold uppercase">{result.provider}</span><span>{result.model}</span></div></section>}
     </div>
    </Dialog.Content>
   </Dialog.Portal>
  </Dialog.Root>
 </>;
}
