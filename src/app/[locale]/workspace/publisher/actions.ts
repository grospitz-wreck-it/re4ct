'use server';

import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {inspectAndCrawl} from '@/lib/publisher/crawler';

const TERMS_VERSION='publisher-crawl-v1-2026-12-17';
const CONSENT_TEXT='Ich bestätige, dass ich die Website kontrolliere oder vom Rechteinhaber ausdrücklich dazu berechtigt bin, sie für diesen Zweck freizugeben. Ich ermächtige re4ct, die öffentlich erreichbaren Inhalte der angegebenen Domain im freigegebenen Umfang automatisiert abzurufen, technisch zu analysieren und als Quellenmaterial in meinem re4ct-Workspace für die Erstellung und Bearbeitung von Social-Media-Inhalten im Creation Studio bereitzustellen. Diese Freigabe überträgt keine Urheber- oder sonstigen Rechte an den Inhalten. Ich kann die Freigabe jederzeit mit Wirkung für die Zukunft widerrufen. Ein Abruf beginnt erst nach gesonderter Domain-Verifizierung und technischen Prüfungen durch re4ct.';

async function requirePublisher(){
 const supabase=await createClient();
 if(!supabase) throw new Error('Supabase ist nicht konfiguriert.');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) throw new Error('Bitte melde dich erneut an.');
 const admin=createAdminClient();
 const {data:roles,error}=await admin.from('platform_user_roles').select('role').eq('user_id',user.id).in('role',['publisher','platform_admin']).limit(1);
 if(error||!roles?.length) throw new Error('Für den Publisher-Bereich ist eine Publisher- oder Plattform-Admin-Rolle erforderlich.');
 return {user,admin};
}
function normalizeWebsite(input:string){
 let url:URL;
 try{url=new URL(input.trim());}catch{throw new Error('Bitte gib eine gültige Website-Adresse ein.');}
 if(url.protocol!=='https:'||url.username||url.password) throw new Error('Bitte verwende eine öffentliche HTTPS-Adresse ohne Zugangsdaten.');
 const host=url.hostname.toLowerCase().replace(/^www\./,'');
 if(!host||host==='localhost'||host.endsWith('.local')||!host.includes('.')) throw new Error('Diese Domain kann nicht freigegeben werden.');
 return {url:url.toString(),host};
}
export async function createPublisherSource(formData:FormData){
 const {user,admin}=await requirePublisher();
 if(formData.get('crawlConsent')!=='on') throw new Error('Bitte bestätige zuerst ausdrücklich die Crawl-Freigabe.');
 const website=normalizeWebsite(String(formData.get('websiteUrl')||''));
 const sourceId=randomUUID();
 const file=formData.get('signedDocument');
 let documentPath:string|null=null;
 if(file instanceof File&&file.size>0){
  if(file.type!=='application/pdf'||file.size>10*1024*1024) throw new Error('Bitte lade ein PDF mit maximal 10 MB hoch.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-') throw new Error('Die Datei ist kein gültiges PDF.');
  documentPath=user.id+'/'+sourceId+'/'+randomUUID()+'.pdf';
  const {error}=await admin.storage.from('publisher-consents').upload(documentPath,bytes,{contentType:'application/pdf',upsert:false});
  if(error) throw new Error('Das unterschriebene PDF konnte nicht sicher gespeichert werden.');
 }
 const authorizedAt=new Date().toISOString();
 const {error:sourceError}=await admin.from('publisher_sources').insert({
  id:sourceId,user_id:user.id,source_mode:'crawl',website_url:website.url,normalized_domain:website.host,
  status:'pending',crawl_authorized_at:authorizedAt,crawl_authorized_by:user.id,crawl_scope:['/'],verification_token:randomUUID()
 });
 if(sourceError){
  if(documentPath) await admin.storage.from('publisher-consents').remove([documentPath]);
  throw new Error('Die Website-Freigabe konnte nicht gespeichert werden.');
 }
 const {error:eventError}=await admin.from('publisher_source_consent_events').insert({
  source_id:sourceId,user_id:user.id,event_type:'granted',terms_version:TERMS_VERSION,terms_text:CONSENT_TEXT,
  website_url:website.url,normalized_domain:website.host,crawl_scope:['/'],signed_document_path:documentPath
 });
 if(eventError){
  await admin.from('publisher_sources').delete().eq('id',sourceId);
  if(documentPath) await admin.storage.from('publisher-consents').remove([documentPath]);
  throw new Error('Der Zustimmungsnachweis konnte nicht angelegt werden. Es wurde keine Freigabe gespeichert.');
 }
 revalidatePath('/workspace/publisher');
 revalidatePath('/abyss');
 return {ok:true,message:'Freigabe dokumentiert. Die Domain steht jetzt auf „Ausstehend“; es wird noch nichts gecrawlt.'};
}

