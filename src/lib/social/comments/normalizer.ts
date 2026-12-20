export type NormalizedSocialComment={
 external_comment_id:string;
 external_post_id:string;
 external_parent_comment_id:string|null;
 author_platform_id:string|null;
 author_name:string;
 message:string;
 created_at_platform:string;
 permalink:string|null;
 post_text:string|null;
 post_permalink:string|null;
 is_from_account:boolean;
};

type SocialAccountContext={provider_account_id:string;account_type:string;username?:string|null;name?:string|null};
type JsonRecord=Record<string,unknown>;

function isRecord(value:unknown):value is JsonRecord{return typeof value==='object'&&value!==null&&!Array.isArray(value);}
function toIso(value:unknown):string{
 if(typeof value==='number'&&Number.isFinite(value)){
  const date=new Date(value>10_000_000_000?value:value*1000);
  if(!Number.isNaN(date.getTime()))return date.toISOString();
 }
 if(typeof value==='string'){
  const date=new Date(value);
  if(!Number.isNaN(date.getTime()))return date.toISOString();
 }
 return new Date().toISOString();
}
function stringValue(value:unknown):string|null{return typeof value==='string'&&value.trim()?value.trim():null;}

export function normalizeInstagramComment(rawValue:unknown,account:SocialAccountContext,mediaValue:unknown,parentExternalId:string|null=null):NormalizedSocialComment|null{
 if(!isRecord(rawValue)||!isRecord(mediaValue))return null;
 const id=stringValue(rawValue.id),message=stringValue(rawValue.text),postId=stringValue(mediaValue.id);
 if(!id||!message||!postId)return null;
 const author=isRecord(rawValue.from)?rawValue.from:{};
 const authorName=stringValue(rawValue.username)||stringValue(author.username)||'Instagram-Nutzer';
 const authorId=stringValue(author.id);
 return {
  external_comment_id:id,external_post_id:postId,external_parent_comment_id:parentExternalId||stringValue(rawValue.parent_id),
  author_platform_id:authorId,author_name:authorName,message,created_at_platform:toIso(rawValue.timestamp),
  permalink:stringValue(rawValue.permalink),post_text:stringValue(mediaValue.caption),post_permalink:stringValue(mediaValue.permalink),
  is_from_account:Boolean(account.username&&authorName.toLowerCase()===account.username.toLowerCase())||Boolean(authorId&&authorId===account.provider_account_id)
 };
}

export function normalizeFacebookComment(rawValue:unknown,account:SocialAccountContext,postValue:unknown,parentExternalId:string|null=null):NormalizedSocialComment|null{
 if(!isRecord(rawValue)||!isRecord(postValue))return null;
 const id=stringValue(rawValue.id),message=stringValue(rawValue.message),postId=stringValue(postValue.id);
 if(!id||!message||!postId)return null;
 const author=isRecord(rawValue.from)?rawValue.from:{};
 const parent=isRecord(rawValue.parent)?rawValue.parent:{};
 const authorId=stringValue(author.id);
 return {
  external_comment_id:id,external_post_id:postId,external_parent_comment_id:parentExternalId||stringValue(parent.id),
  author_platform_id:authorId,author_name:stringValue(author.name)||'Facebook-Nutzer',message,
  created_at_platform:toIso(rawValue.created_time),permalink:stringValue(rawValue.permalink_url),
  post_text:stringValue(postValue.message),post_permalink:stringValue(postValue.permalink_url),
  is_from_account:Boolean(authorId&&authorId===account.provider_account_id)
 };
}

/** LinkedIn Social Actions uses actor URNs, message.text and created.time. */
export function normalizeLinkedInComment(rawValue:unknown,account:SocialAccountContext,postValue:unknown,parentExternalId:string|null=null):NormalizedSocialComment|null{
 if(!isRecord(rawValue)||!isRecord(postValue))return null;
 const messageValue=rawValue.message;
 const messageObject=isRecord(messageValue)?messageValue:null;
 const id=stringValue(rawValue.id)||stringValue(rawValue['$URN']);
 const message=stringValue(messageObject?.text)||stringValue(messageValue);
 const postId=stringValue(postValue.id);
 if(!id||!message||!postId)return null;
 const createdObject=isRecord(rawValue.created)?rawValue.created:null;
 const created=createdObject?.time??rawValue.created??rawValue.createdAt;
 const actor=stringValue(rawValue.actor);
 return {
  external_comment_id:id,external_post_id:postId,external_parent_comment_id:parentExternalId,
  author_platform_id:actor,author_name:actor?.split(':').pop()||'LinkedIn-Mitglied',message,
  created_at_platform:toIso(created),permalink:stringValue(rawValue.permalink),
  post_text:stringValue(postValue.text),post_permalink:stringValue(postValue.permalink),
  is_from_account:Boolean(actor&&account.provider_account_id&&actor.includes(account.provider_account_id))
 };
}
