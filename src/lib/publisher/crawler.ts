import 'server-only';
import {lookup,resolveTxt} from 'node:dns/promises';
import {isIP} from 'node:net';
import https from 'node:https';

type FetchResult={status:number;headers:Record<string,string|string[]|undefined>;body:string;url:string};
function isPrivateIp(ip:string){
 if(ip.includes(':')){
  const value=ip.toLowerCase();
  return value==='::'||value==='::1'||value.startsWith('fc')||value.startsWith('fd')||value.startsWith('fe8')||value.startsWith('fe9')||value.startsWith('fea')||value.startsWith('feb')||value.startsWith('ff')||value.startsWith('::ffff:');
 }
 const p=ip.split('.').map(Number);if(p.length!==4)return true;
 return p[0]===0||p[0]===10||p[0]===127||p[0]>=224||
  (p[0]===100&&p[1]>=64&&p[1]<=127)||(p[0]===169&&p[1]===254)||
  (p[0]===172&&p[1]>=16&&p[1]<=31)||(p[0]===192&&p[1]===168)||
  (p[0]===192&&p[1]===0&&p[2]===0)||(p[0]===192&&p[1]===0&&p[2]===2)||
  (p[0]===198&&(p[1]===18||p[1]===19))||(p[0]===198&&p[1]===51&&p[2]===100)||
  (p[0]===203&&p[1]===0&&p[2]===113);
}
async function publicAddresses(host:string){
 if(isIP(host)||host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local'))throw new Error('Die Domain verweist auf keinen zulässigen öffentlichen Hostnamen.');
 const records=await lookup(host,{all:true,verbatim:true});
 if(!records.length||records.some(record=>isPrivateIp(record.address)))throw new Error('Die Domain löst auf eine nicht öffentliche oder gemischte IP-Adresse auf. Abruf aus Sicherheitsgründen blockiert.');
 return records;
}
function allowedHost(host:string,domain:string){return host===domain||host==='www.'+domain;}
async function requestPublic(input:string,domain:string,limit=1024*1024):Promise<FetchResult>{
 let url=new URL(input);
 for(let redirects=0;redirects<=3;redirects++){
  if(url.protocol!=='https:'||!allowedHost(url.hostname.toLowerCase(),domain))throw new Error('Weiterleitung auf eine andere Domain oder ein unsicheres Protokoll wurde blockiert.');
  const records=await publicAddresses(url.hostname);
  const selected=records[0];
  const result=await new Promise<FetchResult>((resolve,reject)=>{
   const req=https.request(url,{method:'GET',headers:{'user-agent':'re4ctPublisherBot/0.1 (+https://re4ct.app/publisher-crawler)','accept':'text/html,application/xml,text/xml,text/plain;q=0.9,*/*;q=0.1'},servername:url.hostname,lookup:((_hostname:string,_options:unknown,callback:(err:NodeJS.ErrnoException|null,address:string,family:number)=>void)=>callback(null,selected.address,selected.family)) as never,agent:false,timeout:10000},res=>{
    const status=res.statusCode||0;const headers=res.headers;const chunks:Buffer[]=[];let size=0;
    if(status>=300&&status<400&&headers.location){res.resume();resolve({status,headers,body:'',url:new URL(String(headers.location),url).toString()});return;}
    res.on('data',(chunk:Buffer)=>{size+=chunk.length;if(size>limit){req.destroy(new Error('Die Antwort überschreitet das Größenlimit.'));return;}chunks.push(chunk);});
    res.on('end',()=>resolve({status,headers,body:Buffer.concat(chunks).toString('utf8'),url:url.toString()}));
   });
   req.on('timeout',()=>req.destroy(new Error('Zeitüberschreitung beim Abruf.')));
   req.on('error',reject);req.end();
  });
  if(result.status>=300&&result.status<400&&result.url!==url.toString()){url=new URL(result.url);continue;}
  return result;
 }
 throw new Error('Zu viele Weiterleitungen.');
}
function robotsAllows(robots:string,path:string){
 const lines=robots.split(/\\r?\\n/);let active=false;const rules:{allow:boolean;path:string}[]=[];
 for(const raw of lines){const line=raw.split('#')[0].trim();if(!line)continue;const i=line.indexOf(':');if(i<0)continue;const key=line.slice(0,i).trim().toLowerCase();const value=line.slice(i+1).trim();
  if(key==='user-agent'){active=value==='*'||value.toLowerCase().includes('re4ct');continue;}
  if(active&&(key==='disallow'||key==='allow')&&value)rules.push({allow:key==='allow',path:value});
 }
 const matching=rules.filter(rule=>path.startsWith(rule.path)).sort((a,b)=>b.path.length-a.path.length);
 return matching.length===0||matching[0].allow;
}
function extractText(html:string){
 const title=html.match(/<title[^>]*>([\\s\\S]*?)<\\/title>/i)?.[1]?.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').trim().slice(0,300)||null;
 const text=html.replace(/<(script|style|noscript|svg)[^>]*>[\\s\\S]*?<\\/\\1>/gi,' ').replace(/<(br|\\/p|\\/div|\\/h[1-6]|\\/li)[^>]*>/gi,'\\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/[\\t ]+/g,' ').replace(/\\n\\s*/g,'\\n').trim();
 return {title,excerpt:text.slice(0,6000)};
}
export async function inspectAndCrawl(websiteUrl:string,domain:string,token:string){
 const root=new URL(websiteUrl);const dns=await publicAddresses(root.hostname);
 let txtRecords:string[]=[];try{txtRecords=(await resolveTxt('_re4ct-verification.'+domain)).map(parts=>parts.join(''));}catch{}
 const verified=txtRecords.includes('re4ct-verification='+token);
 const robotsUrl=new URL('/robots.txt',root).toString();const robotsResponse=await requestPublic(robotsUrl,domain,128*1024);
 const robotsOk=robotsResponse.status===404||robotsResponse.status===410||robotsResponse.status===200;
 if(!robotsOk)throw new Error('robots.txt antwortet mit HTTP '+robotsResponse.status+'. Aus Sicherheitsgründen wird nicht gecrawlt.');
 const robots=robotsResponse.status===200?robotsResponse.body:'';
 const sitemapLine=robots.split(/\\r?\\n/).find(line=>/^\\s*sitemap\\s*:/i.test(line));
 const sitemapUrl=sitemapLine?sitemapLine.split(':').slice(1).join(':').trim():new URL('/sitemap.xml',root).toString();
 const sitemapResponse=await requestPublic(sitemapUrl,domain,512*1024);
 const sitemapOk=sitemapResponse.status===200&&/xml|text\\//i.test(String(sitemapResponse.headers['content-type']||''));
 const locations=sitemapOk?[...sitemapResponse.body.matchAll(/<loc>\\s*([^<]+?)\\s*<\\/loc>/gi)].map(match=>match[1].trim()).slice(0,20):[];
 const candidateUrls=[...new Set([root.toString(),...locations])].filter(value=>{try{const u=new URL(value);return u.protocol==='https:'&&allowedHost(u.hostname,domain);}catch{return false;}});
 const crawlReady=verified&&robotsOk&&(!robots||robotsAllows(robots,'/'));
 const pages:{url:string;status:number;title:string|null;excerpt:string}[]=[];
 if(crawlReady){
  for(const pageUrl of candidateUrls){
   if(pages.length>=3)break;
   const path=new URL(pageUrl).pathname;
   if(robots&&!robotsAllows(robots,path))continue;
   try{const response=await requestPublic(pageUrl,domain,1024*1024);const type=String(response.headers['content-type']||'');
    if(response.status===200&&type.includes('text/html')){const parsed=extractText(response.body);if(parsed.excerpt.length>80)pages.push({url:pageUrl,status:response.status,...parsed});}
   }catch{/* One failed page must not abort the bounded test crawl. */}
  }
 }
 return {checkedAt:new Date().toISOString(),dnsAddresses:dns.map(record=>record.address),robots:{url:robotsUrl,status:robotsResponse.status,allowsRoot:robots?robotsAllows(robots,'/'):true},sitemap:{url:sitemapUrl,status:sitemapResponse.status,found:locations.length},verified,crawlReady,pages};
}
