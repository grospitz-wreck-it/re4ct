'use client';
import {useRef,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {ArrowCounterClockwise,Check,Image as ImageIcon,Minus,Plus,UploadSimple,X} from '@phosphor-icons/react';
import {createClient} from '@/lib/supabase/client';
type Props={workspaceId:string;userId:string;onClose:()=>void};
const types:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif'};
export function ImageComposer({workspaceId,userId,onClose}:Props){
 const t=useTranslations('studio.composer');
 const en=useLocale()==='en';
 const router=useRouter(),camera=useRef<HTMLInputElement>(null),gallery=useRef<HTMLInputElement>(null);
 const [file,setFile]=useState<File|null>(null),[url,setUrl]=useState(''),[piece,setPiece]=useState(''),[asset,setAsset]=useState('');
 const [dims,setDims]=useState({width:0,height:0}),[scale,setScale]=useState(1),[rotation,setRotation]=useState(0),[offset,setOffset]=useState({x:0,y:0});
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[saved,setSaved]=useState(false);
 const canvasRef=useRef<HTMLDivElement>(null);
 const drag=useRef<{id:number;x:number;y:number;ox:number;oy:number}|null>(null);
 const pinch=useRef<{distance:number;scale:number}|null>(null);
 async function pick(f?:File){
  if(!f)return;setMessage('');setSaved(false);
  if(!types[f.type]){setMessage(t('invalidType'));return;}
  if(f.size>10*1024*1024){setMessage(t('maxSize'));return;}
  try{const b=await createImageBitmap(f);if(b.width>12000||b.height>12000){b.close();setMessage(t('tooLarge'));return;}setDims({width:b.width,height:b.height});b.close();}
  catch{setMessage(en?'The image could not be read.':'Das Bild konnte nicht gelesen werden.');return;}
  if(url)URL.revokeObjectURL(url);setUrl(URL.createObjectURL(f));setFile(f);setPiece('');setAsset('');setScale(1);setRotation(0);setOffset({x:0,y:0});
 }
 function touchStart(e:React.TouchEvent<HTMLDivElement>){if(e.touches.length===2){const dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY;pinch.current={distance:Math.hypot(dx,dy),scale};}}
 function touchMove(e:React.TouchEvent<HTMLDivElement>){if(e.touches.length===2&&pinch.current){e.preventDefault();const dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY;setScale(Math.min(3,Math.max(.25,pinch.current.scale*Math.hypot(dx,dy)/pinch.current.distance)));}}
 function down(e:React.PointerEvent<HTMLDivElement>){if(!file||busy)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y};}
 function move(e:React.PointerEvent<HTMLDivElement>){const d=drag.current;if(d&&d.id===e.pointerId)setOffset({x:d.ox+e.clientX-d.x,y:d.oy+e.clientY-d.y});}
 async function save(){
  if(!file||busy||saved)return;setBusy(true);setMessage(en?'Saving image securely …':'Bild wird sicher gespeichert …');
  const db=createClient();let pid=piece,aid=asset,path='';
  try{
   if(!pid){const {data,error}=await db.from('content_pieces').insert({workspace_id:workspaceId,created_by:userId,title:file.name.replace(/\\.[^.]+$/,'').slice(0,160)||'Bildpost',content_type:'image_post',status:'draft',canvas_document:{version:1,width:1080,height:1350,elements:[]}}).select('id').single();if(error||!data)throw new Error(en?'Could not create image post.':'Bildpost konnte nicht angelegt werden.');pid=data.id;setPiece(pid);}
   if(!aid){aid=crypto.randomUUID();path=workspaceId+'/'+pid+'/'+aid+'.'+types[file.type];const {error}=await db.storage.from('content-media').upload(path,file,{contentType:file.type,upsert:false});if(error)throw new Error(error.message);
    const {error:metaError}=await db.from('content_media_assets').insert({id:aid,workspace_id:workspaceId,content_piece_id:pid,created_by:userId,storage_path:path,mime_type:file.type,byte_size:file.size,width:dims.width,height:dims.height});
    if(metaError){await db.storage.from('content-media').remove([path]);throw new Error(en?'Image uploaded, but asset metadata could not be saved.':'Bild wurde übertragen, Asset-Metadaten konnten nicht gespeichert werden.');}setAsset(aid);
   }
   const rect=canvasRef.current?.getBoundingClientRect();if(!rect?.width)throw new Error(en?'Canvas is not available.':'Arbeitsfläche ist nicht verfügbar.');
   const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
   const context=canvas.getContext('2d');if(!context){bitmap.close();throw new Error(en?'Image export is not supported on this device.':'Bildexport wird auf diesem Gerät nicht unterstützt.');}
   context.fillStyle='#f7f5f0';context.fillRect(0,0,1080,1350);
   const fit=Math.min(1080/dims.width,1350/dims.height),pixelRatio=1080/rect.width;
   context.translate(540+offset.x*pixelRatio,675+offset.y*pixelRatio);context.rotate(rotation*Math.PI/180);context.scale(scale,scale);
   context.drawImage(bitmap,-dims.width*fit/2,-dims.height*fit/2,dims.width*fit,dims.height*fit);bitmap.close();
   const rendered=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error(en?'Image export failed.':'Bildexport fehlgeschlagen.')),'image/jpeg',.92));
   const publicationPath=workspaceId+'/'+pid+'/publish-'+crypto.randomUUID()+'.jpg';
   const {error:renderUploadError}=await db.storage.from('content-media').upload(publicationPath,rendered,{contentType:'image/jpeg',upsert:false});
   if(renderUploadError)throw new Error((en?'Could not save the cropped publishing image: ':'Das zugeschnittene Veröffentlichungsbild konnte nicht gespeichert werden: ')+renderUploadError.message);
   const doc={version:1,width:1080,height:1350,elements:[{id:aid,type:'image',assetId:aid,x:offset.x,y:offset.y,width:dims.width,height:dims.height,rotation,scale,zIndex:1}]};
   const {error}=await db.from('content_pieces').update({canvas_document:doc,publication_media:{storage_path:publicationPath,storage_provider:'supabase',mime_type:'image/jpeg',width:1080,height:1350}}).eq('id',pid).eq('workspace_id',workspaceId);if(error){await db.storage.from('content-media').remove([publicationPath]);throw new Error(en?'Image uploaded, but layout could not be saved.':'Bild hochgeladen, aber Layout konnte nicht gespeichert werden.');}
   setSaved(true);setMessage(t('savedMessage'));router.refresh();
  }catch(e){setMessage(e instanceof Error?e.message:(en?'Saving failed.':'Speichern fehlgeschlagen.'));}
  finally{setBusy(false);}
 }
 function close(){if(url)URL.revokeObjectURL(url);onClose();}
 return <div role="dialog" aria-modal="true" aria-label={en?'Create image post':'Bildpost gestalten'} className="fixed inset-0 z-[100] flex flex-col bg-[#171717] text-white" style={{paddingTop:'env(safe-area-inset-top)',paddingBottom:'env(safe-area-inset-bottom)'}}>
  <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-3"><button onClick={close} aria-label={t("close")} className="grid size-11 place-items-center rounded-full hover:bg-white/10"><X size={21}/></button><div className="text-center"><p className="text-xs font-black">{t('composerTitle')}</p><p className="text-[9px] text-white/40">1080 × 1350 · 4:5</p></div><button onClick={save} disabled={!file||busy} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff2e93] px-4 text-[11px] font-black disabled:opacity-40">{busy?<span className="size-4 animate-spin rounded-full border-2 border-white border-r-transparent"/>:<Check size={16}/>}Sichern</button></header>
  <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-hidden px-3 py-3">
   <div className="flex w-full max-w-[620px] justify-between px-1 text-[10px] font-bold text-white/45"><span>{t('workspace')}</span><span>{file?dims.width+' × '+dims.height:(en?'No image yet':'Noch kein Bild')}</span></div>
   <div className="relative flex min-h-0 w-full max-w-[620px] flex-1 items-center justify-center overflow-hidden rounded-[24px] bg-[#292929] p-3 sm:p-5">
    <div ref={canvasRef} className="relative aspect-[4/5] h-full max-h-full w-auto max-w-full overflow-hidden rounded-xl bg-[#f7f5f0] shadow-2xl" style={{height:'min(100%, 76vh)'}}>
     <div className="absolute inset-0" onPointerDown={down} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onTouchStart={touchStart} onTouchMove={touchMove} onTouchEnd={()=>pinch.current=null} style={{touchAction:'none'}}>
      {url?<img src={url} alt={en?'Image on canvas':'Bild auf der Arbeitsfläche'} draggable={false} className="pointer-events-none absolute left-1/2 top-1/2 max-h-full max-w-full select-none object-contain" style={{transform:'translate(calc(-50% + '+offset.x+'px),calc(-50% + '+offset.y+'px)) rotate('+rotation+'deg) scale('+scale+')'}}/>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-[#171717]"><span className="grid size-14 place-items-center rounded-2xl bg-[#ffe500]"><ImageIcon size={28}/></span><p className="text-sm font-black">{t('canvasTitle')}</p><p className="max-w-[220px] text-[11px] leading-5 text-black/45">{t('canvasHelp')}</p></div>}
     </div>
    </div>
   </div>
   <div className="w-full max-w-[620px] shrink-0 rounded-[22px] bg-[#242424] p-3 sm:p-4">
    {!file?<div className="grid grid-cols-2 gap-2"><button onClick={()=>camera.current?.click()} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#ffe500] px-3 text-xs font-black text-[#171717]"><ImageIcon size={19}/>{en?'Take photo':'Foto aufnehmen'}</button><button onClick={()=>gallery.current?.click()} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white/10 px-3 text-xs font-bold"><UploadSimple size={19}/>{en?'From gallery':'Aus Galerie'}</button></div>:<div className="space-y-3">
     <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-white/55">{t('imageSize')}</span><div className="flex items-center gap-2"><button aria-label={t("shrink")} onClick={()=>setScale(v=>Math.max(.25,v-.1))} className="grid size-11 place-items-center rounded-xl bg-white/10"><Minus size={17}/></button><span className="w-12 text-center text-xs font-black tabular-nums">{Math.round(scale*100)}%</span><button aria-label={t("enlarge")} onClick={()=>setScale(v=>Math.min(3,v+.1))} className="grid size-11 place-items-center rounded-xl bg-white/10"><Plus size={17}/></button></div></div>
     <label className="flex items-center gap-3 text-[10px] font-bold text-white/55"><span className="w-14">{t('turn')}</span><input aria-label={t("rotateImage")} type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(Number(e.target.value))} className="min-w-0 flex-1 accent-[#ff2e93]"/><span className="w-10 text-right tabular-nums">{rotation}°</span></label>
     <div className="flex gap-2"><button onClick={()=>{setScale(1);setRotation(0);setOffset({x:0,y:0});}} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 text-[10px] font-bold"><ArrowCounterClockwise size={15}/>{en?'Reset':'Zurücksetzen'}</button><button onClick={()=>camera.current?.click()} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 text-[10px] font-bold"><ImageIcon size={15}/>{en?'Change image':'Bild wechseln'}</button></div>
    </div>}
    <p className="mt-3 text-center text-[9px] leading-4 text-white/35">{file?(en?'Drag the image on the canvas · adjust size and rotation below':'Bild auf der Fläche ziehen · Größe und Drehung unten anpassen'):(en?'JPEG, PNG, WebP or AVIF · 10 MB maximum':'JPEG, PNG, WebP oder AVIF · maximal 10 MB')}</p>
   </div>
   {message&&<p role={saved?'status':'alert'} className={'max-w-[620px] text-center text-[10px] '+(saved?'text-emerald-300':'text-amber-200')}>{message}</p>}
  </main>
  <input ref={camera} type="file" accept="image/jpeg,image/png,image/webp,image/avif" capture="environment" className="hidden" onChange={e=>pick(e.target.files?.[0])}/>
  <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={e=>pick(e.target.files?.[0])}/>
 </div>;
}
