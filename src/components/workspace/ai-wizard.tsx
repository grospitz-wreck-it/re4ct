'use client';

import {useEffect,useRef,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowClockwise,CheckCircle,Copy,DotsSixVertical,Image as ImageIcon,MagicWand,Microphone,Paperclip,PencilSimple,Sparkle,Trash,WarningCircle,X} from '@phosphor-icons/react';

type SpeechRecognitionLike = {
 continuous:boolean; interimResults:boolean; lang:string;
 onresult:((event:{resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>} )=>void)|null;
 onstart:(()=>void)|null; onaudiostart?:(()=>void)|null; onspeechstart?:(()=>void)|null; onaudioend?:(()=>void)|null; onsoundstart?:(()=>void)|null; onsoundend?:(()=>void)|null; onspeechend?:(()=>void)|null; onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null;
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
 const [skill]=useState<SkillId>('content-creator');
 const [input,setInput]=useState('');
 const [visualPrompt,setVisualPrompt]=useState('');
 const [dictationStage,setDictationStage]=useState<'briefing'|'visual'>('briefing');
 const [loading,setLoading]=useState(false);
 const [processingStage,setProcessingStage]=useState<ProcessingStage>('preparing');
 const [result,setResult]=useState<ApiResult|null>(null);
 const [error,setError]=useState<{title:string;detail:string;status?:number;diagnostic?:ApiDiagnostic}|null>(null);
 const [copied,setCopied]=useState(false);
 const [listening,setListening]=useState(false);
 const [finishRequested,setFinishRequested]=useState(false);
 const [cooldownRemaining,setCooldownRemaining]=useState(0);
 const finishRequestedRef=useRef(false);
 const cooldownDeadlineRef=useRef(0);
 const cooldownIntervalRef=useRef<number|null>(null);
 const ttsFinishedRef=useRef(false);
 const [micPermission,setMicPermission]=useState<MicPermission>('unknown');
 const [micError,setMicError]=useState<'unsupported'|'permissionDenied'|'startFailed'|null>(null);
 const [micErrorCode,setMicErrorCode]=useState<string|null>(null);
 // TEMPORARY diagnostics: last speech events, shown under the microphone. Remove once dictation is verified on iOS.
 const [micDebug,setMicDebug]=useState('');
 const micDebugRef=useRef<string[]>([]);
 // TEMPORARY experiment switch: tap the grey trace line to cycle the variant. One variable per test.
 // stop = current behaviour | abort = abort() instead of stop() | delay = start >=3 s after the previous end
 // gum = open/release the microphone via getUserMedia before start | single = continuous=false
 // ctx = activate and close a silent AudioContext before start
 const MIC_MODES=['stop','abort','delay','gum','single','ctx'] as const;
 const [micMode,setMicMode]=useState<typeof MIC_MODES[number]>('stop');
 const micModeRef=useRef<typeof MIC_MODES[number]>('stop');
 const lastEndRef=useRef(0);
 const startTokenRef=useRef(0);
 const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
 const [filePreviewUrls,setFilePreviewUrls]=useState<string[]>([]);
 const [activeFileIndex,setActiveFileIndex]=useState<number|null>(null);
 const fileInputRef=useRef<HTMLInputElement|null>(null);
 const thumbListRef=useRef<HTMLDivElement|null>(null);
 const thumbDragRef=useRef<{index:number;pointerId:number;startX:number;startY:number;active:boolean;timer:ReturnType<typeof setTimeout>|null}|null>(null);
 const suppressThumbClick=useRef(false);
 // One reusable recognizer per wizard opening. iOS/WebKit releases it asynchronously after stop().
 const recognitionRef=useRef<SpeechRecognitionLike|null>(null);
 const dictationRef=useRef<{target:'briefing'|'visual';text:string}|null>(null);
 const pendingDictationRef=useRef<{target:'briefing'|'visual';lang:string}|null>(null);
 const recognitionPhaseRef=useRef<'idle'|'starting'|'active'|'stopping'>('idle');
 useEffect(()=>()=>{startTokenRef.current+=1;pendingDictationRef.current=null;const old=recognitionRef.current;recognitionRef.current=null;dictationRef.current=null;recognitionPhaseRef.current='idle';if(old){old.onresult=null;old.onerror=null;old.onend=null;old.onstart=null;old.onaudiostart=null;old.onspeechstart=null;old.onaudioend=null;old.onsoundstart=null;old.onsoundend=null;old.onspeechend=null;try{old.abort();}catch{}}},[]);
 useEffect(()=>{const urls=selectedFiles.map(file=>URL.createObjectURL(file));setFilePreviewUrls(urls);return()=>urls.forEach(url=>URL.revokeObjectURL(url));},[selectedFiles]);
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
 function cycleMicMode(){const next=MIC_MODES[(MIC_MODES.indexOf(micModeRef.current)+1)%MIC_MODES.length];micModeRef.current=next;setMicMode(next);micDebugRef.current=[];setMicDebug('');}
 function dbg(tag:string){micDebugRef.current=[...micDebugRef.current,tag].slice(-26);setMicDebug(micDebugRef.current.join(' '));}
 function clearPendingDictation(){pendingDictationRef.current=null;}
 function clearCooldown(){
  if(cooldownIntervalRef.current){window.clearInterval(cooldownIntervalRef.current);cooldownIntervalRef.current=null;}
  cooldownDeadlineRef.current=0;
  setCooldownRemaining(0);
  setFinishRequested(false);
  finishRequestedRef.current=false;
  ttsFinishedRef.current=false;
 }
 function startCaptureTimer(){
  if(cooldownIntervalRef.current)window.clearInterval(cooldownIntervalRef.current);
  cooldownDeadlineRef.current=Date.now()+12000;
  setCooldownRemaining(12);
  cooldownIntervalRef.current=window.setInterval(()=>{
   const remaining=Math.max(0,Math.ceil((cooldownDeadlineRef.current-Date.now())/1000));
   setCooldownRemaining(remaining);
   if(remaining===0){
    if(cooldownIntervalRef.current){window.clearInterval(cooldownIntervalRef.current);cooldownIntervalRef.current=null;}
    if(recognitionPhaseRef.current!=='idle'&&!finishRequestedRef.current)requestNaturalEnd();
    else if(finishRequestedRef.current&&ttsFinishedRef.current)clearCooldown();
   }
  },100);
 }
 function resetDictation(){
  startTokenRef.current+=1;
  clearPendingDictation();
  clearCooldown();
  const old=recognitionRef.current;
  recognitionRef.current=null;
  dictationRef.current=null;
  recognitionPhaseRef.current='idle';
  setListening(false);
  dbg('reset');
  if(old){old.onresult=null;old.onerror=null;old.onend=null;old.onstart=null;old.onaudiostart=null;old.onspeechstart=null;old.onaudioend=null;old.onsoundstart=null;old.onsoundend=null;old.onspeechend=null;try{old.abort();}catch{}}
 }
 function finishCooldownIfReady(){
  if(cooldownRemaining<=0&&ttsFinishedRef.current){
   clearCooldown();
   setListening(false);
  }
 }
 function requestNaturalEnd(){
  if(finishRequestedRef.current||recognitionPhaseRef.current==='idle')return;
  clearPendingDictation();
  finishRequestedRef.current=true;
  ttsFinishedRef.current=false;
  setFinishRequested(true);
  setListening(false);
  if(!cooldownDeadlineRef.current)startCaptureTimer();
  dbg('finish-requested');
  // Prime speech synthesis directly in the tap gesture without audible output.
  if('speechSynthesis' in window){
   try{window.speechSynthesis.cancel();const unlock=new SpeechSynthesisUtterance(' ');unlock.lang=locale==='en'?'en-US':'de-DE';window.speechSynthesis.speak(unlock);}catch{}
  }
 }
 function selectDictationStage(stage:'briefing'|'visual'){
  // Keep the active session bound to its original field; wait for onend before another start.
  clearPendingDictation();
  if(recognitionPhaseRef.current==='starting'||recognitionPhaseRef.current==='active'){requestNaturalEnd();return;}
  if(finishRequestedRef.current)return;
  setDictationStage(stage);
  setMicError(null);
  setMicErrorCode(null);
 }
 function runRecognition(target:'briefing'|'visual',lang:string){
  let recognition=recognitionRef.current;
  if(!recognition){
   const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!Recognition){setMicError('unsupported');return;}
   recognition=new Recognition();
   recognition.onresult=(event)=>{
    const session=dictationRef.current;
    if(!session){dbg('R-orphan');return;}
    let text='';
    let finals=0;
    for(let i=0;i<event.results.length;i++){
     const transcript=event.results[i][0]?.transcript?.trim()||'';
     if(event.results[i].isFinal)finals++;
     if(transcript)text=[text,transcript].filter(Boolean).join(' ');
    }
    dbg('R'+event.results.length+'/f'+finals);
    session.text=text;
    if(text){if(session.target==='briefing')setInput(text);else setVisualPrompt(text);}
   };
   recognition.onerror=(event)=>{
    dbg('E:'+event.error);
    recognitionPhaseRef.current='stopping';
    setListening(false);
    if(event.error==='not-allowed'||event.error==='service-not-allowed'){
     setMicPermission('denied');
     setMicError('permissionDenied');
    }else if(event.error!=='aborted'){
     console.warn('[AI Wizard] SpeechRecognition error:',event.error);
     setMicErrorCode(event.error);
     setMicError('startFailed');
    }
   };
   recognition.onstart=()=>{recognitionPhaseRef.current='active';dbg('start');};
   recognition.onaudiostart=()=>dbg('audio');
   recognition.onaudioend=()=>dbg('audio-end');
   recognition.onsoundstart=()=>dbg('sound');
   recognition.onsoundend=()=>dbg('sound-end');
   recognition.onspeechend=()=>dbg('speech-end');
   recognition.onspeechstart=()=>dbg('speech');
   recognition.onend=()=>{
    dbg('end-natural');
    lastEndRef.current=Date.now();
    if(recognitionRef.current!==recognition)return;
    dictationRef.current=null;
    recognitionPhaseRef.current='idle';
    const pending=pendingDictationRef.current;
    if(!finishRequestedRef.current&&!pending){
     finishRequestedRef.current=true;
     setFinishRequested(true);
    }
    if(finishRequestedRef.current){
     clearPendingDictation();
     const complete=()=>{
      ttsFinishedRef.current=true;
      const remaining=Math.max(0,Math.ceil((cooldownDeadlineRef.current-Date.now())/1000));
      setCooldownRemaining(remaining);
      if(remaining===0)clearCooldown();
     };
     if('speechSynthesis' in window){
      try{
       const utterance=new SpeechSynthesisUtterance(locale==='en'?'Recording finished.':'Aufnahme beendet.');
       utterance.lang=locale==='en'?'en-US':'de-DE';
       utterance.rate=1.15;
       utterance.onend=complete;
       utterance.onerror=complete;
       window.speechSynthesis.speak(utterance);
      }catch{complete();}
     }else complete();
     return;
    }
    setListening(false);
    if(pending){clearPendingDictation();runRecognition(pending.target,pending.lang);}
   };
   recognitionRef.current=recognition;
  }
  if(recognitionPhaseRef.current!=='idle'){
   pendingDictationRef.current={target,lang};
   dbg('wait');
   setListening(true);
   return;
  }
  const mode=micModeRef.current;
  recognition.lang=lang;
  recognition.continuous=false;
  recognition.interimResults=true;
  dictationRef.current={target,text:''};
  recognitionPhaseRef.current='starting';
  setMicError(null);
  setMicErrorCode(null);
  const token=++startTokenRef.current;
  const doStart=()=>{
   if(token!==startTokenRef.current){
    // stopped or reset while waiting for the experiment step
    dictationRef.current=null;
    recognitionPhaseRef.current='idle';
    setListening(false);
    return;
   }
   try{
    dbg('go-'+target+(mode==='stop'?'':'-'+mode));
    startCaptureTimer();
    recognition.start();
    setListening(true);
   }catch(error){
    dictationRef.current=null;
    recognitionPhaseRef.current='idle';
    recognitionRef.current=null;
    clearCooldown();
    setListening(false);
    console.warn('[AI Wizard] SpeechRecognition could not start:',error);
    setMicErrorCode(error instanceof Error?error.name:'start');
    setMicError('startFailed');
   }
  };
  if(mode==='delay'){
   const wait=Math.max(0,3000-(Date.now()-lastEndRef.current));
   if(wait>0){dbg('wait'+Math.round(wait/100)/10+'s');setListening(true);setTimeout(doStart,wait);return;}
  }
  if(mode==='gum'&&navigator.mediaDevices?.getUserMedia){
   setListening(true);
   dbg('gum');
   navigator.mediaDevices.getUserMedia({audio:true})
    .then(stream=>{stream.getTracks().forEach(track=>track.stop());dbg('gum-ok');doStart();})
    .catch(error=>{dbg('gum-err:'+(error instanceof Error?error.name:'?'));doStart();});
   return;
  }
  if(mode==='ctx'){
   const AudioContextClass=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
   if(AudioContextClass){
    try{
     setListening(true);
     const context=new AudioContextClass();
     dbg('ctx-'+context.state);
     const oscillator=context.createOscillator();
     const gain=context.createGain();
     gain.gain.value=0;
     oscillator.connect(gain);
     gain.connect(context.destination);
     oscillator.start();
     oscillator.stop(context.currentTime+0.12);
     context.resume().catch(()=>undefined).finally(()=>{
      setTimeout(()=>{context.close().catch(()=>undefined).finally(()=>{dbg('ctx-closed');doStart();});},250);
     });
     return;
    }catch{
     dbg('ctx-err');
    }
   }
  }
  doStart();
 }
 function startDictation(){
  if(listening||finishRequestedRef.current)return;
  if(!window.SpeechRecognition&&!window.webkitSpeechRecognition){setMicError('unsupported');return;}
  const lang=locale==='en'?'en-US':'de-DE';
  if(recognitionPhaseRef.current!=='idle'){
   pendingDictationRef.current={target:dictationStage,lang};
   dbg('wait');
   setMicError(null);
   setListening(true);
   return;
  }
  runRecognition(dictationStage,lang);
 }
 function toggleDictation(){
  if(finishRequestedRef.current)return;
  if(listening)requestNaturalEnd();
  else startDictation();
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
   const response=await fetch('/api/ai/generate',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:controller.signal,body:JSON.stringify({skill:skill==='image-generation'?'content-creator':skill,input:activePrompt,contentPieceId:draft?.id,imageAssetIds:elements.map(element=>String(element.assetId)),context:{language:locale==='en'?'en':'de',platforms:['instagram','facebook']}})});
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
   const saved=await fetch('/api/ai/draft',{method:'PATCH',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:draft.id,canvasDocument,title:String(output.hook||activePrompt).slice(0,160)||'KI-Entwurf',hook:String(output.hook||'').slice(0,500),caption:String(output.caption||'').slice(0,10000),cta:String(output.cta||'').slice(0,500),hashtags:Array.isArray(output.hashtags)?output.hashtags:[]})});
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
  <style jsx global>{`@keyframes wizardCooldown{from{stroke-dasharray:1 4;stroke-dashoffset:0}to{stroke-dasharray:1 4;stroke-dashoffset:420}}`}</style>
  <Dialog.Root open={open} onOpenChange={next=>{if(!next)resetDictation();setOpen(next);}}>
   <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#171717]/45 backdrop-blur-sm"/>
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] flex max-h-[min(88dvh,820px)] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[28px] border border-white/70 bg-[#f9f8f4] shadow-[0_28px_100px_rgba(0,0,0,.28)] focus:outline-none sm:rounded-[32px]">
     <div className="relative shrink-0 overflow-hidden border-b border-white/10 bg-[#171717] px-5 py-3.5 text-white sm:px-7 sm:py-4"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 size-48 rounded-full bg-[#ff2e93]/25 blur-3xl"/><div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#ffe500] via-[#ff2e93] to-transparent"/><div className="relative flex items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-3.5"><div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[.07] p-1.5 shadow-[0_6px_22px_rgba(0,0,0,.2)] sm:size-12"><img src="/brand/react-logo-icon.webp" alt="" className="size-full object-contain"/></div><div className="min-w-0"><Dialog.Title className="text-base font-black uppercase tracking-[.12em] sm:text-lg sm:tracking-[.16em]">RE4CT AI WIZARD</Dialog.Title><div aria-hidden="true" className="mt-1.5 flex items-center gap-1.5"><span className="h-1 w-7 rounded-full bg-[#ffe500]"/><span className="h-1 w-3 rounded-full bg-[#ff2e93]"/><span className="h-1 w-1 rounded-full bg-white/30"/></div></div></div><Dialog.Close asChild><button type="button" aria-label="Schließen" className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.07] text-white/70 transition hover:border-white/30 hover:bg-white/15 hover:text-white sm:size-10"><X size={18}/></button></Dialog.Close></div></div>
     <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
      <div className="block">
       <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[10px] font-black uppercase tracking-[.15em] text-black/40">{dictationStage==='briefing'?(locale==='en'?'Post':'Dein Post'):(locale==='en'?'Image description':'Bildbeschreibung')}</span>
       </div>
       <textarea value={dictationStage==='briefing'?input:visualPrompt} onChange={e=>{if(dictationStage==='briefing')setInput(e.target.value);else setVisualPrompt(e.target.value);if(error||result)reset();}} rows={4} maxLength={dictationStage==='briefing'?8000:3000} placeholder={dictationStage==='briefing'?t('briefingPlaceholder'):t('visualPromptPlaceholder')} className="h-36 w-full resize-none rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93]/60 focus:ring-4 focus:ring-[#ff2e93]/10"/>
       {finishRequested&&<p role="status" aria-live="polite" className="mt-2 text-center text-[11px] font-semibold text-[#8a7100]">{locale==='en'?'Finishing recording … '+cooldownRemaining+'s':'Aufnahme wird beendet … '+cooldownRemaining+' s'}</p>}
      </div>
        {selectedFiles.length>0&&<div className="w-full min-w-0"><div ref={thumbListRef} onPointerMove={moveThumbPointer} onPointerUp={endThumbPointer} onPointerCancel={endThumbPointer} className="flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-1 py-1" style={{touchAction:'pan-y',scrollbarWidth:'thin'}}>{selectedFiles.map((file,index)=><div key={file.name+file.lastModified+file.size+index} data-thumb-index={index} draggable onDragStart={e=>beginMouseThumbDrag(e,index)} onDragOver={e=>e.preventDefault()} onDrop={e=>dropMouseThumb(e,index)} onPointerDown={e=>beginThumbPointer(e,index)} onContextMenu={e=>e.preventDefault()} className={'relative size-[68px] min-w-[68px] shrink-0 select-none overflow-visible rounded-xl border-2 bg-white transition '+(activeFileIndex===index?'border-[#ff2e93] shadow-[0_0_0_2px_rgba(255,46,147,.12)]':'border-transparent')}><button type="button" onClick={()=>{if(suppressThumbClick.current){suppressThumbClick.current=false;return;}setActiveFileIndex(activeFileIndex===index?null:index);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActiveFileIndex(activeFileIndex===index?null:index);}}} aria-label={locale==='en'?'Select image '+(index+1):'Bild '+(index+1)+' auswählen'} className="size-full overflow-hidden rounded-[9px] bg-white"><img src={filePreviewUrls[index]} alt={file.name} draggable={false} className="pointer-events-none size-full object-cover"/><span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">{index+1}</span><span className="absolute left-1 top-1 rounded bg-white/90 p-1 text-black/50"><DotsSixVertical size={12}/></span></button>{activeFileIndex===index&&<button type="button" aria-label={locale==='en'?'Remove image':'Bild entfernen'} onClick={()=>removeSelectedFile(index)} className="absolute -right-2 -top-2 z-10 grid size-6 place-items-center rounded-full border-2 border-white bg-[#e53935] text-white shadow-md"><Trash size={12} weight="bold"/></button>}</div>)}</div></div>}
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4 sm:gap-5">
         <input ref={fileInputRef} type="file" accept="image/*" multiple className="sr-only" onChange={event=>{const files=Array.from(event.target.files||[]);setSelectedFiles(current=>[...current,...files].slice(0,10));event.target.value="";}}/>
         <button type="button" aria-label="Fotos hinzufügen" onClick={()=>fileInputRef.current?.click()} disabled={selectedFiles.length>=10} className="grid size-16 shrink-0 place-items-center rounded-full border border-[#171717]/10 bg-[#ffe500] text-[#171717] shadow-[0_8px_22px_rgba(20,16,10,.14)] transition hover:-translate-y-1 hover:rotate-[-5deg] hover:shadow-[0_12px_26px_rgba(20,16,10,.2)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffe500]"><Paperclip size={25} weight="bold"/></button>
         <button type="button" aria-label={finishRequested?(locale==='en'?'Finishing recording':'Aufnahme wird beendet'):listening?(locale==='en'?'Finish recording':'Aufnahme beenden'):dictationStage==='briefing'?t('microphoneBriefingStart'):t('microphoneVisualStart')} aria-pressed={listening||finishRequested} aria-disabled={finishRequested} onClick={toggleDictation} disabled={finishRequested} className={'relative grid size-28 touch-manipulation select-none place-items-center rounded-full '+(listening?'bg-[#ff2e93] scale-105':'bg-[#171717]')+' text-white shadow-[0_12px_30px_rgba(20,16,10,.18)] transition-colors duration-300 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93] '+(finishRequested?' cursor-not-allowed':' hover:scale-[1.03]')}>
          {(listening||finishRequested)&&<svg aria-hidden="true" viewBox="0 0 112 112" className="pointer-events-none absolute inset-0 size-full -rotate-90"><circle cx="56" cy="56" r="51" fill="none" stroke="#ffe500" strokeOpacity=".10" strokeWidth="2.5" strokeDasharray="1 4"/><circle cx="56" cy="56" r="51" fill="none" stroke="#ffe500" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 4" style={{animation:'wizardCooldown 12s linear forwards'}}/></svg>}
          {listening&&!finishRequested&&<span className="absolute inset-2 flex items-center justify-center gap-[3px]" aria-hidden="true">{Array.from({length:13},(_,i)=><span key={i} className="w-[3px] rounded-full bg-white/80 animate-pulse" style={{height:(9+((i*7)%19))+'px',animationDelay:(i*55)+'ms',animationDuration:(420+(i%4)*110)+'ms'}}/>)}</span>}
          <span className={'relative z-10 transition-opacity duration-500 '+(finishRequested?'opacity-0':'opacity-100')}><Microphone size={listening?30:36} weight="fill"/></span>
          {!listening&&!finishRequested&&<span className="absolute bottom-4 right-4 grid size-7 place-items-center rounded-full border-2 border-[#171717] bg-[#ffe500] text-[#171717]">{dictationStage==='briefing'?<PencilSimple size={14} weight="bold"/>:<ImageIcon size={14} weight="bold"/>}</span>}
         </button>
         <button type="button" aria-label="KI generieren" onClick={run} disabled={loading||!(dictationStage==='briefing'?input.trim():visualPrompt.trim())} className="relative grid size-16 shrink-0 place-items-center rounded-full bg-[#ff2e93] text-white shadow-[0_8px_24px_rgba(255,46,147,.28)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff2e93]"><span aria-hidden="true" className="absolute inset-[-5px] rounded-full border-2 border-[#ff2e93]/45 animate-ping [animation-duration:2.2s]"/><Sparkle size={27} weight="fill" className={loading?'animate-spin':'animate-pulse'}/></button>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-[#171717] bg-[#171717] p-1.5 shadow-[0_6px_18px_rgba(20,16,10,.16)]" role="group" aria-label={locale==='en'?'Choose input type':'Eingabeart wählen'}>
         <button type="button" aria-pressed={dictationStage==='briefing'} onClick={()=>selectDictationStage('briefing')} className={'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-black transition '+(dictationStage==='briefing'?'bg-[#ffe500] text-[#171717] shadow-sm':'text-white/65 hover:text-white')}><PencilSimple size={15} weight="bold"/>Post</button>
         <button type="button" aria-pressed={dictationStage==='visual'} onClick={()=>selectDictationStage('visual')} className={'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-black transition '+(dictationStage==='visual'?'bg-[#ffe500] text-[#171717] shadow-sm':'text-white/65 hover:text-white')}><ImageIcon size={15} weight="bold"/>Bild</button>
        </div>
        <button type="button" onClick={cycleMicMode} className="mx-auto block max-w-full text-center text-[10px] text-black/35">{'['+micMode+'] '+(micDebug||'tap to change test mode')}</button>
        {micError==='unsupported'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphoneUnsupported')}</p>}
        {micError==='permissionDenied'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphonePermissionDenied')}</p>}
        {micError==='startFailed'&&<p role="alert" className="text-center text-[11px] text-[#b43b35]">{t('microphoneStartFailed')}{micErrorCode&&' ('+micErrorCode+')'}</p>}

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
