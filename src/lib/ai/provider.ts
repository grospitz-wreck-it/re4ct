import 'server-only';
import type {AiCompletionRequest,AiCompletionResult,AiProviderName} from './types';

function required(name:string){const value=process.env[name]?.trim();if(!value)throw new Error('AI_PROVIDER_NOT_CONFIGURED');return value;}
function providerName():AiProviderName{
 const value=process.env.AI_PROVIDER?.trim()||'cloudflare';
 if(value==='cloudflare'||value==='gemini'||value==='openai')return value;
 throw new Error('AI_PROVIDER_INVALID');
}
export class AiProviderError extends Error {
 constructor(message:string,readonly provider:AiProviderName,readonly model:string,readonly upstreamStatus?:number,readonly providerCode?:string|number){super(message);this.name='AiProviderError';}
}
async function readProviderJson(response:Response,provider:AiProviderName,model:string):Promise<any>{
 let data:any=null;try{data=await response.json();}catch{}
 if(!response.ok){
  const item=data?.errors?.[0],apiError=data?.error;
  const code=item?.code??apiError?.code??apiError?.type;
  throw new AiProviderError('AI_PROVIDER_REQUEST_FAILED',provider,model,response.status,code===undefined?undefined:String(code).slice(0,80));
 }
 if(!data||typeof data!=='object')throw new AiProviderError('AI_PROVIDER_INVALID_RESPONSE',provider,model,response.status);
 return data;
}
function extractOpenAiText(data:any){const value=data?.choices?.[0]?.message?.content;return typeof value==='string'?value.trim():'';}

export async function completeWithAi(request:AiCompletionRequest):Promise<AiCompletionResult>{
 const provider=providerName();
 const timeout=AbortSignal.timeout(50_000);
 const hasImages=request.messages.some(message=>Array.isArray(message.content)&&message.content.some(part=>part.type==='image_url'));
 if(hasImages&&provider==='gemini')throw new Error('AI_IMAGE_INPUT_PROVIDER_UNSUPPORTED');
 if(provider==='cloudflare'){
  const account=required('CLOUDFLARE_ACCOUNT_ID'),token=required('CLOUDFLARE_AI_TOKEN'),model=process.env.CLOUDFLARE_AI_MODEL?.trim()||'@cf/google/gemma-4-26b-a4b-it';
  const endpoint='https://api.cloudflare.com/client/v4/accounts/'+account+'/ai/v1/chat/completions';
  const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({model,messages:request.messages,response_format:{type:'json_object'},chat_template_kwargs:{enable_thinking:false},max_tokens:request.maxTokens??1200,temperature:request.temperature??0.4}),signal:timeout,cache:'no-store'});
  const data=await readProviderJson(response,provider,model);
  const text=extractOpenAiText(data);
  if(!text)throw new AiProviderError('AI_PROVIDER_EMPTY_RESPONSE',provider,model,response.status);
  return {text,provider,model};
 }
 if(provider==='openai'){
  const token=required('OPENAI_API_KEY'),model=process.env.OPENAI_MODEL?.trim()||'gpt-4.1-mini';
  const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({model,messages:request.messages,max_tokens:request.maxTokens??1200,temperature:request.temperature??0.4}),signal:timeout,cache:'no-store'});
  if(!response.ok)throw new Error('AI_PROVIDER_REQUEST_FAILED');
  const text=extractOpenAiText(await response.json());
  if(!text)throw new AiProviderError('AI_PROVIDER_EMPTY_RESPONSE',provider,model,response.status);
  return {text,provider,model};
 }
 const key=required('GEMINI_API_KEY'),model=process.env.GEMINI_MODEL?.trim()||'gemini-2.5-flash';
 const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key);
 const system=request.messages.find(message=>message.role==='system')?.content||'';
 const user=request.messages.filter(message=>message.role==='user').map(message=>typeof message.content==='string'?message.content:message.content.filter((part:any)=>part.type==='text').map((part:any)=>part.text).join('')).join('\n\n');
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:user}]}],generationConfig:{maxOutputTokens:request.maxTokens??1200,temperature:request.temperature??0.4,responseMimeType:'application/json'}}),signal:timeout,cache:'no-store'});
 const data=await readProviderJson(response,provider,model),text=(data?.candidates?.[0]?.content?.parts||[]).map((part:any)=>typeof part.text==='string'?part.text:'').join('').trim();
 if(!text)throw new AiProviderError('AI_PROVIDER_EMPTY_RESPONSE',provider,model,response.status);
 return {text,provider,model};
}
