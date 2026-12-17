import type {CanonicalArticle,CanonicalImage} from '@/lib/publisher/canonical-article';

export type WikiImportResult={
  article:CanonicalArticle;
  sourceType:'mediawiki';
  sourceHost:string;
  revision:{id:string|null;permanentUrl:string|null;publishedAt:string|null;updatedAt:string|null};
  license:{name:string|null;attributionRequired:boolean|null};
};

type ApiRecord=Record<string,unknown>;
const MAX_API_BYTES=3*1024*1024;
const USER_AGENT='re4ct/0.1 (MediaWiki article importer)';
function asRecord(value:unknown):ApiRecord{return value&&typeof value==='object'&&!Array.isArray(value)?value as ApiRecord:{};}
function asText(value:unknown):string|null{
 if(typeof value==='string')return value.trim()||null;
 if(typeof value==='number')return String(value);
 if(Array.isArray(value))return value.map(asText).filter(Boolean).join(', ')||null;
 if(value&&typeof value==='object'){const item=asRecord(value);return asText(item.text??item['*']??item.name??item.value);}
 return null;
}
function decodeEntities(value:string):string{
 return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(match,entity:string)=>{
  const key=entity.toLowerCase();
  if(key==='amp')return '&';if(key==='lt')return '<';if(key==='gt')return '>';if(key==='quot')return '"';if(key==='apos')return "'";if(key==='nbsp')return ' ';
  const code=key.startsWith('#x')?parseInt(key.slice(2),16):parseInt(key.slice(1),10);
  return Number.isFinite(code)&&code>0&&code<=0x10ffff?String.fromCodePoint(code):match;
 });
}
function htmlToText(html:string):string{
 return decodeEntities(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi,' ')
  .replace(/<\/(p|div|li|h[1-6]|blockquote|tr|section)>/gi,'\n')
  .replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,' '))
  .replace(/[\t\u00a0 ]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
function extractSections(html:string):Array<{heading:string;text:string}>{
 const blocks=html.split(/(<h[2-6][^>]*>[\s\S]*?<\/h[2-6]>)/gi);
 const sections:Array<{heading:string;text:string}>=[];
 let heading='Einleitung',content='';
 for(const block of blocks){
  const match=block.match(/^<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>$/i);
  if(match){const text=htmlToText(content);if(text)sections.push({heading,text});heading=htmlToText(match[1])||'Abschnitt';content='';}
  else content+=block;
 }
 const text=htmlToText(content);if(text)sections.push({heading,text});
 return sections.filter(section=>section.text.length>0);
}
function getLicense(templates:unknown):{name:string|null;attributionRequired:boolean|null}{
 const names=(Array.isArray(templates)?templates:[]).map(item=>asText(asRecord(item).title)||asText(item)||'').join(' ');
 const match=names.match(/CC[- ]BY(?:[- ]SA)?[- ]?\d(?:\.\d)?/i);
 if(!match)return {name:null,attributionRequired:null};
 const name=match[0].replace(/ /g,'-').toUpperCase();
 return {name,attributionRequired:/^CC-BY/i.test(name)};
}
async function mediaWikiApi(host:string,params:Record<string,string>):Promise<ApiRecord>{
 const url=new URL('https://'+host+'/w/api.php');
 for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
 const response=await fetch(url,{headers:{accept:'application/json','user-agent':USER_AGENT},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error(response.status===404?'WIKI_API_NOT_FOUND':'WIKI_FETCH_FAILED');
 const length=Number(response.headers.get('content-length')||0);if(length>MAX_API_BYTES)throw new Error('WIKI_RESPONSE_TOO_LARGE');
 const raw=await response.text();if(new TextEncoder().encode(raw).byteLength>MAX_API_BYTES)throw new Error('WIKI_RESPONSE_TOO_LARGE');
 let json:unknown;try{json=JSON.parse(raw);}catch{throw new Error('WIKI_INVALID_RESPONSE');}
 const record=asRecord(json);if(record.error)throw new Error('WIKI_API_ERROR');
 return record;
}
function normalizeWikiUrl(input:string):{host:string;title:string;url:string}{
 let url:URL;try{url=new URL(input);}catch{throw new Error('Bitte gib eine gültige Wiki-URL ein.');}
 if(url.protocol!=='https:'||url.username||url.password||url.port)throw new Error('Nur öffentliche HTTPS-Wiki-Adressen sind erlaubt.');
 const host=url.hostname.toLowerCase();
 if(!/^(?:[a-z0-9-]+\.)*(?:wikinews\.org|wikipedia\.org)$/.test(host))throw new Error('Aktuell werden Wikimedia-Wikis auf wikinews.org und wikipedia.org unterstützt.');
 let title='';
 if(url.pathname.startsWith('/wiki/'))title=decodeURIComponent(url.pathname.slice(6)).replace(/_/g,' ');
 else if(url.pathname==='/w/index.php')title=url.searchParams.get('title')||'';
 if(!title||title.length>300)throw new Error('Die URL enthält keinen gültigen Wiki-Artikeltitel.');
 return {host,title,url:url.toString()};
}
export async function importMediaWikiArticle(input:string):Promise<WikiImportResult>{
 const {host,title,url}=normalizeWikiUrl(input);
 const parsed=await mediaWikiApi(host,{action:'parse',page:title,prop:'text|categories|externallinks|images|displaytitle|revid|sections|templates',redirects:'1',format:'json',formatversion:'2'});
 const parse=asRecord(parsed.parse);if(!parse||!parse.text)throw new Error('WIKI_PAGE_NOT_FOUND');
 const html=String(parse.text);
 const pageTitle=asText(parse.displaytitle)||title;
 const sectionData=extractSections(html);
 const body=htmlToText(html);
 if(body.length<80)throw new Error('WIKI_ARTICLE_EMPTY');
 const revisionId=asText(parse.revid);
 const [latest,oldest]=await Promise.all([
  mediaWikiApi(host,{action:'query',prop:'info|revisions',titles:pageTitle,inprop:'url',rvprop:'timestamp|user|ids',rvlimit:'1',format:'json',formatversion:'2'}),
  mediaWikiApi(host,{action:'query',prop:'revisions',titles:pageTitle,rvprop:'timestamp|user',rvlimit:'1',rvdir:'newer',format:'json',formatversion:'2'})
 ]);
 const latestPage=asRecord((asRecord(latest.query).pages as unknown[]|undefined)?.[0]);
 const latestRevision=asRecord((latestPage.revisions as unknown[]|undefined)?.[0]);
 const oldestPage=asRecord((asRecord(oldest.query).pages as unknown[]|undefined)?.[0]);
 const oldestRevision=asRecord((oldestPage.revisions as unknown[]|undefined)?.[0]);
 const pageUrl=asText(latestPage.fullurl)||url;
 const permanentUrl=revisionId?'https://'+host+'/w/index.php?title='+encodeURIComponent(pageTitle.replace(/ /g,'_'))+'&oldid='+encodeURIComponent(revisionId):null;
 const categoryTitles=(Array.isArray(parse.categories)?parse.categories:[]).map(item=>asText(asRecord(item).title)).filter((v):v is string=>Boolean(v)).map(v=>v.replace(/^Category:/,''));
 const externalLinks=(Array.isArray(parse.externallinks)?parse.externallinks:[]).map(item=>asText(item)).filter((v):v is string=>typeof v==='string'&&/^https?:\/\//i.test(v));
 let imageTitles=(Array.isArray(parse.images)?parse.images:[]).map(item=>asText(item)).filter((v):v is string=>Boolean(v)).filter(v=>!v.startsWith('Special:')).slice(0,20);
 // Wikinews may expose lead/template images inconsistently through action=parse.
 // Query the page's linked files independently and merge both result sets.
 try{
  const linked=await mediaWikiApi(host,{action:'query',prop:'images',titles:pageTitle,imlimit:'max',format:'json',formatversion:'2'});
  const linkedPage=asRecord((asRecord(linked.query).pages as unknown[]|undefined)?.[0]);
  const linkedTitles=(Array.isArray(linkedPage.images)?linkedPage.images:[]).map(item=>asText(asRecord(item).title)||asText(item)).filter((v):v is string=>Boolean(v)).filter(v=>!v.startsWith('Special:'));
  imageTitles=Array.from(new Set([...imageTitles,...linkedTitles])).slice(0,40);
 }catch{/* Keep parse.images results if the secondary lookup is unavailable. */}
 let images:CanonicalImage[]=[];
 if(imageTitles.length){
  try{
   const info=await mediaWikiApi(host,{action:'query',prop:'imageinfo',titles:imageTitles.join('|'),iiprop:'url|extmetadata|size|mime',iiurlwidth:'1600',format:'json',formatversion:'2'});
   const pages=(asRecord(info.query).pages as unknown[]|undefined)||[];
   images=pages.map((item)=>{
    const page=asRecord(item),ii=asRecord((page.imageinfo as unknown[]|undefined)?.[0]),meta=asRecord(ii.extmetadata);
    const metaText=(key:string)=>{const entry=asRecord(meta[key]);return asText(entry.value);};
    const imageUrl=asText(ii.thumburl)||asText(ii.url);if(!imageUrl)return null;
    return {url:imageUrl,mimeType:asText(ii.thumbmime)||asText(ii.mime)||null,alt:asText(page.title)?.replace(/^File:/,'' )||null,caption:metaText('ImageDescription'),photographer:metaText('Artist'),creditLine:metaText('Credit'),copyright:metaText('Copyrighted'),rightsUsageTerms:metaText('LicenseShortName')||metaText('LicenseUrl'),width:Number(ii.thumbwidth)||Number(ii.width)||null,height:Number(ii.thumbheight)||Number(ii.height)||null};
   }).filter((item):item is CanonicalImage=>item!==null);
  }catch{images=[];}
 }
 const license=getLicense(parse.templates);
 const author=asText(oldestRevision.user);
 const publishedAt=asText(oldestRevision.timestamp);
 const updatedAt=asText(latestRevision.timestamp);
 const article:CanonicalArticle={
  schemaVersion:'1.0',headline:pageTitle,subheadline:null,teaser:body.slice(0,360),body,author,publisher:host,source:'MediaWiki',
  canonicalUrl:pageUrl,publishedAt,updatedAt,language:host.split('.')[0]||null,section:categoryTitles[0]||null,keywords:categoryTitles,
  sections:sectionData,sourceReferences:externalLinks.map((href,index)=>({title:'Quelle '+(index+1),url:href})),revisionId,
  permanentUrl,license:license.name,images,
  rights:{copyright:null,usageTerms:license.name,attributionRequired:license.attributionRequired}
 };
 return {article,sourceType:'mediawiki',sourceHost:host,revision:{id:revisionId,permanentUrl,publishedAt,updatedAt},license};
}
