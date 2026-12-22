import 'server-only';
import {S3Client,GetObjectCommand,PutObjectCommand,HeadObjectCommand,DeleteObjectCommand,ListObjectsV2Command,DeleteObjectsCommand} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';

const bucket=process.env.R2_BUCKET_NAME;
export function getR2Client(){
 const account=process.env.CLOUDFLARE_ACCOUNT_ID;
 const accessKeyId=process.env.R2_ACCESS_KEY_ID;
 const secretAccessKey=process.env.R2_SECRET_ACCESS_KEY;
 if(!account||!accessKeyId||!secretAccessKey||!bucket) throw new Error('R2 ist nicht vollständig konfiguriert.');
 return new S3Client({region:'auto',endpoint:process.env.R2_ENDPOINT||'https://'+account+'.r2.cloudflarestorage.com',credentials:{accessKeyId,secretAccessKey}});
}
export async function createR2UploadUrl(key:string,contentType:string,contentLength:number){
 const command=new PutObjectCommand({Bucket:bucket!,Key:key,ContentType:contentType,ContentLength:contentLength});
 return getSignedUrl(getR2Client(),command,{expiresIn:300});
}
export async function createR2ReadUrl(key:string,expiresIn=60){
 return getSignedUrl(getR2Client(),new GetObjectCommand({Bucket:bucket!,Key:key}),{expiresIn});
}
export async function putR2Object(key:string,bytes:Uint8Array,contentType:string){
 const body=Buffer.from(bytes);
 return getR2Client().send(new PutObjectCommand({Bucket:bucket!,Key:key,Body:body,ContentType:contentType,ContentLength:body.byteLength}));
}
export async function verifyR2Object(key:string){
 return getR2Client().send(new HeadObjectCommand({Bucket:bucket!,Key:key}));
}
export async function deleteR2Object(key:string){
 return getR2Client().send(new DeleteObjectCommand({Bucket:bucket!,Key:key}));
}
export async function getR2ObjectBytes(key:string){
 const result=await getR2Client().send(new GetObjectCommand({Bucket:bucket!,Key:key}));
 if(!result.Body)throw new Error('R2-Objekt hat keinen Inhalt.');
 return result.Body.transformToByteArray();
}

export async function getR2ObjectPrefix(key:string,length=16){
 const result=await getR2Client().send(new GetObjectCommand({Bucket:bucket!,Key:key,Range:`bytes=0-${Math.max(1,length)-1}`}));
 if(!result.Body)throw new Error('R2-Objekt hat keinen Inhalt.');
 return result.Body.transformToByteArray();
}

export async function deleteR2Prefix(prefix:string){
 const client=getR2Client();
 let continuationToken:string|undefined;
 do{
  const result=await client.send(new ListObjectsV2Command({Bucket:bucket!,Prefix:prefix,ContinuationToken:continuationToken}));
  const objects=(result.Contents||[]).flatMap(item=>item.Key?[{Key:item.Key}]:[]);
  if(objects.length){
   const deleted=await client.send(new DeleteObjectsCommand({Bucket:bucket!,Delete:{Objects:objects,Quiet:true}}));
   if(deleted.Errors?.length)throw new Error('R2 prefix deletion failed for '+deleted.Errors.length+' objects.');
  }
  continuationToken=result.IsTruncated?result.NextContinuationToken:undefined;
 }while(continuationToken);
}
