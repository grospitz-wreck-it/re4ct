'use client';
import {useMemo,useRef,useState} from 'react';
import {ChatCircleDots,InstagramLogo,FacebookLogo,LinkedinLogo,ShareNetwork,MagnifyingGlass,PaperPlaneTilt,CheckCircle,Eye,Trash,ArrowSquareOut,CircleNotch,Check} from '@phosphor-icons/react';

type SyncState={last_synced_at:string|null;sync_status:'ok'|'missing_scope'|'error';sync_error:string|null}|null;
type Account={id:string;provider:string;account_type:string;name:string;username:string|null;is_enabled:boolean;commentAccess:'available'|'permission_missing';replyAccess:'available'|'permission_missing';sync:SyncState};
type Comment={id:string;social_account_id:string;external_comment_id:string;external_post_id:string;external_parent_comment_id:string|null;author_name:string;message:string;created_at_platform:string;permalink:string|null;post_text:string|null;post_permalink:string|null;is_from_account:boolean;inbox_status:'unread'|'open'|'done';account:Account|null};
const copy={
 de:{title:'Kommentare',subtitle:'Alle Gespräche deiner Social-Kanäle an einem Ort.',all:'Alle',unread:'Ungelesen',open:'Offen',done:'Erledigt',search:'Kommentare durchsuchen…',allPlatforms:'Alle Plattformen',allAccounts:'Alle Accounts',reply:'Antwort schreiben…',send:'Antwort senden',post:'Beitrag öffnen',noComments:'Noch keine Kommentare gefunden',noCommentsHint:'Sobald Kommentare synchronisiert wurden, erscheinen sie hier automatisch.',accessWarning:'Antworten ist für diesen Account nicht freigeschaltet.',sent:'Antwort veröffentlicht.',failed:'Aktion fehlgeschlagen. Bitte erneut versuchen.',emptySearch:'Keine passenden Kommentare gefunden.',account:'Account',platform:'Plattform',delete:'Löschen',markDone:'Erledigt',postLabel:'Beitrag',own:'Dein Account',replyUnavailable:'Antworten ist mit den aktuellen Plattform-Berechtigungen nicht möglich.',deleteFailed:'Kommentar konnte nicht aus der Inbox entfernt werden.',doneFailed:'Kommentar konnte nicht erledigt werden.'},
 en:{title:'Comments',subtitle:'All conversations across your social channels in one place.',all:'All',unread:'Unread',open:'Open',done:'Done',search:'Search comments…',allPlatforms:'All platforms',allAccounts:'All accounts',reply:'Write a reply…',send:'Send reply',post:'Open post',noComments:'No comments yet',noCommentsHint:'Comments will appear here automatically after the first sync.',accessWarning:'Replies are not enabled for this account.',sent:'Reply published.',failed:'Action failed. Please try again.',emptySearch:'No matching comments found.',account:'Account',platform:'Platform',delete:'Delete',markDone:'Done',postLabel:'Post',own:'Your account',replyUnavailable:'Replies are unavailable with the current platform permissions.',deleteFailed:'Could not remove the comment from the inbox.',doneFailed:'Could not mark the comment as done.'}
};
type Copy=typeof copy.de;
function platformMeta(account:Account|null){
 if(!account)return {label:'Social',Icon:ShareNetwork,color:'#171717'};
 if(account.account_type==='instagram_professional')return {label:'Instagram',Icon:InstagramLogo,color:'#e9167b'};
 if(account.account_type==='facebook_page')return {label:'Facebook',Icon:FacebookLogo,color:'#1877f2'};
 if(account.provider==='linkedin')return {label:'LinkedIn',Icon:LinkedinLogo,color:'#0a66c2'};
 return {label:account.provider,Icon:ShareNetwork,color:'#171717'};
}
function formatDate(value:string,locale:'de'|'en'){return new Intl.DateTimeFormat(locale==='de'?'de-DE':'en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(value));}
function StatusPill({status,locale}:{status:Comment['inbox_status'];locale:'de'|'en'}){
 const labels=locale==='de'?{unread:'Ungelesen',open:'Offen',done:'Erledigt'}:{unread:'Unread',open:'Open',done:'Done'};
 const styles={unread:'bg-[#fff0f7] text-[#c20d69]',open:'bg-[#fff8d8] text-[#8b6a00]',done:'bg-[#e9f8ef] text-[#168447]'};
 return <span className={'rounded-full px-2 py-0.5 text-[9px] font-black '+styles[status]}>{labels[status]}</span>;
}
function SwipeCommentCard({comment,account,locale,t,expanded,thread,onExpand,onDone,onDelete,onReply}:{comment:Comment;account:Account|null;locale:'de'|'en';t:Copy;expanded:boolean;thread:Comment[];onExpand:()=>void;onDone:()=>Promise<boolean>;onDelete:()=>Promise<boolean>;onReply:(message:string)=>Promise<boolean>}){
 const meta=platformMeta(account),Icon=meta.Icon;
 const [mode,setMode]=useState<'delete'|'done'|null>(null),[pending,setPending]=useState(false),[reply,setReply]=useState(''),[feedback,setFeedback]=useState('');
 const start=useRef<{x:number;y:number}|null>(null),suppressClick=useRef(false);
 async function runAction(action:'delete'|'done'){
  if(pending)return;setPending(true);setFeedback('');
  try{const ok=action==='delete'?await onDelete():await onDone();if(ok){setMode(null);return;}setFeedback(action==='delete'?t.deleteFailed:t.doneFailed);}
  catch{setFeedback(action==='delete'?t.deleteFailed:t.doneFailed);}
  finally{setPending(false);}
 }
 async function sendReply(){
  if(!reply.trim()||pending)return;setPending(true);setFeedback('');
  try{if(await onReply(reply.trim())){setReply('');setFeedback(t.sent);}else setFeedback(t.failed);}
  catch{setFeedback(t.failed);}finally{setPending(false);}
 }
 const postTitle=comment.post_text?.trim()||t.postLabel;
 return <article className="comic-card relative overflow-hidden rounded-xl border-2 border-[#171717] bg-white shadow-[3px_3px_0_#171717]">
  <div className="absolute inset-y-0 left-0 w-[104px] bg-[#e63232] sm:hidden">
   <button type="button" onClick={()=>void runAction('delete')} disabled={pending} className="flex h-full w-full flex-col items-center justify-center gap-1 text-white disabled:opacity-50"><Trash size={21} weight="bold"/><span className="text-[11px] font-black">{t.delete}</span></button>
  </div>
  <div className="absolute inset-y-0 right-0 w-[104px] bg-[#f4d43b] sm:hidden">
   <button type="button" onClick={()=>void runAction('done')} disabled={pending||comment.inbox_status==='done'} className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#27220b] disabled:opacity-50"><CheckCircle size={21} weight="bold"/><span className="text-[11px] font-black">{t.markDone}</span></button>
  </div>
  <div className="relative min-h-full bg-[#fffefa] transition-transform duration-150 ease-out touch-pan-y" style={{transform:mode==='delete'?'translateX(104px)':mode==='done'?'translateX(-104px)':'translateX(0)',opacity:pending?.65:1}} onPointerDown={e=>{if(e.pointerType==='mouse')return;start.current={x:e.clientX,y:e.clientY};suppressClick.current=false;}} onPointerUp={e=>{if(e.pointerType==='mouse'||!start.current)return;const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y;start.current=null;if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)*1.15){suppressClick.current=true;setMode(dx>0?'delete':'done');}}} onPointerCancel={()=>{start.current=null;}}>
   <div className="relative p-3 sm:p-3.5">
    <button type="button" onClick={e=>{if(suppressClick.current){e.preventDefault();suppressClick.current=false;return;}if(mode){setMode(null);return;}onExpand();}} className="block w-full text-left">
     <div className="flex items-center gap-2 pr-20 sm:pr-20">
      <span className="grid size-7 shrink-0 place-items-center rounded-lg" style={{background:meta.color+'18',color:meta.color}}><Icon size={16} weight="fill"/></span>
      <span className="min-w-0 flex-1 truncate text-[10px] font-black">{comment.author_name}</span>
      <span className="shrink-0 text-[9px] font-semibold text-black/35">{formatDate(comment.created_at_platform,locale)}</span>
     </div>
     <div className="mt-2 flex items-center gap-1.5 min-w-0">
      <span className="shrink-0 text-[8px] font-black uppercase tracking-[.12em] text-black/35">{t.postLabel}</span>
      <span className="min-w-0 truncate text-[10px] font-bold text-black/55">{postTitle}</span>
     </div>
     <p className="mt-1.5 line-clamp-3 whitespace-pre-wrap break-words text-[12px] leading-[1.55] text-black/80">{comment.message}</p>
     <div className="mt-2 flex items-center gap-2">
      <span className="truncate text-[9px] font-semibold text-black/35">{meta.label} · {account?.name||''}</span>
      <StatusPill status={comment.inbox_status} locale={locale}/>
      {thread.length>0&&<span className="text-[9px] font-semibold text-black/35">{thread.length} {locale==='de'?'Antworten':'replies'}</span>}
     </div>
    </button>
    {comment.post_permalink&&<a href={comment.post_permalink} target="_blank" rel="noreferrer" aria-label={t.post} title={t.post} className="absolute bottom-3.5 right-3.5 grid size-7 place-items-center rounded-lg bg-black/[.045] text-black/50 hover:bg-[#ffe500] hover:text-black"><ArrowSquareOut size={14}/></a>}
    <div className="absolute right-3 top-3 hidden items-center gap-1 sm:flex">
     <button type="button" onClick={()=>void runAction('done')} disabled={pending||comment.inbox_status==='done'} title={t.markDone} aria-label={t.markDone} className="grid size-8 place-items-center rounded-lg bg-[#ffe500] text-[#171717] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40"><Check size={17} weight="bold"/></button>
     <button type="button" onClick={()=>void runAction('delete')} disabled={pending} title={t.delete} aria-label={t.delete} className="grid size-8 place-items-center rounded-lg bg-[#e63232] text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40"><Trash size={17} weight="bold"/></button>
    </div>
   </div>
   {expanded&&<div className="border-t border-black/[.08] bg-[#faf8f3] p-3">
    {thread.map(item=><div key={item.id} className={'mb-2 max-w-[94%] rounded-xl px-3 py-2 '+(item.is_from_account?'ml-auto bg-[#fff0f7]':'bg-white')}><div className="mb-1 flex items-center justify-between gap-2"><b className="text-[9px] font-black">{item.is_from_account?t.own:item.author_name}</b><time className="text-[8px] text-black/35">{formatDate(item.created_at_platform,locale)}</time></div><p className="whitespace-pre-wrap break-words text-[10px] leading-4 text-black/75">{item.message}</p></div>)}
    {account?.provider==='meta'&&account.commentAccess==='available'&&account.replyAccess==='available'?<form onSubmit={e=>{e.preventDefault();void sendReply();}} className="flex items-end gap-2"><textarea value={reply} onChange={e=>setReply(e.target.value)} rows={2} maxLength={2000} placeholder={t.reply} className="min-h-10 flex-1 resize-y rounded-lg border border-black/10 bg-white px-2.5 py-2 text-[11px] outline-none focus:border-[#e9167b]"/><button type="submit" disabled={pending||!reply.trim()} aria-label={t.send} className="grid size-9 shrink-0 place-items-center rounded-lg border-2 border-[#171717] bg-[#ffe500] shadow-[2px_2px_0_#171717] disabled:opacity-40">{pending?<CircleNotch className="animate-spin" size={16}/>:<PaperPlaneTilt size={16} weight="fill"/>}</button></form>:<p className="text-[10px] text-black/45">{t.replyUnavailable}</p>}
    {feedback&&<p role="status" className="mt-2 text-[10px] font-bold text-[#168447]">{feedback}</p>}
   </div>}
  </div>
  {pending&&<div className="absolute inset-0 pointer-events-none bg-white/25"/>}
 </article>;
}
export function CommentsInbox({locale,accounts,comments,loadError,schemaReady}:{locale:'de'|'en';accounts:Account[];comments:Comment[];loadError:boolean;schemaReady:boolean}){
 const t=copy[locale],[statusFilter,setStatusFilter]=useState('all'),[platformFilter,setPlatformFilter]=useState('all'),[accountFilter,setAccountFilter]=useState('all'),[search,setSearch]=useState('');
 const [rows,setRows]=useState(comments),[expandedId,setExpandedId]=useState<string|null>(null);
 const roots=rows.filter(comment=>!comment.external_parent_comment_id);
 const filtered=useMemo(()=>roots.filter(comment=>{
  const account=accounts.find(item=>item.id===comment.social_account_id),matchesStatus=statusFilter==='all'||comment.inbox_status===statusFilter;
  const matchesPlatform=platformFilter==='all'||(platformFilter==='meta'&&account?.provider==='meta')||(platformFilter==='linkedin'&&account?.provider==='linkedin')||(platformFilter==='instagram'&&account?.account_type==='instagram_professional')||(platformFilter==='facebook'&&account?.account_type==='facebook_page');
  const matchesAccount=accountFilter==='all'||comment.social_account_id===accountFilter,term=search.trim().toLowerCase();
  const matchesSearch=!term||[comment.message,comment.author_name,comment.post_text,account?.name,account?.username].some(value=>value?.toLowerCase().includes(term));
  return matchesStatus&&matchesPlatform&&matchesAccount&&matchesSearch;
 }),[roots,accounts,statusFilter,platformFilter,accountFilter,search]);
 const unreadCount=roots.filter(comment=>comment.inbox_status==='unread').length,openCount=roots.filter(comment=>comment.inbox_status==='open').length,doneCount=roots.filter(comment=>comment.inbox_status==='done').length;
 async function updateStatus(comment:Comment,status:Comment['inbox_status']){
  try{const response=await fetch('/api/social/comments/'+comment.id+'/status',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});if(!response.ok)return false;setRows(current=>current.map(row=>row.id===comment.id?{...row,inbox_status:status}:row));return true;}catch{return false;}
 }
 async function deleteComment(comment:Comment){
  try{const response=await fetch('/api/social/comments/'+comment.id+'/status',{method:'DELETE'});if(!response.ok)return false;setRows(current=>current.filter(row=>row.id!==comment.id&&row.external_parent_comment_id!==comment.external_comment_id));if(expandedId===comment.id)setExpandedId(null);return true;}catch{return false;}
 }
 async function sendReply(comment:Comment,message:string){
  try{
   const response=await fetch('/api/social/comments/'+comment.id+'/reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
   const result=await response.json().catch(()=>null);if(!response.ok||!result?.ok)return false;
   if(result.comment)setRows(current=>[...current,{id:result.comment.id,social_account_id:comment.social_account_id,external_comment_id:result.comment.external_comment_id,external_post_id:comment.external_post_id,external_parent_comment_id:comment.external_comment_id,author_name:result.comment.author_name,message:result.comment.message,created_at_platform:result.comment.created_at_platform,permalink:null,post_text:comment.post_text,post_permalink:comment.post_permalink,is_from_account:true,inbox_status:'open',account:comment.account}]);
   return true;
  }catch{return false;}
 }
 function toggleExpanded(comment:Comment){if(expandedId===comment.id){setExpandedId(null);return;}setExpandedId(comment.id);if(comment.inbox_status==='unread')void updateStatus(comment,'open');}
 return <main className="relative min-h-[calc(100vh-76px)] overflow-hidden px-3 pb-10 pt-4 text-[#171717] sm:px-6 lg:px-8">
  <div className="relative z-10 mx-auto max-w-[1500px]">
   <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
    <div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-[#ffe500] shadow-[3px_3px_0_#ff2e93]"><ChatCircleDots size={20} weight="bold"/></span><div><h1 className="text-2xl font-black leading-none tracking-[-.06em]">{t.title}<span className="text-[#ff2e93]">!</span></h1><p className="mt-1 text-[9px] font-bold uppercase tracking-[.13em] text-black/35">{t.subtitle}</p></div></div>
    <div className="flex flex-wrap items-center gap-2">
     <label className="flex h-9 items-center gap-1.5 rounded-lg border border-black/10 bg-[#fffefa] px-2.5 text-[11px] font-bold"><ShareNetwork size={14}/><span className="sr-only">{t.platform}</span><select value={platformFilter} onChange={e=>{setPlatformFilter(e.target.value);setAccountFilter('all');}} className="max-w-32 bg-transparent outline-none"><option value="all">{t.allPlatforms}</option><option value="meta">Meta</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="linkedin">LinkedIn</option></select></label>
     <label className="flex h-9 items-center gap-1.5 rounded-lg border border-black/10 bg-[#fffefa] px-2.5 text-[11px] font-bold"><span className="sr-only">{t.account}</span><select value={accountFilter} onChange={e=>setAccountFilter(e.target.value)} className="max-w-40 bg-transparent outline-none"><option value="all">{t.allAccounts}</option>{accounts.map(account=><option key={account.id} value={account.id}>{account.name}</option>)}</select></label>
     <label className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-black/10 bg-[#fffefa] px-2.5 text-[11px] font-semibold sm:max-w-56"><MagnifyingGlass size={14}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search} className="min-w-0 flex-1 bg-transparent text-[11px] outline-none"/></label>
    </div>
   </div>
   {(loadError||!schemaReady)&&<div role="status" className="mb-3 rounded-lg border border-[#ffe500] bg-[#fffbea] p-2.5 text-[10px] font-semibold text-black/65">{schemaReady?'Some comment data could not be loaded.':'The comments database is not configured for this area yet.'}</div>}
   <div className="mb-4 flex flex-wrap items-center gap-1.5">
    {[{id:'all',label:t.all,count:roots.length},{id:'unread',label:t.unread,count:unreadCount},{id:'open',label:t.open,count:openCount},{id:'done',label:t.done,count:doneCount}].map(item=><button key={item.id} type="button" onClick={()=>setStatusFilter(item.id)} className={'inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[10px] font-black transition '+(statusFilter===item.id?'border-[#171717] bg-[#ffe500] shadow-[2px_2px_0_#171717]':'border-black/10 bg-[#fffefa] text-black/55 hover:border-black/30')}>{item.label}<span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[9px] tabular-nums">{item.count}</span></button>)}
   </div>
   {filtered.length?<div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
    {filtered.map(comment=>{
     const account=accounts.find(item=>item.id===comment.social_account_id)||null;
     const thread=rows.filter(item=>item.external_parent_comment_id===comment.external_comment_id).sort((a,b)=>new Date(a.created_at_platform).getTime()-new Date(b.created_at_platform).getTime());
     return <SwipeCommentCard key={comment.id} comment={comment} account={account} locale={locale} t={t} expanded={expandedId===comment.id} thread={thread} onExpand={()=>toggleExpanded(comment)} onDone={()=>updateStatus(comment,'done')} onDelete={()=>deleteComment(comment)} onReply={message=>sendReply(comment,message)}/>;
    })}
   </div>:<div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-black/10 bg-[#fffefa]/70 px-6 text-center"><span className="grid size-12 place-items-center rounded-xl bg-[#ffe500]"><ChatCircleDots size={24}/></span><p className="mt-3 text-sm font-black">{roots.length?t.emptySearch:t.noComments}</p><p className="mt-1 max-w-xs text-[10px] leading-5 text-black/45">{t.noCommentsHint}</p></div>}
  </div>
 </main>;
}
