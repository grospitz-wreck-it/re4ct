import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {consumeApiRateLimit} from '@/lib/security/rate-limit';
import {importMediaWikiArticle} from '@/lib/publisher/mediawiki';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';

export const runtime='nodejs';
export const maxDuration=30;

export async function POST(request:Request){
 const supabase=await createClient();
 if(!supabase)return NextResponse.json({error:'Server configuration unavailable.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Authentication required.'},{status:401});
 const membership=await getActiveWorkspaceMembership(supabase,user.id);
 if(!membership||!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Editor permission required.'},{status:403});
 let entitlements;try{entitlements=await getWorkspaceEntitlements(supabase,membership.workspace_id);}catch{return NextResponse.json({error:'Workspace-Berechtigungen nicht verfügbar.'},{status:503});}
 if(!hasWorkspaceFeature(entitlements,'publisher.access'))return NextResponse.json({error:'Publisher ist für diesen Workspace nicht freigeschaltet.'},{status:403});
 try{
  const allowed=await consumeApiRateLimit({userId:user.id,scope:'wiki-import',limit:8,windowSeconds:60});
  if(!allowed)return NextResponse.json({error:'Zu viele Wiki-Importe. Bitte kurz warten.'},{status:429});
 }catch{return NextResponse.json({error:'Importdienst vorübergehend nicht verfügbar.'},{status:503});}
 let body:unknown;try{body=await request.json();}catch{return NextResponse.json({error:'Ungültige Anfrage.'},{status:400});}
 const url=body&&typeof body==='object'&&'url' in body&&typeof body.url==='string'?body.url.trim():'';
 if(!url||url.length>2048)return NextResponse.json({error:'Bitte eine gültige Artikel-URL angeben.'},{status:400});
 try{
  const result=await importMediaWikiArticle(url);
  return NextResponse.json(result);
 }catch(error){
  const code=error instanceof Error?error.message:'WIKI_IMPORT_FAILED';
  const messages:Record<string,string>={
   WIKI_API_NOT_FOUND:'Die MediaWiki-API wurde auf dieser Domain nicht gefunden.',
   WIKI_FETCH_FAILED:'Der Wiki-Server konnte nicht erreicht werden.',
   WIKI_RESPONSE_TOO_LARGE:'Die Antwort des Wiki-Servers ist zu groß.',
   WIKI_INVALID_RESPONSE:'Der Wiki-Server hat keine gültige Antwort geliefert.',
   WIKI_API_ERROR:'Die Wiki-API hat den Artikelabruf abgelehnt.',
   WIKI_PAGE_NOT_FOUND:'Der Artikel wurde nicht gefunden.',
   WIKI_ARTICLE_EMPTY:'Der Artikel enthält keinen auslesbaren Text.'
  };
  const status=code==='WIKI_PAGE_NOT_FOUND'?404:code==='WIKI_RESPONSE_TOO_LARGE'?413:400;
  return NextResponse.json({error:messages[code]||code},{status});
 }
}
