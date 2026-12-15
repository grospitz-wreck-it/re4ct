export type AiProviderName = 'cloudflare' | 'gemini' | 'openai';
export type Re4ctSkillId = 'content-creator' | 'platform-adapter' | 'creative-critic';

export type AiMessage = {role:'system'|'user';content:string};
export type AiCompletionRequest = {messages:AiMessage[];maxTokens?:number;temperature?:number};
export type AiCompletionResult = {text:string;provider:AiProviderName;model:string};
