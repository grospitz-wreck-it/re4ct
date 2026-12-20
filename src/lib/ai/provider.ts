import 'server-only';
import type {AiCompletionRequest,AiCompletionResult,AiMessage,AiProviderName} from './types';

type JsonRecord=Record<string,unknown>;

function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function required(name:string){const value=process.env[name]?.trim();if(!value)throw new Error('AI_PROVIDER_NOT_CONFIGURED');return value;}
function providerName():AiProviderName{
 const value=process.env.AI_PROVIDER?.trim()||'cloudflare';
 if(value==='cloudflare'||value==='gemini'||value==='openai')return value;
 throw new Error('AI_PROVIDER_INVALID');
}
function contentText(content:AiMessage['content']):string{
 if(typeof content==='string')return content;
 return content.filter(part=>part.type==='text').map(part=>part.text).join('');
}
function extractErrorCode(data:JsonRecord):string|undefined{
 const errors=Array.isArray(data.errors)?data.errors:[];
 const firstError=errors[0];
 const item=isRecord(firstError)?firstError:null;
 const apiError=isRecord(data.error)?data.error:null;
 const code=item?.code??apiError?.code??apiError?.type;
 return typeof code==='string'||typeof code==='number'?String(code).slice(0,80):undefined;
}
export class AiProviderError extends Error {
 constructor(message:string,readonly provider:AiProviderName,readonly model:string,readonly upstreamStatus?:number,readonly providerCode?:string|number){super(message);this.name='AiProviderError';}
}
async function readProviderJson(response:Response,provider:AiProviderName,model:string):Promise<JsonRecord>{
 const payload:unknown=await response.json().catch(()=>null);
 if(!response.ok){
  const code=isRecord(payload)?extractErrorCode(payload):undefined;
  throw new AiProviderError('AI_PROVIDER_REQUEST_FAILED',provider,model,response.status,code);
 }
 if(!isRecord(payload))throw new AiProviderError('AI_PROVIDER_INVALID_RESPONSE',provider,model,response.status);
 return payload;
}
function extractOpenAiText(data:unknown):string{
 if(!isRecord(data)||!Array.isArray(data.choices))return '';
 const firstChoice=data.choices[0];
 if(!isRecord(firstChoice)||!isRecord(firstChoice.message))return '';
 const value=firstChoice.message.content;
 return typeof value==='string'?value.trim():'';
}
function extractGeminiText(data:unknown):string{
 if(!isRecord(data)||!Array.isArray(data.candidates))return '';
 const firstCandidate=data.candidates[0];
 if(!isRecord(firstCandidate)||!isRecord(firstCandidate.content)||!Array.isArray(firstCandidate.content.parts))return '';
 return firstCandidate.content.parts.map(part=>isRecord(part)&&typeof part.text==='string'?part.text:'').join('').trim();
}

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
  const data=await readProviderJson(response,provider,model);
  const text=extractOpenAiText(data);
  if(!text)throw new AiProviderError('AI_PROVIDER_EMPTY_RESPONSE',provider,model,response.status);
  return {text,provider,model};
 }
 const key=required('GEMINI_API_KEY'),model=process.env.GEMINI_MODEL?.trim()||'gemini-2.5-flash';
 const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key);
 const system=request.messages.find(message=>message.role==='system');
 const user=request.messages.filter(message=>message.role==='user').map(message=>contentText(message.content)).join('\n\n');
 const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:system?contentText(system.content):''}]},contents:[{role:'user',parts:[{text:user}]}],generationConfig:{maxOutputTokens:request.maxTokens??1200,temperature:request.temperature??0.4,responseMimeType:'application/json'}}),signal:timeout,cache:'no-store'});
 const data=await readProviderJson(response,provider,model);
 const text=extractGeminiText(data);
 if(!text)throw new AiProviderError('AI_PROVIDER_EMPTY_RESPONSE',provider,model,response.status);
 return {text,provider,model};
}
