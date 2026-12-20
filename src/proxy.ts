import createMiddleware from 'next-intl/middleware';
import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {routing} from './i18n/routing';

const handleI18nRouting=createMiddleware(routing);
const localePattern=/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

export default async function proxy(request:NextRequest){
 const pathname=request.nextUrl.pathname;
 const segments=pathname.split('/').filter(Boolean);
 const first=segments[0]||'';
 const isManagedLocale=localePattern.test(first)&&!routing.locales.includes(first as (typeof routing.locales)[number]);
 const response=isManagedLocale?NextResponse.next():handleI18nRouting(request);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return response;
 const supabase=createServerClient(url,key,{cookies:{
  getAll:()=>request.cookies.getAll(),
  setAll(cookiesToSet){
   cookiesToSet.forEach(({name,value,options})=>{
    request.cookies.set(name,value);
    response.cookies.set(name,value,options);
   });
  }
 }});
 const {data:{user}}=await supabase.auth.getUser();
 const hasLocalePrefix=isManagedLocale||first==='en'||first==='de';
 const workspaceIndex=hasLocalePrefix?1:0;
 const isWorkspaceRoute=segments[workspaceIndex]==='workspace';
 const isWorkspaceInviteRoute=isWorkspaceRoute&&segments[workspaceIndex+1]==='invite'&&segments.length===workspaceIndex+3;
 if(isWorkspaceInviteRoute){
  const locale=hasLocalePrefix?first:'de';
  const token=segments[workspaceIndex+2];
  const rewriteUrl=request.nextUrl.clone();
  rewriteUrl.pathname='/'+locale+'/invite/'+token;
  const rewriteResponse=NextResponse.rewrite(rewriteUrl);
  response.cookies.getAll().forEach(cookie=>rewriteResponse.cookies.set(cookie));
  return rewriteResponse;
 }
 if(isWorkspaceRoute&&!user){
  const localePrefix=hasLocalePrefix&&first!=='de'?'/'+first:'';
  const loginUrl=request.nextUrl.clone();
  loginUrl.pathname=localePrefix+'/login';
  loginUrl.search='';
  loginUrl.searchParams.set('next',pathname+request.nextUrl.search);
  const redirectResponse=NextResponse.redirect(loginUrl);
  response.cookies.getAll().forEach(cookie=>redirectResponse.cookies.set(cookie));
  return redirectResponse;
 }
 return response;
}
export const config={matcher:'/((?!api|trpc|_next|_vercel|.*\\..*).*)'};
