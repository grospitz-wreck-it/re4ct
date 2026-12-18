export type NormalizedSocialComment = {
  external_comment_id: string;
  external_post_id: string;
  external_parent_comment_id: string | null;
  author_platform_id: string | null;
  author_name: string;
  message: string;
  created_at_platform: string;
  permalink: string | null;
  post_text: string | null;
  post_permalink: string | null;
  is_from_account: boolean;
};
type SocialAccountContext = {provider_account_id:string;account_type:string;username?:string|null;name?:string|null};
function toIso(value:unknown):string {
  if(typeof value==='number'&&Number.isFinite(value)){const date=new Date(value>10_000_000_000?value:value*1000);if(!Number.isNaN(date.getTime()))return date.toISOString();}
  if(typeof value==='string'){const date=new Date(value);if(!Number.isNaN(date.getTime()))return date.toISOString();}
  return new Date().toISOString();
}
function stringValue(value:unknown):string|null{return typeof value==='string'&&value.trim()?value.trim():null;}
export function normalizeInstagramComment(raw:Record<string,any>,account:SocialAccountContext,media:Record<string,any>,parentExternalId:string|null=null):NormalizedSocialComment|null {
  const id=stringValue(raw.id),message=stringValue(raw.text);if(!id||!message)return null;
  const author=raw.from&&typeof raw.from==='object'?raw.from:{};
  const authorName=stringValue(raw.username)||stringValue(author.username)||'Instagram-Nutzer';
  const authorId=stringValue(author.id);
  return {external_comment_id:id,external_post_id:String(media.id),external_parent_comment_id:parentExternalId||stringValue(raw.parent_id),author_platform_id:authorId,author_name:authorName,message,created_at_platform:toIso(raw.timestamp),permalink:stringValue(raw.permalink),post_text:stringValue(media.caption),post_permalink:stringValue(media.permalink),is_from_account:Boolean(account.username&&authorName.toLowerCase()===account.username.toLowerCase())||Boolean(authorId&&authorId===account.provider_account_id)};
}
export function normalizeFacebookComment(raw:Record<string,any>,account:SocialAccountContext,post:Record<string,any>,parentExternalId:string|null=null):NormalizedSocialComment|null {
  const id=stringValue(raw.id),message=stringValue(raw.message);if(!id||!message)return null;
  const author=raw.from&&typeof raw.from==='object'?raw.from:{},authorId=stringValue(author.id);
  return {external_comment_id:id,external_post_id:String(post.id),external_parent_comment_id:parentExternalId||stringValue(raw.parent?.id),author_platform_id:authorId,author_name:stringValue(author.name)||'Facebook-Nutzer',message,created_at_platform:toIso(raw.created_time),permalink:stringValue(raw.permalink_url),post_text:stringValue(post.message),post_permalink:stringValue(post.permalink_url),is_from_account:Boolean(authorId&&authorId===account.provider_account_id)};
}
/** LinkedIn Social Actions uses actor URNs, message.text and created.time. */
export function normalizeLinkedInComment(raw:Record<string,any>,account:SocialAccountContext,post:Record<string,any>,parentExternalId:string|null=null):NormalizedSocialComment|null {
  const id=stringValue(raw.id)||stringValue(raw['$URN']),message=stringValue(raw.message?.text)||stringValue(raw.message);if(!id||!message)return null;
  const actor=stringValue(raw.actor),created=raw.created?.time??raw.created??raw.createdAt;
  return {external_comment_id:id,external_post_id:String(post.id),external_parent_comment_id:parentExternalId,author_platform_id:actor,author_name:actor?.split(':').pop()||'LinkedIn-Mitglied',message,created_at_platform:toIso(created),permalink:stringValue(raw.permalink),post_text:stringValue(post.text),post_permalink:stringValue(post.permalink),is_from_account:Boolean(actor&&account.provider_account_id&&actor.includes(account.provider_account_id))};
}
