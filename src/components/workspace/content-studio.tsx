'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useTranslations} from 'next-intl';
import {useFormStatus} from 'react-dom';
import {Link} from '@/i18n/navigation';
import {ArrowUpRight,CaretDown,CalendarBlank,Check,CheckCircle,DeviceMobile,FacebookLogo,FloppyDisk,Hash,Image as ImageIcon,InstagramLogo,LinkedinLogo,MagicWand,Plus,SlidersHorizontal,Sparkle,Trash,ArrowLeft,ArrowRight,DotsSixVertical,ArchiveBoxIcon,Sticker,ShieldCheck,ArrowCounterClockwise,ClockCountdown,ArrowClockwise,X,Images} from '@phosphor-icons/react';
import {archiveDraftContentPieceInline,deleteDraftContentPieceInline,restoreDraftContentPiece,saveContentPiece} from '@/app/[locale]/workspace/studio/actions';
import {createClient} from '@/lib/supabase/client';
import {CanvasEffectsPanel,CanvasLayer,ImageAdjustments,DEFAULT_ADJUSTMENTS} from './canvas-effects-panel';
import './content-studio.css';

type Brand={id:string;name:string;primary_color:string;secondary_color:string;accent_color:string;background_color:string;logo_url:string|null;heading_font:string;body_font:string};
type Account={id:string;account_type:'facebook_page'|'instagram_professional'|'linkedin_member';name:string;username:string|null;is_enabled:boolean};
type Media={id:string;url:string;mimeType:string;byteSize:number;width:number;height:number;durationMs?:number|null;scale:number;rotation:number;x:number;y:number;adjustments?:ImageAdjustments};
type Piece={id:string;title:string;brand_id:string|null;hook:string;caption:string;cta:string;hashtags:string[];status:string;scheduled_at?:string|null;canvas_document?:any};
type PostFormat='portrait'|'square'|'landscape'|'story';
const FORMAT_CONFIG:Record<PostFormat,{label:string;sub:string;width:number;height:number;ratio:string}>={portrait:{label:'4:5',sub:'Feed',width:1080,height:1350,ratio:'4 / 5'},square:{label:'1:1',sub:'Quadrat',width:1080,height:1080,ratio:'1 / 1'},landscape:{label:'16:9',sub:'Quer',width:1920,height:1080,ratio:'16 / 9'},story:{label:'9:16',sub:'Story',width:1080,height:1920,ratio:'9 / 16'}};
type Recent={id:string;title:string;status:string;updated_at:string;caption:string;deleted_at?:string};

