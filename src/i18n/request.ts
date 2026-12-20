import {getRequestConfig} from 'next-intl/server';
import deMessages from '../messages/de.json';
import enMessages from '../messages/en.json';
import {createAdminClient} from '@/lib/supabase/admin';

type Messages=Record<string,unknown>;
type LocalizationBundle={catalog?:unknown;enabled?:boolean;german_catalog?:unknown;locked_keys?:unknown};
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
  const {data,error}=await admin.rpc('get_platform_localization_bundle',{p_locale:requested});
  if(error)throw error;
  const bundle=(data||{}) as LocalizationBundle;
  if(requested!=='de'&&requested!=='en'){
   if(bundle.enabled!==true)locale='de';
   else base=deMessages as Messages;
  }
  if(locale===requested&&bundle.catalog)base=mergeMessages(base,bundle.catalog);
  if(locale!=='de'&&Array.isArray(bundle.locked_keys)){
   const germanCatalog=mergeMessages(deMessages as Messages,bundle.german_catalog);
   base=mergeMessages(base,{});
   for(const key of bundle.locked_keys){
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
