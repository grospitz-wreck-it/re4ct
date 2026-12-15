export type AiProviderName = 'cloudflare' | 'gemini' | 'openai';
export type Re4ctSkillId = 'content-creator' | 'platform-adapter' | 'creative-critic';
export type AiImageContentPart = {type:'image_url';image_url:{url:string}};
export type AiTextContentPart = {type:'text';text:string};
export type AiMessage = {role:'system'|'user';content:string|Array<AiImageContentPart|AiTextContentPart>};
export type AiCompletionRequest = {messages:AiMessage[];maxTokens?:number;temperature?:number};
export type AiCompletionResult = {text:string;provider:AiProviderName;model:string};