function FormatWheel({value,onChange,disabled}:{value:PostFormat;onChange:(format:PostFormat)=>void;disabled:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 const settleTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const formats:PostFormat[]=['portrait','square','landscape','story'];
 const current=formats.indexOf(value);
 useEffect(()=>{
  const el=ref.current;
  if(!el)return;
  const target=current*44;
  if(Math.abs(el.scrollTop-target)>2)el.scrollTo({top:target,behavior:'smooth'});
 },[current]);
 useEffect(()=>()=>{if(settleTimer.current)clearTimeout(settleTimer.current);},[]);
 function settleSelection(){
  if(settleTimer.current)clearTimeout(settleTimer.current);
  settleTimer.current=setTimeout(()=>{
   const el=ref.current;
   if(!el)return;
   const index=Math.max(0,Math.min(formats.length-1,Math.round(el.scrollTop/44)));
   if(formats[index]!==value)onChange(formats[index]);
  },150);
 }
 return <div className="studio-wheel relative h-[92px] min-w-0 max-w-[190px] flex-1 overflow-hidden rounded-xl border-[3px] border-[#171717] bg-[#ffe500] shadow-[3px_3px_0_#171717]" aria-label="Format auswählen">
  
  <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-5 bg-gradient-to-b from-[#ffe500] to-transparent"/>
  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-5 bg-gradient-to-t from-[#ffe500] to-transparent"/>
  <div ref={ref} onScroll={settleSelection} className="h-full touch-pan-y snap-y snap-mandatory overflow-y-auto overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{paddingTop:22,paddingBottom:22,WebkitOverflowScrolling:'touch'}}>
   {formats.map((key,index)=><button key={key} type="button" disabled={disabled} onClick={()=>{onChange(key);ref.current?.scrollTo({top:index*44,behavior:'smooth'});}} className={'relative grid h-11 w-full snap-center grid-cols-[24px_1fr_20px] items-center gap-1 px-2 transition-colors '+(key===value?'z-20 font-black text-[#171717]':'font-bold text-black/55 hover:text-black/90')} aria-pressed={key===value}>
    <span className="flex items-center justify-center text-[#171717]">{key==='portrait'?<ImageIcon size={20} weight="fill"/>:key==='square'?<CheckCircle size={20} weight="fill"/>:key==='landscape'?<SlidersHorizontal size={20} weight="bold"/>:<DeviceMobile size={20} weight="fill"/>}</span>
    <span className="whitespace-nowrap text-center text-sm">{FORMAT_CONFIG[key].label} <span className="font-semibold opacity-70">· {FORMAT_CONFIG[key].sub}</span></span>
    {key===value?<Check size={18} weight="bold" className="justify-self-center text-[#ff2e93]"/>:<span aria-hidden="true"/>}
    {index<formats.length-1&&<span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[23%] right-[23%] border-b border-dotted border-black/30"/>}
   </button>)}
  </div>
 </div>;
}

const field='w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-black/25 focus:border-[#ff2e93] focus:ring-4 focus:ring-[#ff2e93]/10 disabled:opacity-50';
const label='mb-2 block text-[13px] font-bold text-black/55';
function localDateValue(value:string){const d=new Date(value);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function localTimeValue(value:string){const d=new Date(value);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
const todayLocal=()=>localDateValue(new Date().toISOString());
function rgbaHex(hex:string,opacity=100){const match=/^#?([0-9a-f]{6})$/i.exec(hex);if(!match)return hex;const value=parseInt(match[1],16);return 'rgba('+(value>>16)+','+((value>>8)&255)+','+(value&255)+','+(Math.max(0,Math.min(100,opacity))/100)+')';}
function SaveButton({mobile=false,disabled=false,scheduled=false,preparing=false}:{mobile?:boolean;disabled?:boolean;scheduled?:boolean;preparing?:boolean}){const t=useTranslations('studio'),{pending}=useFormStatus();return <button type="submit" form="content-form" name="submit_intent" value={scheduled?'schedule':'draft'} disabled={disabled||pending||preparing} className={mobile?'flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff2e93] text-sm font-black text-white shadow-lg disabled:opacity-50':'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#ff2e93] px-4 text-xs font-black text-white shadow-sm disabled:opacity-50'}>{preparing?<><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"/>{t('preparingImage')}</>:pending?<><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"/>{t('saving')}</>:<><FloppyDisk size={mobile?17:16}/>{scheduled?t('schedulePost'):mobile?t('saveDraft'):t('save')}</>}</button>}
function SwipeDraftCard({item,canEdit}:{item:Recent;canEdit:boolean}) {
 const t=useTranslations('studio');
 const [mode,setMode]=useState<'delete'|'archive'|null>(null);
 const [visible,setVisible]=useState(true);
 const [pending,setPending]=useState(false);
 const [actionError,setActionError]=useState('');
 const start=useRef<{x:number;y:number}|null>(null);
 const suppressClick=useRef(false);
 async function runAction(action:'delete'|'archive'){
  if(pending||!canEdit)return;
  setPending(true);setActionError('');
  try{
   const result=action==='delete'?await deleteDraftContentPieceInline(item.id):await archiveDraftContentPieceInline(item.id);
   if(result.ok){setVisible(false);return;}
   setActionError(action==='delete'?t('deleteFailed'):t('archiveFailed'));
  }catch{setActionError(action==='delete'?t('deleteFailed'):t('archiveFailed'));}
  finally{setPending(false);}
 }
 if(!visible)return null;
 return <article className="comic-card relative overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[5px_5px_0_#171717]">
  <div className="absolute inset-y-0 left-0 w-[112px] bg-[#e63232] sm:hidden">
   <button type="button" onClick={()=>void runAction('delete')} disabled={!canEdit||pending} className="flex h-full w-full flex-col items-center justify-center gap-1 text-white disabled:opacity-50"><Trash size={22} weight="bold"/><span className="text-xs font-black">{t('trash')}</span></button>
  </div>
  <div className="absolute inset-y-0 right-0 w-[112px] bg-[#f4d43b] sm:hidden">
   <button type="button" onClick={()=>void runAction('archive')} disabled={!canEdit||pending} className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#27220b] disabled:opacity-50"><ArchiveBoxIcon size={22} weight="bold"/><span className="text-xs font-black">{t('archive')}</span></button>
  </div>
  <div className="relative min-h-full bg-[#fffefa] transition-transform duration-150 ease-out touch-pan-y" style={{transform:mode==='delete'?'translateX(112px)':mode==='archive'?'translateX(-112px)':'translateX(0)',opacity:pending?.65:1}} onPointerDown={e=>{if(e.pointerType==='mouse')return;start.current={x:e.clientX,y:e.clientY};suppressClick.current=false;}} onPointerUp={e=>{if(e.pointerType==='mouse'||!start.current)return;const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y;start.current=null;if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)*1.15){suppressClick.current=true;setMode(dx>0?'delete':'archive');}}} onPointerCancel={()=>{start.current=null;}}>
   <Link href={'/workspace/studio?id='+item.id} onClick={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false;return;}if(mode){e.preventDefault();e.stopPropagation();setMode(null);}}} className="block rounded-[14px] p-4 transition-[transform,background-color] duration-150 ease-out active:scale-[.985] active:bg-[#fff0f7] active:shadow-inner motion-reduce:transition-none sm:pr-24"><div className="flex justify-between"><span className="rounded-full bg-[#f3f1ec] px-2.5 py-1 text-xs font-bold text-black/45">{t('draft')}</span><ArrowUpRight size={15}/></div><p className="mt-3 truncate text-xs font-black">{item.title}</p><p className="mt-1 line-clamp-2 min-h-8 text-xs leading-5 text-black/50">{item.caption||'Noch kein Text'}</p><p className="mt-3 text-xs text-black/30">{new Date(item.updated_at).toLocaleDateString('de-DE')}</p></Link>
   <div className="absolute right-3 top-3 hidden items-center gap-1.5 sm:flex">
    <button type="button" onClick={()=>void runAction('archive')} disabled={!canEdit||pending} title={t('archive')} aria-label={t('archive')} className="grid size-9 place-items-center rounded-xl bg-[#ffe500] text-[#171717] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40"><ArchiveBoxIcon size={18} weight="bold"/></button>
    <button type="button" onClick={()=>void runAction('delete')} disabled={!canEdit||pending} title={t('trash')} aria-label={t('trash')} className="grid size-9 place-items-center rounded-xl bg-[#e63232] text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40"><Trash size={18} weight="bold"/></button>
   </div>
  </div>
  {actionError&&<p role="alert" className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">{actionError}</p>}
 </article>;
}
const accountName=(a:Account)=>a.account_type==='instagram_professional'?'@'+(a.username||a.name):a.name;
function recommendedCarouselFormat(targetIds:string[],accounts:Account[]):PostFormat{const selected=accounts.filter(account=>targetIds.includes(account.id));const hasFacebook=selected.some(account=>account.account_type==='facebook_page');const hasInstagram=selected.some(account=>account.account_type==='instagram_professional');return hasFacebook?'square':hasInstagram?'portrait':'portrait';}
export function ContentStudio({workspaceName,workspaceId,brands,accounts,recent,trash,initialPiece,initialMedia,initialTargetIds,initialScheduledAt,canEdit,saved,deleted,error}:{workspaceId:string;workspaceName:string;brands:Brand[];accounts:Account[];recent:Recent[];trash:Recent[];initialPiece:Piece|null;initialMedia:Media[];initialTargetIds:string[];initialScheduledAt:string|null;canEdit:boolean;saved:boolean;deleted:boolean;error?:string}){
 const t=useTranslations('studio');
 const sheetPointer=useRef<{startY:number;startedAt:number}|null>(null);
 const [pieceId,setPieceId]=useState(initialPiece?.id||''),[title,setTitle]=useState(initialPiece?.title||'Neuer Beitrag'),[caption,setCaption]=useState(initialPiece?.caption||''),[hashtags,setHashtags]=useState((initialPiece?.hashtags||[]).map(t=>'#'+t).join(' '));
 const [editingImage,setEditingImage]=useState(false),[effectsOpen,setEffectsOpen]=useState(false),[panelMode,setPanelMode]=useState<'effects'|'layers'>('effects'),[sheetOffset,setSheetOffset]=useState(0),[sheetDragging,setSheetDragging]=useState(false),[layers,setLayers]=useState<CanvasLayer[]>(initialPiece?.canvas_document?.layers||[]),[selectedLayer,setSelectedLayer]=useState<string|null>(null),[studioTab,setStudioTab]=useState<'canvas'|'content'|'publish'>('canvas'),[selectedTarget,setSelectedTarget]=useState<'image'|string>('image'),[history,setHistory]=useState<{media:Media[];layers:CanvasLayer[]}[]>([]),[future,setFuture]=useState<{media:Media[];layers:CanvasLayer[]}[]>([]),[format,setFormat]=useState<PostFormat>((initialPiece?.canvas_document?.format as PostFormat)||recommendedCarouselFormat(initialTargetIds,accounts)),[formatCustomized,setFormatCustomized]=useState(Boolean(initialPiece?.canvas_document?.format)),[postMode,setPostMode]=useState<'single'|'carousel'>(initialPiece?.canvas_document?.mode==='carousel'||initialMedia.length>1?'carousel':'single');
 const [brandId,setBrandId]=useState(initialPiece?.brand_id||brands[0]?.id||''),[targets,setTargets]=useState<string[]>(initialTargetIds),[scheduledAt,setScheduledAt]=useState(initialScheduledAt||''),[preview,setPreview]=useState<'instagram'|'facebook'|'linkedin'>('instagram'),[media,setMedia]=useState<Media[]>(initialMedia.filter(item=>!['video/mp4','video/quicktime'].includes(item.mimeType))),[videoAsset,setVideoAsset]=useState<Media|null>(initialMedia.find(item=>['video/mp4','video/quicktime'].includes(item.mimeType))||null),[active,setActive]=useState(0),[uploading,setUploading]=useState(false),[message,setMessage]=useState(''),[preparingRender,setPreparingRender]=useState(false);
 const [activeTemplate,setActiveTemplate]=useState<string|null>(initialPiece?.canvas_document?.templateId||null);
 const scheduleInputRef=useRef<HTMLInputElement>(null),intentInputRef=useRef<HTMLInputElement>(null),assetPicker=useRef<HTMLInputElement>(null),formRef=useRef<HTMLFormElement>(null),publicationInputRef=useRef<HTMLInputElement>(null),previewCanvasRef=useRef<HTMLDivElement>(null),preparedSubmit=useRef(false);
 const captionInput=useRef<HTMLTextAreaElement>(null),slideListRef=useRef<HTMLDivElement>(null),slideDrag=useRef<{index:number;pointerId:number;startX:number;startY:number;startScrollLeft:number;active:boolean;timer:ReturnType<typeof setTimeout>|null}|null>(null),suppressSlideClick=useRef(false);

 const pointers=useRef<Map<number,{x:number;y:number}>>(new Map());
 const gesture=useRef<{mode:'drag'|'transform';startX:number;startY:number;originX:number;originY:number;distance:number;angle:number;scale:number;rotation:number}|null>(null);
 const layerGesture=useRef<{id:string;pointerId:number;mode:'move'|'resize'|'rotate';startX:number;startY:number;startAngle:number;rotation:number;x:number;y:number;width:number;height:number}|null>(null);
 const gestureCheckpoint=useRef(false);
 const brand=brands.find(b=>b.id===brandId),tags=useMemo(()=>hashtags.split(/[\s,;]+/).map(t=>t.trim().replace(/^#/,'')).filter(Boolean),[hashtags]),postCaption=[caption.trim(),tags.map(t=>'#'+t).join(' ')].filter(Boolean).join(' ');
 const errorText=error==='invalid_schedule'?'Bitte wähle einen Zeitpunkt in der Zukunft.':error==='empty_caption'?'Schreib einen Beitragstext oder füge ein Bild hinzu.':error==='no_targets'?'Wähle mindestens ein Zielkonto aus, damit der Beitrag eingeplant werden kann.':error==='read_only'?'Du hast nur Leserechte.':error==='invalid_brand'?'Diese Marke gehört nicht zu deinem Workspace.':error==='invalid_target'?'Ein ausgewähltes Konto ist nicht mehr verfügbar.':error==='targets_failed'?'Der Beitrag wurde gespeichert, aber Zielkonten konnten nicht gespeichert werden.':error==='invalid_media'?'Die Medien konnten nicht zugeordnet werden. Bitte erneut laden.':error==='render_missing'?'Der Veröffentlichungsrender fehlt. Bitte erneut speichern.':error==='ai_media_upload'?'Der Textentwurf wurde erstellt, aber nicht alle Bilder konnten hochgeladen werden. Bitte prüfe die Medien im Editor.':error==='invalid_format'?'Dieses Format passt nicht zu den ausgewählten Plattformen. Für 9:16 bitte Instagram als Ziel wählen.':error==='linkedin_format_unsupported'?'Stories sind für LinkedIn nicht verfügbar. Text, Einzelbilder und Carousels können veröffentlicht werden.':error==='linkedin_video_format_unsupported'?'LinkedIn akzeptiert in dieser Integration nur MP4-Videos. Bitte exportiere das Video als MP4.':error==='invalid_carousel'?'Ein Carousel benötigt mindestens zwei Bilder (maximal zehn).':error==='instagram_image_required'?'Für Instagram ist aktuell ein Bild erforderlich.':error==='delete_failed'?'Der Entwurf konnte nicht gelöscht werden. Bitte erneut versuchen.':error==='not_draft'?'Nur Entwürfe können hier gelöscht werden.':error==='archive_failed'?'Der Entwurf konnte nicht archiviert werden.':error?'Speichern fehlgeschlagen. Bitte versuche es erneut.':'';
 const elements=media.map((m,index)=>({id:m.id,assetId:m.id,type:'image',x:m.x,y:m.y,width:m.width,height:m.height,scale:m.scale,rotation:m.rotation,adjustments:m.adjustments||DEFAULT_ADJUSTMENTS,zIndex:index+1}));
 const formatConfig=FORMAT_CONFIG[format],recommendedFormat=recommendedCarouselFormat(targets,accounts),hasInstagramTarget=accounts.some(a=>targets.includes(a.id)&&a.account_type==='instagram_professional'),hasFacebookTarget=accounts.some(a=>targets.includes(a.id)&&a.account_type==='facebook_page'),formatWarningText=hasInstagramTarget&&hasFacebookTarget?t('formatWarningBoth'):hasFacebookTarget?t('formatWarningFacebook'):t('formatWarningInstagram'),canvasDocument={version:3,format,mode:postMode,width:formatConfig.width,height:formatConfig.height,elements,layers,templateId:activeTemplate};
 const toggle=(id:string)=>setTargets(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];if(!formatCustomized)setFormat(recommendedCarouselFormat(next,accounts));return next;});
 async function uploadFiles(files:FileList|null){if(videoAsset){setMessage('Bitte zuerst das Video entfernen, bevor du Bilder hinzufügst.');return;}
  if(!files?.length||uploading)return;
  setUploading(true);setMessage('');
  let currentPieceId=pieceId,addedCount=0;
  try{
   for(const file of Array.from(files)){
    if(media.length+addedCount>=10)throw new Error('Maximal 10 Bilder pro Beitrag.');
    if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type))throw new Error('Bitte JPEG, PNG, WebP oder AVIF wählen.');
    if(file.size>10*1024*1024)throw new Error('Maximal 10 MB pro Bild.');
    const bitmap=await createImageBitmap(file);const width=bitmap.width,height=bitmap.height;bitmap.close();
    if(width>12000||height>12000)throw new Error('Das Bild hat eine zu hohe Auflösung.');
    const request=await fetch('/api/media/upload-url',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workspaceId,contentPieceId:currentPieceId||null,contentType:file.type,byteSize:file.size})});
    const prepared=await request.json();if(!request.ok)throw new Error(prepared.error||'Upload konnte nicht vorbereitet werden.');
    let put:Response;try{put=await fetch(prepared.uploadUrl,{method:'PUT',headers:{'Content-Type':file.type},body:file});}catch{throw new Error('Die Bildübertragung wurde vom Browser blockiert. Bitte öffne re4ct über https://re4ct.app und versuche es erneut.');}if(!put.ok)throw new Error('Das Bild konnte nicht übertragen werden. Bitte erneut versuchen.');
    currentPieceId=prepared.contentPieceId;
    const completed=await fetch('/api/media/complete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workspaceId,contentPieceId:prepared.contentPieceId,assetId:prepared.assetId,storagePath:prepared.storagePath,mimeType:file.type,byteSize:file.size,width,height,title:title||file.name.replace(/\.[^.]+$/,'')})});
    const result=await completed.json();if(!completed.ok)throw new Error(result.error||'Bild konnte nicht gespeichert werden.');
    setPieceId(currentPieceId);
    setMedia(old=>[...old,{id:result.asset.id,url:result.asset.url,mimeType:file.type,byteSize:file.size,width,height,scale:1,rotation:0,x:0,y:0}]);
    addedCount++;
    if(media.length+addedCount>1)setPostMode('carousel');
    setActive(media.length+addedCount-1);
   }
   setMessage('Bild hinzugefügt.');
  }catch(e){setMessage(e instanceof Error?e.message:'Upload fehlgeschlagen.');}
  finally{setUploading(false);if(assetPicker.current)assetPicker.current.value='';}
 }
 async function uploadVideoFile(file:File|null){
 if(uploading)return;
 if(!file){setMessage('Die Fotoauswahl hat keine Videodatei an re4ct übergeben. Bitte wähle das Video erneut aus.');return;}
 if(media.length){setMessage('Ein Video kann nicht mit Bildern kombiniert werden. Bitte entferne zuerst die Bilder.');return;}
 const extension=file.name.toLowerCase().split('.').pop()||'';
 const mimeType=['video/mp4','video/quicktime'].includes(file.type)?file.type:extension==='mov'?'video/quicktime':extension==='mp4'?'video/mp4':'';
 if(!mimeType){setMessage('Dieses Videoformat wird nicht unterstützt. Bitte MP4 oder MOV verwenden. (Dateityp: '+(file.type||'unbekannt')+', Dateiname: '+(file.name||'ohne Namen')+')');return;}
 if(file.size<1||file.size>200*1024*1024){setMessage('Das Video darf maximal 200 MB groß sein.');return;}
 setUploading(true);setMessage('');let objectUrl='';
 try{
  objectUrl=URL.createObjectURL(file);
  const meta=await new Promise<{width:number;height:number;duration:number}>((resolve,reject)=>{const v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>resolve({width:v.videoWidth,height:v.videoHeight,duration:v.duration});v.onerror=()=>reject(new Error('Videodaten konnten nicht gelesen werden.'));v.src=objectUrl;});
  if(!meta.width||!meta.height||meta.width>12000||meta.height>12000||!Number.isFinite(meta.duration)||meta.duration<=0||meta.duration>900)throw new Error('Das Video muss gültige Maße haben und darf maximal 15 Minuten lang sein.');
  const pRes=await fetch('/api/media/upload-url',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workspaceId,contentPieceId:pieceId||null,contentType:mimeType,byteSize:file.size})});const p=await pRes.json();if(!pRes.ok)throw new Error(p.error||'Video-Upload konnte nicht vorbereitet werden.');
  const put=await fetch(p.uploadUrl,{method:'PUT',headers:{'Content-Type':mimeType},body:file});if(!put.ok)throw new Error('Das Video konnte nicht übertragen werden.');
  const durationMs=Math.round(meta.duration*1000),done=await fetch('/api/media/complete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workspaceId,contentPieceId:p.contentPieceId,assetId:p.assetId,storagePath:p.storagePath,mimeType,byteSize:file.size,width:meta.width,height:meta.height,durationMs,title:title||file.name.replace(/\.(mp4|mov)$/i,'')})});const result=await done.json();if(!done.ok)throw new Error(result.error||'Video konnte nicht gespeichert werden.');
  setPieceId(p.contentPieceId);setVideoAsset({id:result.asset.id,url:result.asset.url,mimeType,byteSize:file.size,width:meta.width,height:meta.height,durationMs,scale:1,rotation:0,x:0,y:0});setMessage('Video hinzugefügt. Ergänze den Beitragstext und plane die Veröffentlichung.');
 }catch(e){setMessage(e instanceof Error?e.message:'Video-Upload fehlgeschlagen.');}
 finally{if(objectUrl)URL.revokeObjectURL(objectUrl);setUploading(false);if(assetPicker.current)assetPicker.current.value='';}
}
async function removeMedia(id:string){if(videoAsset?.id===id){const r=await fetch('/api/media/'+id,{method:'DELETE'});const d=await r.json();if(!r.ok){setMessage(d.error||'Video konnte nicht entfernt werden.');return;}setVideoAsset(null);setMessage('Video entfernt.');return;}
  const response=await fetch('/api/media/'+id,{method:'DELETE'});const result=await response.json();if(!response.ok){setMessage(result.error||'Bild konnte nicht entfernt werden.');return;}
  setMedia(old=>old.filter(m=>m.id!==id));setActive(0);setMessage('Bild entfernt.');
 }
 function reorderMedia(from:number,to:number){if(from===to||from<0||to<0||from>=media.length||to>=media.length)return;const selectedId=media[active]?.id;const next=[...media];const [item]=next.splice(from,1);next.splice(to,0,item);setMedia(next);setActive(Math.max(0,next.findIndex(m=>m.id===selectedId)));}
 function beginSlidePointer(event:React.PointerEvent<HTMLButtonElement>,index:number){if(event.pointerType==='mouse')return;const drag={index,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,startScrollLeft:slideListRef.current?.scrollLeft||0,active:false,timer:null as ReturnType<typeof setTimeout>|null};slideDrag.current=drag;drag.timer=setTimeout(()=>{if(slideDrag.current!==drag)return;drag.active=true;suppressSlideClick.current=true;if(navigator.vibrate)navigator.vibrate(12);},380);}
 function moveSlidePointer(event:React.PointerEvent<HTMLDivElement>){const drag=slideDrag.current;if(!drag||drag.pointerId!==event.pointerId)return;if(!drag.active){const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;if(Math.abs(dy)>12){if(drag.timer){clearTimeout(drag.timer);drag.timer=null;}slideDrag.current=null;return;}if(Math.abs(dx)>7){if(drag.timer){clearTimeout(drag.timer);drag.timer=null;}suppressSlideClick.current=true;if(slideListRef.current)slideListRef.current.scrollLeft=drag.startScrollLeft-dx;}return;}event.preventDefault();const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('[data-slide-index]');if(!target)return;const to=Number(target.dataset.slideIndex);if(Number.isInteger(to)&&to!==drag.index){reorderMedia(drag.index,to);drag.index=to;}}
 function endSlidePointer(event:React.PointerEvent<HTMLDivElement>){const drag=slideDrag.current;if(!drag||drag.pointerId!==event.pointerId)return;if(drag.timer)clearTimeout(drag.timer);if(drag.active||suppressSlideClick.current){suppressSlideClick.current=true;window.setTimeout(()=>{suppressSlideClick.current=false;},100);}slideDrag.current=null;}
 function beginMouseSlideDrag(event:React.DragEvent<HTMLButtonElement>,index:number){event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',String(index));}
 function dropMouseSlide(event:React.DragEvent<HTMLButtonElement>,to:number){event.preventDefault();const from=Number(event.dataTransfer.getData('text/plain'));if(Number.isInteger(from))reorderMedia(from,to);}
 function updateActive(patch:Partial<Media>){checkpoint();setMedia(old=>old.map((m,i)=>i===active?{...m,...patch}:m));}
 function checkpoint(){setHistory(old=>[...old.slice(-29),{media:media.map(m=>({...m,adjustments:m.adjustments?{...m.adjustments}:undefined})),layers:layers.map(l=>({...l}))}]);setFuture([]);}
 function undoCanvas(){if(!history.length)return;const previous=history[history.length-1];setFuture(old=>[{media:media.map(m=>({...m})),layers:layers.map(l=>({...l}))},...old].slice(0,30));setMedia(previous.media);setLayers(previous.layers);setHistory(old=>old.slice(0,-1));setSelectedLayer(null);}
 function redoCanvas(){if(!future.length)return;const next=future[0];setHistory(old=>[...old,{media:media.map(m=>({...m})),layers:layers.map(l=>({...l}))}].slice(-30));setMedia(next.media);setLayers(next.layers);setFuture(old=>old.slice(1));setSelectedLayer(null);}
 function addLayer(type:CanvasLayer['type']){checkpoint();const layer:CanvasLayer={id:crypto.randomUUID(),type:type==='cta'?'text':type,x:50,y:50,width:type==='pixelate'?24:type==='sticker'?18:64,height:type==='pixelate'?20:type==='sticker'?18:22,rotation:0,zIndex:layers.length+2,visible:true,locked:false,text:'Dein Text',color:'#ffffff',background:'#171717',colorOpacity:100,backgroundOpacity:0,fontSize:30,fontFamily:'Arial',fontWeight:900,emoji:'✦',shape:'rounded'};setLayers(old=>[...old,layer]);setSelectedLayer(layer.id);setSelectedTarget(layer.id);setPanelMode('layers');setEffectsOpen(true);}
 function updateLayer(id:string,patch:Partial<CanvasLayer>){checkpoint();setLayers(old=>old.map(layer=>layer.id===id?{...layer,...patch}:layer));}

 const editorialTemplates=[
  {id:'editorial-cover',name:'Titelstory',hint:'Großes Bild · starke Headline',tone:'cover'},
  {id:'editorial-split',name:'Bild & Text',hint:'Magazinischer Split',tone:'split'},
  {id:'editorial-impact',name:'Impact',hint:'Typografie im Fokus',tone:'impact'},
  {id:'editorial-event',name:'Event-Flag',hint:'Schräges Textfeld',tone:'event'},
  {id:'editorial-quote',name:'Zitat',hint:'Statement mit Portrait',tone:'quote'}
 ] as const;
 function applyEditorialTemplate(id:string){
  if(!canEdit||!current){setMessage('Bitte zuerst ein Bild hinzufügen.');return;}
  checkpoint();
  const primary=brand?.primary_color||'#b94d3b',secondary=brand?.secondary_color||'#334b43',highlight=brand?.accent_color||primary,paper=brand?.background_color||'#f5f0e7',ink='#171717',headingFont=brand?.heading_font||'Playfair Display',bodyFont=brand?.body_font||'Geist';
  const accent=highlight;
  const make=(key:string,x:number,y:number,width:number,height:number,text:string,style:Partial<CanvasLayer>={}):CanvasLayer=>({id:crypto.randomUUID(),type:'text',x,y,width,height,rotation:0,zIndex:layers.length+key.length+1,visible:true,locked:false,text,color:ink,background:paper,colorOpacity:100,backgroundOpacity:0,fontSize:26,fontFamily:headingFont,fontWeight:800,emoji:'✦',shape:'rect',...style});
  let next:CanvasLayer[]=[];
  if(id==='editorial-cover')next=[make('eyebrow',29,57,58,8,'AUS DER REGION',{color:'#ffffff',background:accent,backgroundOpacity:100,fontFamily:'Arial',fontSize:11,fontWeight:900}),make('headline',49,78,88,25,'Neue Pläne für die Innenstadt',{color:'#ffffff',background:ink,backgroundOpacity:72,fontSize:31,fontWeight:900})];
  if(id==='editorial-split')next=[make('panel',77,50,45,100,'',{color:ink,background:paper,backgroundOpacity:97,fontSize:10}),make('eyebrow',77,21,34,8,'HINTERGRUND',{color:highlight,fontFamily:bodyFont,fontSize:10,fontWeight:900}),make('headline',77,48,36,37,'Was die Region jetzt bewegt',{fontSize:25}),make('subline',77,80,34,20,'Die wichtigsten Entwicklungen im Überblick.',{fontFamily:bodyFont,fontSize:13,fontWeight:500})];
  if(id==='editorial-impact')next=[make('eyebrow',35,13,70,7,'DIE ENTSCHEIDUNG',{color:'#ffffff',background:accent,backgroundOpacity:100,fontFamily:'Arial',fontSize:11,fontWeight:900}),make('headline',43,35,86,42,'Mehr Wind für die Region',{color:'#ffffff',backgroundOpacity:0,fontSize:39,fontWeight:900,fontFamily:'Arial'})];
  if(id==='editorial-event')next=[make('panel',42,73,82,42,'',{background:paper,backgroundOpacity:97,fontSize:10,shape:'flag',rotation:-2}),make('eyebrow',31,59,48,7,'WOCHENEND-TIPP',{color:accent,fontFamily:'Arial',fontSize:14,fontWeight:900}),make('headline',40,76,76,24,'Kultur, Musik und gute Laune',{fontSize:27,rotation:-2}),make('subline',36,91,67,12,'Das erwartet Besucher am Wochenende.',{fontFamily:'Arial',fontSize:12,fontWeight:500,rotation:-2})];
  if(id==='editorial-quote')next=[make('panel',38,48,68,70,'',{background:paper,backgroundOpacity:96,fontSize:10,shape:'rounded',rotation:-2}),make('quote',38,34,58,39,'„Wir wollen unsere Region gemeinsam bewegen.“',{fontSize:26,rotation:-2}),make('attribution',35,70,48,10,'— NAME · FUNKTION',{color:highlight,fontFamily:bodyFont,fontSize:11,fontWeight:900,rotation:-2})];
  setLayers(next);setSelectedLayer(next.find(layer=>layer.text!=='')?.id||null);setActiveTemplate(id);setPanelMode('layers');setEffectsOpen(true);
 }
 function removeLayer(id:string){checkpoint();setLayers(old=>old.filter(layer=>layer.id!==id));if(selectedLayer===id)setSelectedLayer(null);}
 function updateAdjustments(next:ImageAdjustments){updateActive({adjustments:next});}
 function cssFilter(a:ImageAdjustments){return `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturation}%)`;}
 function focusCaption(){captionInput.current?.scrollIntoView({behavior:'smooth',block:'center'});window.setTimeout(()=>captionInput.current?.focus(),250);}
 async function handleSubmit(event:React.FormEvent<HTMLFormElement>){
  if(preparedSubmit.current){preparedSubmit.current=false;return;}
  if(!scheduledAt||media.length===0||videoAsset)return;
  event.preventDefault();
  if(postMode==='carousel'&&media.length<2){setMessage('Ein Carousel benötigt mindestens zwei Bilder.');return;}
  if(postMode==='single'&&media.length!==1){setMessage('Für einen Einzelbild-Post bitte genau ein Bild verwenden.');return;}
  if(format==='story'&&postMode==='carousel'){setMessage('9:16 Stories bestehen derzeit aus einem einzelnen Bild. Für ein Carousel bitte 4:5, 1:1 oder 16:9 wählen.');return;}
  if(format==='story'&&targets.some(id=>accounts.find(a=>a.id===id)?.account_type!=='instagram_professional')){setMessage('Das 9:16-Story-Format ist derzeit nur für Instagram verfügbar.');return;}
  if(!pieceId){setMessage('Bitte speichere den Entwurf zuerst, bevor du ihn planst.');return;}
  setPreparingRender(true);setMessage('Deine Veröffentlichungsbilder werden vorbereitet …');
  try{
   const renderedSlides:{storage_path:string;storage_provider:'supabase';mime_type:'image/jpeg';width:number;height:number}[]=[];
   const db=createClient();
   for(let index=0;index<media.length;index++){
    const item=media[index],response=await fetch('/api/media/'+encodeURIComponent(item.id),{method:'GET',cache:'no-store'});
    if(!response.ok)throw new Error('Bild '+(index+1)+' konnte nicht für den Export geladen werden.');
    const bitmap=await createImageBitmap(await response.blob());
    const canvas=document.createElement('canvas');canvas.width=formatConfig.width;canvas.height=formatConfig.height;
    const context=canvas.getContext('2d');if(!context){bitmap.close();throw new Error('Bildexport wird auf diesem Gerät nicht unterstützt.');}
    context.fillStyle=brand?.background_color||'#f7f5f0';context.fillRect(0,0,canvas.width,canvas.height);
    const fit=Math.max(canvas.width/bitmap.width,canvas.height/bitmap.height),rect=previewCanvasRef.current?.getBoundingClientRect();
    if(!rect?.width){bitmap.close();throw new Error('Die Vorschau ist nicht verfügbar.');}
    const pixelRatio=canvas.width/rect.width;
    context.translate(canvas.width/2+item.x*pixelRatio,canvas.height/2+item.y*pixelRatio);
    context.rotate(item.rotation*Math.PI/180);context.scale(item.scale,item.scale);
    const adj=item.adjustments||DEFAULT_ADJUSTMENTS;context.filter=`brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%)`;context.drawImage(bitmap,-bitmap.width*fit/2,-bitmap.height*fit/2,bitmap.width*fit,bitmap.height*fit);context.filter='none';if(adj.warmth!==0){context.fillStyle=adj.warmth>0?'rgba(255,145,35,'+(Math.abs(adj.warmth)/500)+')':'rgba(40,100,255,'+(Math.abs(adj.warmth)/700)+')';context.globalCompositeOperation='soft-light';context.fillRect(-canvas.width,-canvas.height,canvas.width*2,canvas.height*2);context.globalCompositeOperation='source-over';}if(adj.vignette>0){const vg=context.createRadialGradient(0,0,canvas.width*.12,0,0,canvas.width*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,'+(adj.vignette/100*.78)+')');context.fillStyle=vg;context.fillRect(-canvas.width,-canvas.height,canvas.width*2,canvas.height*2);}bitmap.close();context.save();context.setTransform(1,0,0,1,0,0);const snapshot=document.createElement('canvas');snapshot.width=canvas.width;snapshot.height=canvas.height;snapshot.getContext('2d')?.drawImage(canvas,0,0);for(const layer of layers.filter(l=>l.visible).sort((a,b)=>a.zIndex-b.zIndex)){const cx=layer.x/100*canvas.width,cy=layer.y/100*canvas.height,w=layer.width/100*canvas.width,h=layer.height/100*canvas.height;context.save();context.translate(cx,cy);context.rotate(layer.rotation*Math.PI/180);if(layer.type==='pixelate'){const small=document.createElement('canvas');small.width=Math.max(2,Math.round(w/14));small.height=Math.max(2,Math.round(h/14));const sc=small.getContext('2d');if(sc){sc.drawImage(snapshot,cx-w/2,cy-h/2,w,h,0,0,small.width,small.height);context.imageSmoothingEnabled=false;context.drawImage(small,-w/2,-h/2,w,h);context.imageSmoothingEnabled=true;}}else if(layer.type==='sticker'){context.font='900 '+Math.max(24,h)+'px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText(layer.emoji,0,0);}else{context.font=(layer.fontWeight||900)+' '+Math.max(22,layer.fontSize*pixelRatio)+'px "'+(layer.fontFamily||'Arial')+'"';context.textAlign='center';context.textBaseline='middle';if(layer.type==='cta'||(layer.type==='text'&&(layer.backgroundOpacity??0)>0)){context.fillStyle=rgbaHex(layer.background,layer.backgroundOpacity??100);context.beginPath();const radius=layer.shape==='rect'?2:layer.shape==='rounded'?Math.min(24,h*.22):h/2;if(layer.shape==='outline'){context.strokeStyle=layer.background;context.lineWidth=Math.max(5,canvas.width*.004);context.roundRect(-w/2,-h/2,w,h,radius);context.stroke();}else if(layer.shape==='flag'){context.moveTo(-w/2,-h/2);context.lineTo(w/2-h*.25,-h/2);context.lineTo(w/2,-h/2+h*.35);context.lineTo(w/2-h*.25,h/2);context.lineTo(-w/2,h/2);context.closePath();context.fill();}else{context.roundRect(-w/2,-h/2,w,h,radius);context.fill();}}context.fillStyle=rgbaHex(layer.color,layer.colorOpacity??100);context.fillText(layer.text,0,0,w*.94);}context.restore();}context.restore();
    const rendered=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Bild '+(index+1)+' konnte nicht exportiert werden.')),'image/jpeg',.92));
    const path=workspaceId+'/'+pieceId+'/publish-'+(index+1)+'-'+crypto.randomUUID()+'.jpg';
    const {error}=await db.storage.from('content-media').upload(path,rendered,{contentType:'image/jpeg',upsert:false});
    if(error)throw new Error('Bild '+(index+1)+' konnte nicht gespeichert werden: '+error.message);
    renderedSlides.push({storage_path:path,storage_provider:'supabase',mime_type:'image/jpeg',width:formatConfig.width,height:formatConfig.height});
   }
   if(publicationInputRef.current)publicationInputRef.current.value=JSON.stringify({format,mode:postMode,width:formatConfig.width,height:formatConfig.height,slides:renderedSlides});
   setMessage('Bilder vorbereitet. Beitrag wird eingeplant …');
   const scheduleField=formRef.current?.elements.namedItem('scheduled_at');if(scheduleField instanceof HTMLInputElement)scheduleField.value=scheduledAt;const intentField=formRef.current?.elements.namedItem('submit_intent');if(intentField instanceof HTMLInputElement)intentField.value='schedule';preparedSubmit.current=true;formRef.current?.requestSubmit();
  }catch(error){setMessage(error instanceof Error?error.message:'Die Veröffentlichungsbilder konnten nicht erstellt werden.');}
  finally{setPreparingRender(false);}
 }

 function sheetPointerDown(event:React.PointerEvent<HTMLDivElement>){
  if(event.button!==0)return;
  sheetPointer.current={startY:event.clientY,startedAt:performance.now()};
  setSheetOffset(0);setSheetDragging(true);
  event.currentTarget.setPointerCapture(event.pointerId);
 }
 function sheetPointerMove(event:React.PointerEvent<HTMLDivElement>){
  if(!sheetPointer.current)return;
  setSheetOffset(Math.max(0,event.clientY-sheetPointer.current.startY));
 }
 function sheetPointerUp(event:React.PointerEvent<HTMLDivElement>){
  const start=sheetPointer.current;if(!start)return;
  const distance=Math.max(0,event.clientY-start.startY),elapsed=Math.max(1,performance.now()-start.startedAt);
  const velocity=distance/elapsed;
  sheetPointer.current=null;setSheetDragging(false);setSheetOffset(0);
  if(distance>110||velocity>0.65)setEffectsOpen(false);
 }
 function sheetPointerCancel(){
  sheetPointer.current=null;setSheetDragging(false);setSheetOffset(0);
 }

 function pointerDown(event:React.PointerEvent<HTMLDivElement>){
  if(!current||!canEdit)return;
  event.preventDefault();
  if(!gestureCheckpoint.current){checkpoint();gestureCheckpoint.current=true;}
  event.currentTarget.setPointerCapture(event.pointerId);
  pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const pts=[...pointers.current.values()];
  if(pts.length===1){gesture.current={mode:'drag',startX:event.clientX,startY:event.clientY,originX:current.x,originY:current.y,distance:0,angle:0,scale:current.scale,rotation:current.rotation};}
  else if(pts.length===2){const dx=pts[1].x-pts[0].x,dy=pts[1].y-pts[0].y;gesture.current={mode:'transform',startX:0,startY:0,originX:current.x,originY:current.y,distance:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI,scale:current.scale,rotation:current.rotation};}
 }
 function pointerMove(event:React.PointerEvent<HTMLDivElement>){
  if(!pointers.current.has(event.pointerId)||!gesture.current)return;
  event.preventDefault();pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const pts=[...pointers.current.values()],g=gesture.current;
  if(pts.length===1&&g.mode==='drag'){setMedia(old=>old.map((m,i)=>i===active?{...m,x:g.originX+(pts[0].x-g.startX),y:g.originY+(pts[0].y-g.startY)}:m));}
  else if(pts.length>=2){
   const dx=pts[1].x-pts[0].x,dy=pts[1].y-pts[0].y,distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
   if(g.mode!=='transform'){gesture.current={...g,mode:'transform',distance,angle,scale:current?.scale||1,rotation:current?.rotation||0};return;}
   setMedia(old=>old.map((m,i)=>i===active?{...m,scale:Math.min(3,Math.max(.5,g.scale*(distance/Math.max(1,g.distance)))),rotation:Math.round(g.rotation+angle-g.angle)}:m));
  }
 }
 function pointerUp(event:React.PointerEvent<HTMLDivElement>){
  pointers.current.delete(event.pointerId);
  if(pointers.current.size===0){gesture.current=null;gestureCheckpoint.current=false;}
  else if(current){const pt=[...pointers.current.values()][0];gesture.current={mode:'drag',startX:pt.x,startY:pt.y,originX:current.x,originY:current.y,distance:0,angle:0,scale:current.scale,rotation:current.rotation};}
 }
 function layerPointerDown(event:React.PointerEvent<HTMLElement>,id:string,mode:'move'|'resize'|'rotate'='move'){
  if(!canEdit)return;event.preventDefault();event.stopPropagation();
  const layer=layers.find(item=>item.id===id);if(!layer||layer.locked)return;
  const rect=previewCanvasRef.current?.getBoundingClientRect();if(!rect)return;const cx=rect.left+rect.width*layer.x/100,cy=rect.top+rect.height*layer.y/100;
  checkpoint();setSelectedLayer(id);setSelectedTarget(id);layerGesture.current={id,pointerId:event.pointerId,mode,startX:event.clientX,startY:event.clientY,startAngle:Math.atan2(event.clientY-cy,event.clientX-cx)*180/Math.PI,rotation:layer.rotation,x:layer.x,y:layer.y,width:layer.width,height:layer.height};
  event.currentTarget.setPointerCapture(event.pointerId);
 }
 function layerPointerMove(event:React.PointerEvent<HTMLElement>){
  const g=layerGesture.current;if(!g||g.pointerId!==event.pointerId)return;event.preventDefault();
  const rect=previewCanvasRef.current?.getBoundingClientRect();if(!rect)return;
  const dx=(event.clientX-g.startX)/rect.width*100,dy=(event.clientY-g.startY)/rect.height*100;
  if(g.mode==='rotate'){const cx=rect.left+rect.width*g.x/100,cy=rect.top+rect.height*g.y/100;const angle=Math.atan2(event.clientY-cy,event.clientX-cx)*180/Math.PI;const delta=((angle-g.startAngle+540)%360)-180;setLayers(old=>old.map(item=>item.id===g.id?{...item,rotation:Math.round(g.rotation+delta)}:item));return;}
  setLayers(old=>old.map(layer=>layer.id!==g.id?layer:g.mode==='move'?{...layer,x:Math.max(0,Math.min(100,g.x+dx)),y:Math.max(0,Math.min(100,g.y+dy))}:{...layer,width:Math.max(8,Math.min(95,g.width+dx)),height:Math.max(8,Math.min(95,g.height+dy))}));
 }
 function layerPointerUp(event:React.PointerEvent<HTMLElement>){if(layerGesture.current?.pointerId===event.pointerId)layerGesture.current=null;}

 const current=media[active];
 return <div className="min-h-screen bg-transparent text-[#171717]">
  <main className="studio-module-content mx-auto min-w-0 w-full max-w-none overflow-x-clip px-3 pb-24 pt-4 sm:px-5 sm:pt-5">
   
   {saved&&<div role="status" className="mb-5 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800"><CheckCircle size={17}/> {scheduledAt?'Beitrag wurde im Planner eingeplant.':'Entwurf gespeichert.'}</div>}
   {errorText&&<div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{errorText}</div>}
   {!canEdit&&<div className="mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-900">{t('readOnly')}</div>}
   <form ref={formRef} id="content-form" action={saveContentPiece} onSubmit={handleSubmit} className="grid w-full min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(520px,620px)] 2xl:grid-cols-[minmax(0,1fr)_minmax(580px,720px)] 2xl:gap-6">
    <input type="hidden" name="id" value={pieceId}/><input type="hidden" name="media_asset_ids" value={JSON.stringify([...media.map(m=>m.id),...(videoAsset?[videoAsset.id]:[])])}/><input type="hidden" name="canvas_document" value={JSON.stringify(canvasDocument)}/><input ref={publicationInputRef} type="hidden" name="publication_media" value=""/><input ref={scheduleInputRef} type="hidden" name="scheduled_at" value={scheduledAt}/><input ref={intentInputRef} type="hidden" name="submit_intent" value={scheduledAt?'schedule':'draft'}/>
    <div className="min-w-0 flex flex-col gap-3 xl:col-start-1 xl:row-start-1">
    <section className="studio-machine-panel min-w-0 w-full rounded-[28px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_rgba(23,23,23,.08)] sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3"><h2 className="studio-machine-title text-3xl font-black tracking-[-.045em] sm:text-4xl">{t('postText')}</h2><span className="studio-machine-mark grid size-14 shrink-0 place-items-center rounded-2xl border-[3px] border-[#171717] bg-[#ffe500] text-[#171717] shadow-[3px_3px_0_#171717]"><MagicWand size={30} weight="fill"/></span></div>
      <label className="block"><span className={label}>{t('internalTitle')}</span><input name="title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={160} className={field} placeholder="z. B. Launch-Kampagne" disabled={!canEdit}/></label>
      <label className="mt-4 block"><span className={label}>{t('caption')}</span><textarea ref={captionInput} name="caption" value={caption} onChange={e=>setCaption(e.target.value)} maxLength={10000} rows={4} className={field+' min-h-[104px] resize-none leading-6'} placeholder="Schreibe deinen Beitrag. Hashtags kannst du darunter ergänzen." disabled={!canEdit}/></label>
      <div className="mt-1.5 flex justify-between text-xs text-black/35"><span>{t('liveUpdate')}</span><span>{caption.length.toLocaleString('de-DE')} Zeichen</span></div>
     <label className="mt-3 block"><span className={label}>Hashtags <span className="font-normal text-black/35">{t('hashtagsHint')}</span></span><div className="relative"><Hash size={16} className="absolute left-4 top-3.5 text-black/30"/><input name="hashtags" value={hashtags} onChange={e=>setHashtags(e.target.value)} className={field+' pl-10'} placeholder="#deinemarke #socialmedia" disabled={!canEdit}/></div></label>
      <div className="mt-5 rounded-2xl border border-black/[.06] bg-[#faf9f6] p-3">
       <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black">{t('formatType')}</p><p className="mt-1 text-xs text-black/50">{t('formatHint')}</p></div><span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-black/45">{formatConfig.width} × {formatConfig.height}</span></div>
       <div className="mt-3 flex min-w-0 items-stretch gap-2">
        <button type="button" onClick={()=>setPostMode('single')} disabled={!canEdit} aria-label="Einzelbild" title="Einzelbild" aria-pressed={postMode==='single'} className={'flex h-[92px] w-[68px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border-[3px] transition '+(postMode==='single'?'border-[#171717] bg-[#ff2e93] text-white shadow-[3px_3px_0_#171717]':'border-[#171717]/70 bg-white text-black/55 hover:bg-[#fff1f7]')}><ImageIcon size={30} weight="fill"/><span className="text-[10px] font-black uppercase tracking-wide">Bild</span></button>
        <button type="button" onClick={()=>setPostMode('carousel')} disabled={!canEdit} aria-label="Carousel mit 2 bis 10 Bildern" title="Carousel · 2–10 Bilder" aria-pressed={postMode==='carousel'} className={'flex h-[92px] w-[68px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border-[3px] transition '+(postMode==='carousel'?'border-[#171717] bg-[#ffe500] text-[#171717] shadow-[3px_3px_0_#171717]':'border-[#171717]/70 bg-white text-black/55 hover:bg-[#fffbea]')}><Images size={30} weight="fill"/><span className="text-[10px] font-black uppercase tracking-wide">Carousel</span></button>
        <FormatWheel value={format} disabled={!canEdit} onChange={key=>{setFormat(key);setFormatCustomized(true);}}/>
       </div>
       {current&&<div className="mt-3 rounded-xl border border-black/[.07] bg-white p-2.5">
 <div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-[.14em] text-[#b94d3b]">EDITORIAL · DRAFT 1</p><p className="mt-0.5 text-xs text-black/45">Fünf Magazin-Layouts · mit deiner Marke kombinierbar</p></div><span className="rounded-full bg-[#f5f0e7] px-2.5 py-1 text-[10px] font-black text-black/50">5 VORLAGEN</span></div>
 <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
 {editorialTemplates.map(template=><button key={template.id} type="button" disabled={!canEdit} onClick={()=>applyEditorialTemplate(template.id)} aria-pressed={activeTemplate===template.id} className={'group min-w-0 overflow-hidden rounded-lg border p-1.5 text-left transition '+(activeTemplate===template.id?'border-[#171717] bg-[#fff5fa] shadow-[2px_2px_0_#171717]':'border-black/10 bg-[#faf9f6] hover:border-black/40')}>
 <span className={'relative mb-1.5 block aspect-[5/4] overflow-hidden rounded-md '+(template.tone==='split'?'bg-[#e6dfd1]':template.tone==='impact'?'bg-[#56758b]':template.tone==='event'?'bg-[#a9a18b]':template.tone==='quote'?'bg-[#879a80]':'bg-[#525f4a]')}>
 {template.tone==='split'?<><span className="absolute inset-y-0 left-0 w-[56%] bg-gradient-to-br from-[#8c9a82] to-[#374d3b]"/><span className="absolute inset-y-0 right-0 w-[44%] bg-[#f5f0e7]"/><span className="absolute right-[5%] top-[25%] h-1/3 w-[32%] bg-[#171717]"/></>:<span className="absolute inset-0 bg-gradient-to-br from-white/10 to-black/35"/>}
 {template.tone==='cover'&&<span className="absolute inset-x-0 bottom-0 h-[48%] bg-black/70"/>}
 {template.tone==='impact'&&<span className="absolute left-[8%] top-[18%] h-[52%] w-[75%] text-[10px] font-black uppercase leading-[.9] text-white">MEHR<br/>WIND<br/>FÜR DIE<br/>REGION</span>}
 {template.tone==='event'&&<span className="absolute bottom-[8%] left-[-5%] h-[48%] w-[90%] -rotate-2 bg-[#f5f0e7] shadow-md"/>}
 {template.tone==='quote'&&<span className="absolute left-[5%] top-[12%] h-[70%] w-[66%] -rotate-2 rounded-[18px] bg-[#f5f0e7] shadow-md"/>}
 {template.tone==='cover'&&<span className="absolute bottom-[12%] left-[8%] right-[8%] text-[10px] font-black leading-[1.05] text-white">NEUE PLÄNE<br/>FÜR DIE STADT</span>}
 {template.tone==='split'&&<span className="absolute right-[4%] top-[43%] w-[35%] text-[8px] font-black leading-tight">WAS DIE REGION BEWEGT</span>}
 </span><span className="block text-[11px] font-bold">{template.name}</span><span className="mt-0.5 block text-[9px] leading-3 text-black/40">{template.hint}</span>
 </button>)}
 </div></div>}
{media.length>0&&<div className="mt-3 min-w-0 w-full max-w-full"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-black/50">{t('order')}</span><span className="text-xs text-black/45">{t('holdToMove')}</span></div><div className="studio-media-strip flex w-full min-w-0 max-w-full gap-2.5 overflow-x-auto overscroll-x-contain pb-2 pt-1" style={{touchAction:'pan-y',scrollbarWidth:'thin'}} ref={slideListRef} onPointerMove={moveSlidePointer} onPointerUp={endSlidePointer} onPointerCancel={endSlidePointer}>{media.map((m,i)=><button type="button" key={m.id} data-slide-index={i} draggable onDragStart={e=>beginMouseSlideDrag(e,i)} onDragOver={e=>e.preventDefault()} onDrop={e=>dropMouseSlide(e,i)} onPointerDown={e=>beginSlidePointer(e,i)} onContextMenu={e=>e.preventDefault()} onClick={()=>{if(suppressSlideClick.current){suppressSlideClick.current=false;return;}setActive(i);}} className={'relative size-[76px] min-w-[76px] shrink-0 select-none overflow-hidden rounded-xl border-2 transition '+(active===i?'border-[#ff2e93]':'border-transparent')}><img src={m.url} alt={'Beitragsbild '+(i+1)} draggable={false} className="pointer-events-none size-full object-cover"/><span className="absolute bottom-1 right-1 rounded bg-black/75 px-2 py-1 text-xs font-bold text-white">{i+1}</span><span className="absolute left-1 top-1 rounded bg-white/95 p-1.5 text-black/60"><DotsSixVertical size={14}/></span></button>)}</div><p className="text-xs leading-4 text-black/40">{t('slideHint')}</p></div>}
       {format==='story'&&<p className="mt-2 text-xs leading-5 text-black/55">{t('storyNote')}</p>}
       {postMode==='carousel'&&targets.length>0&&format!==recommendedFormat&&<div role="note" className="mt-3 flex items-start gap-3 rounded-2xl border border-[#ff2e93]/25 bg-[#fff4b8] p-3 text-[#171717] shadow-sm"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#ff2e93] text-white"><ShieldCheck size={18} weight="fill"/></span><div className="min-w-0 flex-1"><p className="text-xs font-black text-[#d81778]">{t('formatWarningTitle')}</p><p className="mt-1 text-xs leading-5 text-black/70">{format==='story'?t('formatWarningStory'):formatWarningText} {t('formatWarningOther')}</p><button type="button" onClick={()=>{setFormat(recommendedFormat);setFormatCustomized(true);}} disabled={!canEdit} className="mt-2 inline-flex min-h-9 items-center rounded-full bg-[#171717] px-3.5 text-xs font-black text-white transition hover:bg-[#ff2e93] disabled:opacity-40">{t('applyRecommendation')} · {FORMAT_CONFIG[recommendedFormat].label}</button></div></div>}
      </div>
      <div className="mt-5 rounded-2xl border border-dashed border-black/15 bg-[#faf9f6] p-4">
       <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black">{t('media')}</p><p className="mt-1 text-xs text-black/40">{videoAsset?'1 Video':media.length+' von 10 Bildern'}</p></div><button type="button" onClick={()=>assetPicker.current?.click()} disabled={!canEdit||uploading||Boolean(videoAsset)||media.length>=10} aria-label="Medien hinzufügen" title="Medien hinzufügen" className="studio-icon-action grid size-12 shrink-0 place-items-center rounded-2xl bg-[#ff2e93] text-white shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#e9167b] disabled:opacity-40"><Plus size={28} weight="bold"/></button></div>
       {uploading&&<p role="status" className="mt-3 text-xs font-bold text-[#e9167b]">{t('uploading')}</p>}{message&&<p role="status" aria-live="polite" className="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black/65">{message}</p>}{videoAsset&&<div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2"><span className="min-w-0 truncate text-xs font-semibold">{videoAsset.mimeType==='video/quicktime'?'MOV':'MP4'} · {Math.round((videoAsset.durationMs||0)/1000)} Sek. · {Math.round(videoAsset.byteSize/1024/1024)} MB</span><button type="button" onClick={()=>removeMedia(videoAsset.id)} className="shrink-0 rounded-full bg-red-50 px-3 py-2 text-xs font-bold text-red-600">Video entfernen</button></div>}{preparingRender&&<p role="status" className="mt-3 text-xs font-bold text-[#e9167b]">{t('preparing')}</p>}

       {current&&<div className="mt-3 flex items-center justify-center gap-2"><button type="button" onClick={()=>{checkpoint();setMedia(old=>old.map((m,i)=>i===active?{...m,scale:1,rotation:0,x:0,y:0}:m));}} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-black/65">Bild zurücksetzen</button><button type="button" onClick={()=>removeMedia(current.id)} className="rounded-full bg-red-50 px-3 py-2 text-xs font-bold text-red-600"><Trash size={14} className="mr-1 inline"/> Bild löschen</button></div>}
      </div>

     </section>
    <details className="comic-card studio-module-card group min-w-0 rounded-[28px] border-2 border-[#171717] bg-[#fffefa] shadow-[5px_5px_0_#171717] "><summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-6"><div><p className="text-xs font-black tracking-[.2em] text-black/30">{t('destinations')}</p><h2 className="mt-1 text-sm font-black">{t('wherePost')}</h2></div><span className="flex items-center gap-2"><span className="rounded-full bg-[#f3f1ec] px-3 py-1.5 text-xs font-bold text-black/45">{targets.length} ausgewählt</span><CaretDown size={16} className="transition group-open:rotate-180"/></span></summary><div className="space-y-2 border-t border-black/[.06] p-4 sm:p-6">{accounts.length?<div className="grid gap-2 sm:grid-cols-2">{accounts.map(a=>{const checked=targets.includes(a.id),ig=a.account_type==='instagram_professional',li=a.account_type==='linkedin_member',Icon=ig?InstagramLogo:li?LinkedinLogo:FacebookLogo;return <label key={a.id} className={'flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition '+(checked?'border-[#ff2e93]/40 bg-[#fff4f9]':'border-black/[.07] bg-white hover:border-black/20')}><input className="sr-only" type="checkbox" name="target_account_ids" value={a.id} checked={checked} onChange={()=>toggle(a.id)} disabled={!canEdit}/><span className={'grid size-10 place-items-center rounded-xl '+(ig?'bg-[#f3eaf0]':li?'bg-[#eaf3fb]':'bg-[#edf1f8]')}><Icon size={21} weight="fill"/></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-black">{accountName(a)}</span><span className="mt-0.5 block text-xs text-black/40">{ig?'Instagram Professional':li?'LinkedIn-Profil':'Facebook-Seite'}</span></span><span className={'grid size-5 place-items-center rounded-full border '+(checked?'border-[#ff2e93] bg-[#ff2e93] text-white':'border-black/15 text-transparent')}><Check size={12}/></span></label>})}</div>:<div className="rounded-2xl border border-dashed border-black/15 bg-white/60 p-5 text-center"><p className="text-xs font-bold">{t('noAccounts')}</p><Link href="/workspace?open_social=1" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#171717] px-4 py-2.5 text-xs font-bold text-white">Social accounts verbinden <ArrowUpRight size={13}/></Link></div>}</div></details>
    <details className="studio-module-card group min-w-0 rounded-[28px] border-2 border-[#171717] bg-[#fffefa] shadow-[4px_4px_0_rgba(23,23,23,.08)] "><summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-6"><div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-xl bg-[#ffe500]"><Sparkle size={16}/></span><div><p className="text-xs font-black tracking-[.2em] text-black/30">{t('brandContext')}</p><h2 className="mt-0.5 text-sm font-black">{t('whichBrand')}</h2></div></div><CaretDown size={16} className="transition group-open:rotate-180"/></summary><div className="border-t border-black/[.06] p-4 sm:p-6"><select name="brand_id" value={brandId} onChange={e=>setBrandId(e.target.value)} className={field} disabled={!canEdit}><option value="">{t('noBrand')}</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>{brand&&<div className="mt-3 flex items-center gap-2">{[brand.primary_color,brand.secondary_color,brand.accent_color,brand.background_color].map((c,i)=><span key={i} className="size-6 rounded-lg border border-black/10" style={{backgroundColor:c}}/>)}<span className="ml-1 text-xs text-black/40">{brand.name} Brand Kit aktiv</span></div>}</div></details>
    </div>
     <aside className="w-full min-w-0 space-y-4 self-start xl:sticky xl:top-[84px] xl:col-start-2 xl:row-start-1 xl:row-span-3">
     {/* Future mobile planner slot: directly below the preview, before the collapsed settings. */}
     <section className="comic-card overflow-hidden rounded-[30px] border-2 border-[#171717] bg-[#e9e6df] p-3 shadow-[5px_5px_0_#171717] sm:p-5 lg:p-6"><div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2 text-xs font-black text-black/45"><DeviceMobile size={15}/> LIVE PREVIEW</div><span className="rounded-full bg-white/75 px-2.5 py-1 text-xs font-bold text-black/40">{videoAsset?'VIDEO':postMode==='carousel'?'CAROUSEL':media.length?'BILDPOST':'TEXTPOST'} · {FORMAT_CONFIG[format].label}</span></div>
      <div className="comic-card mx-auto w-full max-w-[min(100%,1080px)] overflow-hidden rounded-[24px] border-2 border-[#171717] bg-white shadow-[5px_5px_0_#171717]"><div className="flex items-center justify-between border-b border-black/[.06] px-4 py-3"><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-full text-xs font-black" style={{backgroundColor:brand?.secondary_color||'#ffe500'}}>{brand?.name.slice(0,1).toUpperCase()||'R'}</span><div><p className="text-xs font-black">{brand?.name||'Deine Marke'}</p><p className="text-xs text-black/35">{preview==='instagram'?'Instagram':preview==='facebook'?'Facebook':'LinkedIn'}</p></div></div><span className="text-lg font-black">···</span></div>
       <div ref={previewCanvasRef} className="relative flex flex-col justify-between overflow-hidden p-5" style={{aspectRatio:videoAsset?videoAsset.width+' / '+videoAsset.height:FORMAT_CONFIG[format].ratio,backgroundColor:brand?.background_color||'#f7f5f0',color:'#171717',touchAction:'none'}} >{videoAsset&&<video src={videoAsset.url} controls playsInline preload="metadata" className="absolute inset-0 size-full bg-black object-contain"/>}{current&&<div className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onLostPointerCapture={pointerUp}><img src={current.url} alt="Vorschau des ausgewählten Beitragsbildes" draggable={false} className="pointer-events-none absolute inset-0 size-full object-cover select-none" style={{filter:cssFilter(current.adjustments||DEFAULT_ADJUSTMENTS),willChange:editingImage?"transform":"auto",transition:editingImage?"none":"transform 180ms ease-out",transform:`translate(${current.x}px, ${current.y}px) scale(${current.scale}) rotate(${current.rotation}deg)`,transformOrigin:"center"}}/></div>}{current&&(current.adjustments||DEFAULT_ADJUSTMENTS).warmth!==0&&<div className="pointer-events-none absolute inset-0 z-[2]" style={{background:(current.adjustments||DEFAULT_ADJUSTMENTS).warmth>0?'rgba(255,145,35,'+(Math.abs((current.adjustments||DEFAULT_ADJUSTMENTS).warmth)/500)+')':'rgba(40,100,255,'+(Math.abs((current.adjustments||DEFAULT_ADJUSTMENTS).warmth)/700)+')',mixBlendMode:'soft-light'}}/>}{current&&(current.adjustments||DEFAULT_ADJUSTMENTS).vignette>0&&<div className="pointer-events-none absolute inset-0 z-[3]" style={{boxShadow:'inset 0 0 '+((current.adjustments||DEFAULT_ADJUSTMENTS).vignette*1.1)+'px rgba(0,0,0,'+((current.adjustments||DEFAULT_ADJUSTMENTS).vignette/100*.7)+')'}}/>}{layers.filter(l=>l.visible).sort((a,b)=>a.zIndex-b.zIndex).map(layer=><button type="button" key={layer.id} onClick={e=>{e.stopPropagation();setSelectedLayer(layer.id);setPanelMode('layers');setEffectsOpen(true);}} className={'absolute z-10 flex items-center justify-center text-center select-none touch-none '+(selectedLayer===layer.id?'ring-2 ring-[#ed1685] ring-offset-2 cursor-move':'cursor-pointer')} onPointerDown={e=>layerPointerDown(e,layer.id)} onPointerMove={layerPointerMove} onPointerUp={layerPointerUp} onPointerCancel={layerPointerUp} style={{left:layer.x+'%',top:layer.y+'%',width:layer.width+'%',minHeight:layer.height+'%',transform:'translate(-50%,-50%) rotate('+layer.rotation+'deg)',color:rgbaHex(layer.color,layer.colorOpacity??100),background:layer.type==='pixelate'?'rgba(12,12,12,.94)':(layer.type==='cta'||layer.type==='text')&&layer.shape==='outline'?'transparent':layer.type==='text'&&(layer.backgroundOpacity??0)<=0?'transparent':rgbaHex(layer.background,layer.backgroundOpacity??100),border:(layer.type==='cta'||layer.type==='text')&&layer.shape==='outline'?'3px solid '+rgbaHex(layer.background,layer.backgroundOpacity??100):layer.type==='pixelate'?'2px solid rgba(255,255,255,.9)':undefined,borderRadius:(layer.type==='cta'||layer.type==='text')?(layer.shape==='rounded'?'14px':layer.shape==='rect'?'2px':layer.shape==='flag'?'3px 20px 3px 20px':layer.shape==='circle'?'50%':'999px'):layer.type==='pixelate'?'2px':'10px',fontSize:Math.max(10,layer.fontSize*(previewCanvasRef.current?.clientWidth||300)/360),fontFamily:layer.fontFamily||'Arial',fontWeight:layer.fontWeight||900,lineHeight:1.15,padding:(layer.type==='cta'||layer.type==='text'&&(layer.backgroundOpacity??0)>0)?'3% 4%':'2%',textShadow:layer.type==='text'?(layer.color.toLowerCase()==='#ffffff'?'0 3px 14px rgba(0,0,0,.72)':'0 1px 5px rgba(255,255,255,.55)'):'none',backdropFilter:layer.type==='pixelate'?'blur(1px)':''}}>{layer.type==='sticker'?layer.emoji:layer.type==='pixelate'?<span aria-label='Verpixelter Bildbereich' className='pointer-events-none absolute inset-0' style={{backgroundImage:'linear-gradient(90deg,rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.22) 1px,transparent 1px),repeating-conic-gradient(rgba(255,255,255,.22) 0% 25%,rgba(0,0,0,.24) 0% 50%) 0 0/14px 14px',backgroundColor:'#343434'}}/>:layer.text}{selectedLayer===layer.id&&!layer.locked&&<><span onPointerDown={e=>layerPointerDown(e,layer.id,'resize')} onPointerMove={layerPointerMove} onPointerUp={layerPointerUp} onPointerCancel={layerPointerUp} className='absolute -bottom-2 -right-2 size-5 rounded-full border-2 border-white bg-[#ed1685] shadow-md' aria-label='Größe ändern'/><span className='pointer-events-none absolute -top-5 left-1/2 h-5 w-px -translate-x-1/2 bg-[#ed1685]'/><span onPointerDown={e=>layerPointerDown(e,layer.id,'rotate')} onPointerMove={layerPointerMove} onPointerUp={layerPointerUp} onPointerCancel={layerPointerUp} className='absolute -top-10 left-1/2 grid size-8 -translate-x-1/2 touch-none place-items-center rounded-full border-2 border-white bg-[#ed1685] text-white shadow-lg ring-2 ring-[#ed1685]/20' aria-label='Drehgriff'><ArrowClockwise size={15}/></span></>}</button>)}<div className="studio-canvas relative z-10 flex items-center justify-between"><span className="rounded-full bg-white/75 px-2.5 py-1 text-[8px] font-black tracking-[.16em]">{t('nextPost')}</span>{media.length>1&&<span className="rounded-full bg-black/65 px-2 py-1 text-xs font-bold text-white">{active+1} / {media.length}</span>}</div></div>
       {current&&<div className="mx-auto mt-2 flex w-full max-w-[min(100%,1080px)] items-center justify-between gap-2 rounded-2xl border border-black/[.07] bg-white/95 p-2 shadow-sm">
 <button type="button" aria-label="Effekte öffnen" title="Effekte" disabled={!canEdit} onClick={()=>{setPanelMode('effects');setEffectsOpen(true);}} aria-pressed={effectsOpen&&panelMode==='effects'} className={'grid size-11 shrink-0 place-items-center rounded-xl transition '+(effectsOpen&&panelMode==='effects'?'bg-[#ffe500] text-[#171717]':'hover:bg-[#fffbea]')}><MagicWand size={22} weight="fill"/></button>
 <span className="h-7 w-px bg-black/10"/>
 <button type="button" aria-label="Rückgängig" disabled={!history.length} onClick={undoCanvas} className="grid size-10 shrink-0 place-items-center rounded-xl hover:bg-black/5 disabled:opacity-30"><ArrowCounterClockwise size={18}/></button>
 <button type="button" aria-label="Wiederholen" disabled={!future.length} onClick={redoCanvas} className="grid size-10 shrink-0 place-items-center rounded-xl hover:bg-black/5 disabled:opacity-30"><ArrowRight size={18}/></button>
 <button type="button" aria-label="Ebenen öffnen" title="Ebenen" onClick={()=>{setPanelMode('layers');setEffectsOpen(true);}} aria-pressed={effectsOpen&&panelMode==='layers'} className={'grid size-11 shrink-0 place-items-center rounded-xl transition '+(effectsOpen&&panelMode==='layers'?'bg-[#171717] text-white':'hover:bg-black/5')}><SlidersHorizontal size={18}/></button>
</div>}
{current&&effectsOpen&&<div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={e=>{if(e.target===e.currentTarget)setEffectsOpen(false);}}>
 <section role="dialog" aria-modal="true" aria-label={panelMode==='effects'?'Effekte':'Ebenen'} className={'max-h-[60dvh] w-full max-w-[540px] overflow-y-auto rounded-t-[28px] bg-white p-4 pb-[max(18px,env(safe-area-inset-bottom))] shadow-2xl sm:max-h-[82vh] sm:rounded-[26px] sm:p-5 '+(sheetDragging?'transition-none':'transition-transform duration-200 ease-out')} style={{transform:sheetOffset>0?'translateY('+sheetOffset+'px)':undefined}} onKeyDown={e=>{if(e.key==='Escape')setEffectsOpen(false);}}>
  <div role="button" tabIndex={0} aria-label="Panel nach unten ziehen oder mit Enter schließen" className="mx-auto mb-3 flex h-7 w-16 touch-none cursor-grab items-center justify-center active:cursor-grabbing sm:hidden" onPointerDown={sheetPointerDown} onPointerMove={sheetPointerMove} onPointerUp={sheetPointerUp} onPointerCancel={sheetPointerCancel} onLostPointerCapture={sheetPointerCancel} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setEffectsOpen(false);}}}><span className="h-1.5 w-10 rounded-full bg-black/25"/></div>
  <div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-black tracking-[.16em] text-[#ed1685]">{t('design')}</p><h3 className="text-lg font-black">{panelMode==='effects'?'Effekte':selectedLayer?layers.find(l=>l.id===selectedLayer)?.type==='cta'?'CTA bearbeiten':layers.find(l=>l.id===selectedLayer)?.type==='pixelate'?'Pixelbereich bearbeiten':layers.find(l=>l.id===selectedLayer)?.type==='sticker'?'Sticker bearbeiten':'Text bearbeiten':'Ebenen'}</h3></div><button type="button" onClick={()=>setEffectsOpen(false)} aria-label="Schließen" className="grid size-10 place-items-center rounded-full bg-[#f3f1ec]"><X size={19}/></button></div>
  <CanvasEffectsPanel mode={panelMode} canUndo={history.length>0} canRedo={future.length>0} onUndo={undoCanvas} onRedo={redoCanvas} adjustments={current.adjustments||DEFAULT_ADJUSTMENTS} onAdjust={updateAdjustments} imageScale={current.scale} imageRotation={current.rotation} onImageTransform={updateActive} layers={layers} selectedLayer={selectedLayer} onSelectLayer={(id)=>{setSelectedLayer(id);setSelectedTarget(id||'image');}} onAddLayer={addLayer} onUpdateLayer={updateLayer} onRemoveLayer={removeLayer} canEdit={canEdit}/>
 </section>
</div>}
       <div className="border-t border-black/[.06] px-4 py-3"><div className="mb-2 flex items-center gap-4 text-lg"><span>♡</span><span>◯</span><span>↗</span></div><p className="line-clamp-5 whitespace-pre-wrap text-xs leading-4"><strong>{brand?.name||'deinemarke'}</strong> {postCaption||'Dein Beitragstext erscheint hier in der Vorschau.'}</p></div>
      </div>
      {current&&<div className="mx-auto mt-3 flex max-w-[360px] items-center justify-between gap-2 sm:hidden"><span className="text-xs font-semibold text-black/55">{t('dragHint')}</span><button type="button" onClick={()=>updateActive({scale:1,rotation:0,x:0,y:0,adjustments:DEFAULT_ADJUSTMENTS})} className="rounded-full bg-white px-3 py-2 text-xs font-bold">Reset</button><button type="button" onClick={()=>removeMedia(current.id)} className="rounded-full bg-red-50 px-3 py-2 text-xs font-bold text-red-600">Löschen</button></div>}
      {media.length>1&&<div className="mx-auto mt-3 flex max-w-[600px] items-center justify-between"><button type="button" onClick={()=>setActive(v=>Math.max(0,v-1))} disabled={active===0} className="grid size-10 place-items-center rounded-full bg-white/80 disabled:opacity-30" aria-label="Vorheriges Bild"><ArrowLeft size={17}/></button><span className="text-xs font-bold text-black/45">Slide {active+1} von {media.length}</span><button type="button" onClick={()=>setActive(v=>Math.min(media.length-1,v+1))} disabled={active===media.length-1} className="grid size-10 place-items-center rounded-full bg-white/80 disabled:opacity-30" aria-label="Nächstes Bild"><ArrowRight size={17}/></button></div>}
      <div className="mx-auto mt-3 flex w-full max-w-[min(100%,1080px)] items-center justify-center gap-2 rounded-2xl bg-white/75 p-2"><button type="button" onClick={()=>setPreview('instagram')} aria-label="Instagram-Vorschau" title="Instagram" aria-pressed={preview==='instagram'} className={'grid size-12 flex-1 place-items-center rounded-xl transition '+(preview==='instagram'?'border-2 border-[#171717] bg-[#ff2e93] text-white shadow-[3px_3px_0_#171717]':'border-2 border-transparent text-[#c13584] hover:bg-[#fff0f7]')}><InstagramLogo size={30} weight="fill"/></button><button type="button" onClick={()=>setPreview('facebook')} aria-label="Facebook-Vorschau" title="Facebook" aria-pressed={preview==='facebook'} className={'grid size-12 flex-1 place-items-center rounded-xl transition '+(preview==='facebook'?'border-2 border-[#171717] bg-[#ff2e93] text-white shadow-[3px_3px_0_#171717]':'border-2 border-transparent text-[#1877f2] hover:bg-[#eef5ff]')}><FacebookLogo size={30} weight="fill"/></button><button type="button" onClick={()=>setPreview('linkedin')} aria-label="LinkedIn-Vorschau" title="LinkedIn" aria-pressed={preview==='linkedin'} className={'grid size-12 flex-1 place-items-center rounded-xl transition '+(preview==='linkedin'?'border-2 border-[#171717] bg-[#ff2e93] text-white shadow-[3px_3px_0_#171717]':'border-2 border-transparent text-[#0a66c2] hover:bg-[#eef6fc]')}><LinkedinLogo size={30} weight="fill"/></button></div><p className="mt-3 hidden text-center text-xs leading-4 text-black/35 sm:block">{t('previewDisclaimer')}</p>
     </section>
      <section className="studio-module-card rounded-[24px] border-2 border-[#171717] bg-[#fffefa] p-4 shadow-[5px_5px_0_#171717] sm:p-5">
       <div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-[#fff0f7] text-[#ec238b]"><ClockCountdown size={18}/></span><div><p className="text-xs font-black tracking-[.18em] text-black/35">{t('planning')}</p><h3 className="text-sm font-black">{t('whenPost')}</h3></div></div>
       <div className="studio-schedule-fields mt-4 grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block min-w-0 w-full"><span className="mb-1.5 block text-xs font-bold text-black/55">Datum</span><span className="relative flex h-12 w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border-2 border-black/20 bg-[#f7f5f0] px-3 text-sm font-bold focus-within:border-[#ff2e93]"><CalendarBlank size={21} weight="bold" className="shrink-0 text-[#171717]"/><span className="min-w-0 flex-1 truncate tabular-nums">{scheduledAt?new Date(scheduledAt).toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"2-digit"}):"dd/mm/yy"}</span><input aria-label="Veröffentlichungsdatum" type="date" value={scheduledAt?localDateValue(scheduledAt):''} min={todayLocal()} onChange={e=>{const date=e.target.value;const time=scheduledAt?localTimeValue(scheduledAt):"09:00";const next=date?new Date(date+"T"+time).toISOString():'';setScheduledAt(next);if(scheduleInputRef.current)scheduleInputRef.current.value=next;}} className="studio-date-input absolute inset-0 h-full w-full cursor-pointer opacity-0" disabled={!canEdit}/></span></label>
        <label className="block min-w-0 w-full"><span className="mb-1.5 block text-xs font-bold text-black/55">Uhrzeit</span><span className="studio-time-control block h-12 w-full min-w-0 overflow-hidden rounded-xl border-2 border-black/20 bg-[#f7f5f0] focus-within:border-[#ff2e93]"><input aria-label="Veröffentlichungsuhrzeit" type="time" value={scheduledAt?localTimeValue(scheduledAt):''} onChange={e=>{const time=e.target.value;const date=scheduledAt?localDateValue(scheduledAt):'';const next=date&&time?new Date(date+"T"+time).toISOString():'';setScheduledAt(next);if(scheduleInputRef.current)scheduleInputRef.current.value=next;}} className="studio-time-input block h-full w-full min-w-0 max-w-full border-0 bg-transparent px-3 py-0 text-base font-semibold outline-none" disabled={!canEdit}/></span></label>
       </div>
       <div className="mt-3 flex w-full items-center justify-between gap-3">
        <Link href="/workspace/planner" title="Im Planner ansehen" aria-label="Im Planner ansehen" className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-[#171717] bg-[#ffe500] text-[#171717] shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#171717]"><CalendarBlank size={23} weight="fill"/></Link>
        {scheduledAt&&<button type="button" onClick={()=>{setScheduledAt('');if(scheduleInputRef.current)scheduleInputRef.current.value='';}} aria-label="Planung entfernen" title="Planung entfernen" className="studio-trash-button ml-auto grid size-11 shrink-0 place-items-center rounded-xl border-2 border-[#171717] bg-[#fff0f7] text-[#e9167b] shadow-[3px_3px_0_#171717] transition hover:bg-[#ff2e93] hover:text-white"><Trash size={23} weight="fill"/></button>}
       </div>
       {!scheduledAt&&<p className="mt-4 text-center text-sm leading-5 text-black/40">Ohne Termin bleibt der Beitrag ein Entwurf.</p>}
       {scheduledAt&&new Date(scheduledAt).getTime()<=Date.now()&&<p role="alert" className="mt-2 text-xs font-semibold text-red-600">{t('pastDate')}</p>}
      </section>
     
     
    </aside>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/[.08] bg-[#f7f5f0]/95 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"><SaveButton mobile scheduled={Boolean(scheduledAt)} preparing={preparingRender} disabled={!canEdit||(!caption.trim()&&!media.length&&!videoAsset)||(Boolean(scheduledAt)&&new Date(scheduledAt).getTime()<=Date.now())}/></div>
    <div className="fixed bottom-5 right-5 z-30 hidden sm:block"><SaveButton scheduled={Boolean(scheduledAt)} preparing={preparingRender} disabled={!canEdit||(!caption.trim()&&!media.length&&!videoAsset)||(Boolean(scheduledAt)&&new Date(scheduledAt).getTime()<=Date.now())}/></div>
   </form>
   {recent.length>0&&<section className="studio-drafts mt-10"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-[#ff2e93]"><Sparkle size={14} weight="fill"/>{t('pickUp')}</p><h2 className="mt-1 text-lg font-black">{t('recentDrafts')}</h2><p className="mt-1 text-[10px] text-black/40 sm:hidden">Wische nach links zum Archivieren oder rechts zum Löschen.</p></div><span className="rounded-full bg-[#ffe500] px-3 py-1.5 text-[10px] font-black">{recent.length} ENTWÜRFE</span></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{recent.map(item=><SwipeDraftCard key={item.id} item={item} canEdit={canEdit}/>) }</div></section>}
   <section className="comic-card studio-drafts mt-5 overflow-hidden rounded-[24px] border-2 border-[#171717] bg-[#fffefa] shadow-[5px_5px_0_#171717]"><details><summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4"><span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#f3f1ec] text-black/65"><Trash size={19}/></span><span><span className="block text-sm font-black">{t('trash')}</span><span className="mt-0.5 block text-xs text-black/40">{trash.length} {trash.length===1?'Entwurf':'Entwürfe'} · automatische Löschung nach 10 Tagen</span></span></span><CaretDown size={18}/></summary><div className="grid gap-2 border-t border-black/[.06] p-3 sm:grid-cols-2 xl:grid-cols-3">{trash.length===0?<p className="px-2 py-4 text-xs text-black/40">{t('emptyTrash')}</p>:trash.map(item=><article key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7f5f0] p-3"><div className="min-w-0"><p className="truncate text-xs font-bold">{item.title}</p><p className="mt-1 text-xs text-black/45">Endgültige Löschung am {new Date(new Date(item.deleted_at||item.updated_at).getTime()+10*86400000).toLocaleDateString('de-DE')}</p></div><form action={restoreDraftContentPiece}><input type="hidden" name="id" value={item.id}/><button type="submit" disabled={!canEdit} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-2.5 text-xs font-bold text-[#171717] shadow-sm disabled:opacity-40"><ArrowCounterClockwise size={16}/> Wiederherstellen</button></form></article>)}</div></details></section>
  </main>
  <input ref={assetPicker} type="file" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/quicktime,.mp4,.mov" multiple className="hidden" onChange={e=>{const input=e.currentTarget,files=Array.from(input.files||[]),videos=files.filter(file=>file.type.startsWith("video/")||/\.(mp4|mov)$/i.test(file.name));if(videos.length){if(videos.length!==1||files.length!==1){setMessage("Bitte entweder ein Video oder bis zu zehn Fotos auswählen.");input.value="";return;}void uploadVideoFile(videos[0]);}else uploadFiles(input.files);}}/>
 </div>;
}