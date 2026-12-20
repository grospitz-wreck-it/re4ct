import {getRequestConfig} from 'next-intl/server';
import deMessages from '../messages/de.json';
import enMessages from '../messages/en.json';
import {createAdminClient} from '@/lib/supabase/admin';

type Messages=Record<string,unknown>;
function mergeMessages(base:Messages,override:unknown):Messages{
 if(!override||typeof override!=='object'||Array.isArray(override))return base;
 const result:{[key:string]:unknown}={...base};
 for(const [key,value] of Object.entries(override as Record<string,unknown>)){
  const current=result[key];
  result[key]=value&&typeof value==='object'&&!Array.isArray(value)
   ?mergeMessages(current&&typeof current==='object'&&!Array.isArray(current)?current as Messages:{},value)
   :value;
 }
 return result;
}
function readPath(source:unknown,path:string):unknown{
 return path.split('.').reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:undefined,source);
}
function writePath(target:Messages,path:string,value:unknown){
 const parts=path.split('.');let current=target;
 for(const part of parts.slice(0,-1)){
  if(!current[part]||typeof current[part]!=='object'||Array.isArray(current[part]))current[part]={};
  current=current[part] as Messages;
 }
 current[parts[parts.length-1]]=value;
}

export default getRequestConfig(async({requestLocale})=>{
 const requested=(await requestLocale)||'de';
 let locale=requested;
 let base:Messages=requested==='en'?enMessages as Messages:deMessages as Messages;
 try{
  const admin=createAdminClient();
  const [{data:language},{data:german},{data:settings}]=await Promise.all([
   admin.from('platform_localization_languages').select('catalog,enabled').eq('locale',requested).maybeSingle(),
   admin.from('platform_localization_languages').select('catalog').eq('locale','de').maybeSingle(),
   admin.from('platform_localization_settings').select('locked_keys').eq('id',true).maybeSingle()
  ]);
  if(requested!=='de'&&requested!=='en'){
   if(!language?.enabled)locale='de';
   else base=deMessages as Messages;
  }
  if(locale===requested&&language?.catalog)base=mergeMessages(base,language.catalog);
  if(locale!=='de'&&Array.isArray(settings?.locked_keys)){
   const germanCatalog=mergeMessages(deMessages as Messages,german?.catalog);
   base=mergeMessages(base,{});
   for(const key of settings.locked_keys){
    if(typeof key==='string'){
     const value=readPath(germanCatalog,key);
     if(value!==undefined)writePath(base,key,value);
    }
   }
  }
 }catch(error){
  console.error('[i18n] Could not load managed localization catalog:',error instanceof Error?error.message:'unknown error');
  if(requested!=='de'&&requested!=='en')locale='de';
 }
 return {locale,messages:base};
});
