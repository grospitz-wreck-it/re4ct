'use server';

import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {inspectAndCrawl} from '@/lib/publisher/crawler';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';

const TERMS_VERSION='publisher-crawl-v1-2026-12-17';
const CONSENT_TEXT_EN='I confirm that I control this website or have explicit authorization from the rights holder to approve it for this purpose. I authorize re4ct to automatically retrieve and technically analyze publicly accessible content from the specified domain within the approved scope and make it available as source material in my re4ct workspace for creating and editing social media content in the Creation Studio. This authorization does not transfer copyright or any other rights to the content. I may revoke this authorization at any time with effect for the future. Retrieval will only begin after separate domain verification and technical checks by re4ct.';
const CONSENT_TEXT='Ich bestätige, dass ich die Website kontrolliere oder vom Rechteinhaber ausdrücklich dazu berechtigt bin, sie für diesen Zweck freizugeben. Ich ermächtige re4ct, die öffentlich erreichbaren Inhalte der angegebenen Domain im freigegebenen Umfang automatisiert abzurufen, technisch zu analysieren und als Quellenmaterial in meinem re4ct-Workspace für die Erstellung und Bearbeitung von Social-Media-Inhalten im Creation Studio bereitzustellen. Diese Freigabe überträgt keine Urheber- oder sonstigen Rechte an den Inhalten. Ich kann die Freigabe jederzeit mit Wirkung für die Zukunft widerrufen. Ein Abruf beginnt erst nach gesonderter Domain-Verifizierung und technischen Prüfungen durch re4ct.';

async function requirePublisher(){
 const supabase=await createClient();
 if(!supabase) throw new Error('Supabase ist nicht konfiguriert.');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) throw new Error('Bitte melde dich erneut an.');
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership) throw new Error('Kein aktiver Workspace ausgewählt.');
 if(!['owner','admin'].includes(membership.role)) throw new Error('Publisher-Quellen dürfen nur Owner oder ausdrücklich delegierte Admins verwalten.');
 const admin=createAdminClient();
 const {data:roles,error:roleError}=await admin.from('platform_user_roles').select('role').eq('user_id',user.id).in('role',['publisher','platform_admin']).limit(1);
 if(roleError||!roles?.length) throw new Error('Für den Publisher-Bereich ist eine Publisher- oder Plattform-Admin-Rolle erforderlich.');
 if(membership.role==='admin'){
  const {data:delegation,error}=await admin.from('workspace_publisher_admins').select('user_id').eq('workspace_id',membership.workspace_id).eq('user_id',user.id).maybeSingle();
  if(error||!delegation) throw new Error('Für Publisher-Verwaltung fehlt die ausdrückliche Delegation des Workspace-Owners.');
 }
 const entitlements=await getWorkspaceEntitlements(supabase,membership.workspace_id);
 if(!hasWorkspaceFeature(entitlements,'publisher.n18t')) throw new Error('N18T/Publisher ist für diesen Workspace nicht freigeschaltet. Bitte Business aktivieren.');
 return {user,admin,workspaceId:membership.workspace_id};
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
 const {user,admin,workspaceId}=await requirePublisher();
 const isEnglish=formData.get('locale')==='en';
 const termsVersion=TERMS_VERSION+(isEnglish?'-en':'-de');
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
  id:sourceId,user_id:user.id,workspace_id:workspaceId,source_mode:'crawl',website_url:website.url,normalized_domain:website.host,
  status:'pending',crawl_authorized_at:authorizedAt,crawl_authorized_by:user.id,crawl_scope:['/'],verification_token:randomUUID()
 });
 if(sourceError){
  if(documentPath) await admin.storage.from('publisher-consents').remove([documentPath]);
  throw new Error('Die Website-Freigabe konnte nicht gespeichert werden.');
 }
 const {error:eventError}=await admin.from('publisher_source_consent_events').insert({
  source_id:sourceId,user_id:user.id,event_type:'granted',terms_version:termsVersion,terms_text:isEnglish?CONSENT_TEXT_EN:CONSENT_TEXT,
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
 const {user,admin,workspaceId}=await requirePublisher();
 const sourceId=String(formData.get('sourceId')||'');
 if(!sourceId) throw new Error('Quelle nicht gefunden.');
 const {data:source,error}=await admin.from('publisher_sources').select('id,website_url,normalized_domain,status,verification_token,verified_at').eq('id',sourceId).eq('workspace_id',workspaceId).eq('source_mode','crawl').maybeSingle();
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
  const {error:updateError}=await admin.from('publisher_sources').update(update).eq('id',source.id).eq('workspace_id',workspaceId);
  if(updateError) throw new Error('Das Prüfergebnis konnte nicht gespeichert werden.');
  revalidatePath('/workspace/publisher');revalidatePath('/abyss');
  if(!result.verified) return {ok:true,message:'Technischer Preflight abgeschlossen. Für den Test-Crawl fehlt noch der DNS-Nachweis.',result:{...result,pages:[]}};
  if(!result.crawlReady) return {ok:true,message:'Domain verifiziert, aber robots.txt erlaubt den Abruf der Startseite nicht. Es wurde nichts gecrawlt.',result:{...result,pages:[]}};
  return {ok:true,message:pages.length?'Domain verifiziert: begrenzter Test-Crawl erfolgreich.':'Domain verifiziert, aber es wurden keine geeigneten HTML-Seiten gefunden.',result};
 }catch(e){
  const message=e instanceof Error?e.message:'Preflight fehlgeschlagen.';
  await admin.from('publisher_sources').update({preflight_checked_at:new Date().toISOString(),last_crawl_error:message}).eq('id',source.id).eq('workspace_id',workspaceId);
  throw new Error(message);
 }
}