export async function runPublisherPreflight(formData:FormData){
 const {user,admin}=await requirePublisher();
 const sourceId=String(formData.get('sourceId')||'');
 if(!sourceId) throw new Error('Quelle nicht gefunden.');
 const {data:source,error}=await admin.from('publisher_sources').select('id,website_url,normalized_domain,status,verification_token,verified_at').eq('id',sourceId).eq('user_id',user.id).eq('source_mode','crawl').maybeSingle();
 if(error||!source) throw new Error('Diese Quelle gehört nicht zu deinem Account.');
 if(source.status==='revoked') throw new Error('Eine widerrufene Quelle kann nicht geprüft werden.');
 if(!source.verification_token) throw new Error('Für diese Quelle fehlt der Verifizierungscode. Bitte lege sie erneut an.');
 try{
  const result=await inspectAndCrawl(source.website_url,source.normalized_domain,source.verification_token);
  const pages=result.pages;
  if(result.verified&&result.crawlReady&&pages.length){
   const {error:insertError}=await admin.from('publisher_crawl_pages').upsert(pages.map(page=>({source_id:source.id,user_id:user.id,page_url:page.url,title:page.title,content_excerpt:page.excerpt,http_status:page.status,fetched_at:result.checkedAt})),{onConflict:'source_id,page_url'});
   if(insertError) throw new Error('Die Testseiten konnten nicht sicher gespeichert werden.');
  }
  const update:Record<string,unknown>={preflight_checked_at:result.checkedAt,preflight_result:{dnsAddresses:result.dnsAddresses,robots:result.robots,sitemap:result.sitemap,verified:result.verified,crawlReady:result.crawlReady,pagesFetched:pages.length},last_crawl_error:null};
  if(result.verified) update.verified_at=source.verified_at||result.checkedAt;
  if(result.verified&&result.crawlReady&&pages.length){update.status='active';update.last_crawled_at=result.checkedAt;}
  const {error:updateError}=await admin.from('publisher_sources').update(update).eq('id',source.id).eq('user_id',user.id);
  if(updateError) throw new Error('Das Prüfergebnis konnte nicht gespeichert werden.');
  revalidatePath('/workspace/publisher');revalidatePath('/abyss');
  if(!result.verified) return {ok:true,message:'Technischer Preflight abgeschlossen. Für den Test-Crawl fehlt noch der DNS-Nachweis.',result:{...result,pages:[]}};
  if(!result.crawlReady) return {ok:true,message:'Domain verifiziert, aber robots.txt erlaubt den Abruf der Startseite nicht. Es wurde nichts gecrawlt.',result:{...result,pages:[]}};
  return {ok:true,message:pages.length?'Domain verifiziert: begrenzter Test-Crawl erfolgreich.':'Domain verifiziert, aber es wurden keine geeigneten HTML-Seiten gefunden.',result};
 }catch(e){
  const message=e instanceof Error?e.message:'Preflight fehlgeschlagen.';
  await admin.from('publisher_sources').update({preflight_checked_at:new Date().toISOString(),last_crawl_error:message}).eq('id',source.id).eq('user_id',user.id);
  throw new Error(message);
 }
}

export async function revokePublisherSource(formData:FormData){
 const {user,admin}=await requirePublisher();
 const sourceId=String(formData.get('sourceId')||'');
 if(!sourceId) throw new Error('Quelle nicht gefunden.');
 const {data:source,error:sourceError}=await admin.from('publisher_sources').select('id,website_url,normalized_domain,crawl_scope,status').eq('id',sourceId).eq('user_id',user.id).eq('source_mode','crawl').maybeSingle();
 if(sourceError||!source) throw new Error('Diese Quelle gehört nicht zu deinem Account.');
 if(source.status==='revoked') return {ok:true,message:'Diese Freigabe wurde bereits widerrufen.'};
 const {error:updateError}=await admin.from('publisher_sources').update({status:'revoked',updated_at:new Date().toISOString()}).eq('id',sourceId).eq('user_id',user.id);
 if(updateError) throw new Error('Die Freigabe konnte nicht widerrufen werden.');
 const {error:eventError}=await admin.from('publisher_source_consent_events').insert({
  source_id:source.id,user_id:user.id,event_type:'revoked',terms_version:TERMS_VERSION,
  terms_text:'Der Publisher hat die zuvor erteilte Crawl-Freigabe für die Zukunft widerrufen.',
  website_url:source.website_url,normalized_domain:source.normalized_domain,crawl_scope:source.crawl_scope||['/']
 });
 if(eventError) throw new Error('Freigabe widerrufen, aber der Audit-Eintrag konnte nicht geschrieben werden. Bitte kontaktiere den Support.');
 revalidatePath('/workspace/publisher');
 revalidatePath('/abyss');
 return {ok:true,message:'Freigabe widerrufen. Weitere Abrufe sind nicht erlaubt.'};
}
