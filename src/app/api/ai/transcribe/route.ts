import {NextResponse} from 'next/server';
import {Buffer} from 'node:buffer';
import {createClient} from '@/lib/supabase/server';
import {consumeApiRateLimit} from '@/lib/security/rate-limit';

export const runtime='nodejs';
export const maxDuration=60;

const MAX_AUDIO_BYTES=8*1024*1024;
const MODEL='@cf/openai/whisper-large-v3-turbo';

export async function POST(request:Request){
 const supabase=await createClient();
 if(!supabase)return NextResponse.json({error:'Server configuration unavailable.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Authentication required.'},{status:401});
 const {data:membership}=await supabase.from('workspace_memberships').select('workspace_id,role').eq('user_id',user.id).limit(1).maybeSingle();
 if(!membership)return NextResponse.json({error:'Workspace membership required.'},{status:403});
 if(!['owner','admin','editor'].includes(membership.role))return NextResponse.json({error:'Editor permission required.'},{status:403});
 try{
  const allowed=await consumeApiRateLimit({userId:user.id,scope:'ai-transcribe',limit:10,windowSeconds:60});
  if(!allowed)return NextResponse.json({error:'Zu viele Transkriptionsanfragen. Bitte warte kurz.'},{status:429});
 }catch{return NextResponse.json({error:'Der Transkriptionsdienst ist vorübergehend nicht verfügbar.'},{status:503});}

 let formData:FormData;
 try{formData=await request.formData();}catch{return NextResponse.json({error:'Ungültige Audioübertragung.'},{status:400});}
 const audio=formData.get('audio');
 const language=formData.get('language')==='en'?'en':'de';
 if(!(audio instanceof File))return NextResponse.json({error:'Keine Audioaufnahme erhalten.'},{status:400});
 if(!audio.type.startsWith('audio/'))return NextResponse.json({error:'Das Audioformat wird nicht unterstützt.'},{status:415});
 if(audio.size<1000)return NextResponse.json({error:'Die Aufnahme ist leer oder zu kurz.'},{status:400});
 if(audio.size>MAX_AUDIO_BYTES)return NextResponse.json({error:'Die Aufnahme ist zu groß. Bitte kürzer aufnehmen.'},{status:413});

 const account=process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
 const token=process.env.CLOUDFLARE_AI_TOKEN?.trim();
 if(!account||!token)return NextResponse.json({error:'Cloudflare Workers AI ist für die Transkription nicht konfiguriert.'},{status:503});

 try{
  const audioBase64=Buffer.from(await audio.arrayBuffer()).toString('base64');
  const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(account)+'/ai/run/'+MODEL,{
   method:'POST',
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify({audio:audioBase64,task:'transcribe',language}),
   signal:AbortSignal.timeout(55_000),
   cache:'no-store'
  });
  const data=await response.json().catch(()=>null) as {success?:boolean;result?:{text?:string};errors?:Array<{code?:number;message?:string}>}|null;
  if(!response.ok||data?.success===false){
   const code=data?.errors?.[0]?.code;
   console.error('[ai.transcribe] provider failure',JSON.stringify({status:response.status,code:code??null}));
   return NextResponse.json({error:response.status===429?'Der Transkriptionsdienst ist ausgelastet. Bitte versuche es gleich erneut.':'Die Aufnahme konnte gerade nicht transkribiert werden.'},{status:502});
  }
  const text=typeof data?.result?.text==='string'?data.result.text.trim():'';
  if(!text)return NextResponse.json({text:''});
  return NextResponse.json({text,model:MODEL});
 }catch(error){
  const timeout=error instanceof Error&&(error.name==='TimeoutError'||error.name==='AbortError');
  console.error('[ai.transcribe] request failed',JSON.stringify({timeout,code:error instanceof Error?error.name:'UNKNOWN'}));
  return NextResponse.json({error:timeout?'Die Transkription hat zu lange gedauert. Bitte versuche es erneut.':'Der Transkriptionsdienst ist momentan nicht erreichbar.'},{status:timeout?504:502});
 }
}