const MAPPING_FORMATS=['auto','schema_org','rss','atom','newsml_g2','nitf','custom_json','html'] as const;
const MAPPING_FIELDS=new Set(['headline','subheadline','teaser','body','author','publisher','source','canonicalUrl','publishedAt','updatedAt','language','section','keywords','images','imageUrl','imageAlt','imageCaption','imagePhotographer','imageCreditLine','imageCopyright','imageRightsUsageTerms','copyright','rightsUsageTerms','attributionRequired']);
function validateFieldMap(value:unknown):Record<string,string|string[]>{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Das Mapping muss ein JSON-Objekt sein.');
 const result:Record<string,string|string[]>={};
 for(const [key,raw] of Object.entries(value as Record<string,unknown>)){
  if(!MAPPING_FIELDS.has(key))throw new Error('Unbekanntes Zielfeld im Mapping: '+key);
  const paths=Array.isArray(raw)?raw:[raw];
  if(!paths.length||paths.length>12||paths.some(path=>typeof path!=='string'||!path.trim()||path.length>240||! /^[A-Za-z0-9_:@$.-]+(?:\[\d+\])?(?:\.[A-Za-z0-9_:@$.-]+(?:\[\d+\])?)*$/.test(path)||/(^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/.test(path)))throw new Error('Ungültiger Feldpfad für '+key+'. Erlaubt sind einfache Objektpfade und Array-Indizes.');
  result[key]=Array.isArray(raw)?paths as string[]:String(raw);
 }
 return result;
}
export async function savePublisherFieldMapping(formData:FormData){
 const {user,admin,workspaceId}=await requirePublisher();
 const sourceId=String(formData.get('sourceId')||'');
 const sourceFormat=String(formData.get('sourceFormat')||'auto');
 if(!sourceId)throw new Error('Quelle nicht gefunden.');
 if(!MAPPING_FORMATS.includes(sourceFormat as typeof MAPPING_FORMATS[number]))throw new Error('Unbekanntes Quellformat.');
 let fieldMap:Record<string,string|string[]>;
 try{fieldMap=validateFieldMap(JSON.parse(String(formData.get('fieldMap')||'{}')));}catch(error){throw new Error(error instanceof Error?error.message:'Das Mapping ist kein gültiges JSON.');}
 const {data:source,error:sourceError}=await admin.from('publisher_sources').select('id,user_id,workspace_id,status').eq('id',sourceId).eq('workspace_id',workspaceId).maybeSingle();
 if(sourceError||!source)throw new Error('Diese Quelle gehört nicht zu deinem Account.');
 if(source.status==='revoked')throw new Error('Für eine widerrufene Quelle kann kein Mapping gespeichert werden.');
 const {data:existing}=await admin.from('publisher_field_mappings').select('id,mapping_version').eq('source_id',sourceId).maybeSingle();
 const {error}=await admin.from('publisher_field_mappings').upsert({
  source_id:sourceId,user_id:user.id,workspace_id:source.workspace_id,source_format:sourceFormat,
  mapping_version:(existing?.mapping_version||0)+1,field_map:fieldMap,is_active:true,updated_at:new Date().toISOString()
 },{onConflict:'source_id'});
 if(error)throw new Error('Das Feld-Mapping konnte nicht gespeichert werden.');
 revalidatePath('/workspace/publisher');
 return {ok:true,message:'Feld-Mapping gespeichert. Neue Importe verwenden ab jetzt Version '+((existing?.mapping_version||0)+1)+'.'};
}

export async function revokePublisherSource(formData:FormData){
 const {user,admin,workspaceId}=await requirePublisher();
 const sourceId=String(formData.get('sourceId')||'');
 if(!sourceId) throw new Error('Quelle nicht gefunden.');
 const {data:source,error:sourceError}=await admin.from('publisher_sources').select('id,website_url,normalized_domain,crawl_scope,status').eq('id',sourceId).eq('workspace_id',workspaceId).eq('source_mode','crawl').maybeSingle();
 if(sourceError||!source) throw new Error('Diese Quelle gehört nicht zu deinem Account.');
 if(source.status==='revoked') return {ok:true,message:'Diese Freigabe wurde bereits widerrufen.'};
 const {error:updateError}=await admin.from('publisher_sources').update({status:'revoked',updated_at:new Date().toISOString()}).eq('id',sourceId).eq('workspace_id',workspaceId);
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
