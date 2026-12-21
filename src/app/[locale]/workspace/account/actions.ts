'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {ListObjectsV2Command,DeleteObjectsCommand} from '@aws-sdk/client-s3';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {getR2Client} from '@/lib/r2';
async function ownerContext(id:string){
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/login');
 const admin=createAdminClient();
 const {data:m}=await admin.from('workspace_memberships').select('role').eq('workspace_id',id).eq('user_id',user.id).maybeSingle();
 if(m?.role!=='owner')throw new Error('Nur der aktuelle Owner darf diese Aktion ausführen.');
 const {data:w}=await admin.from('workspaces').select('id,name').eq('id',id).maybeSingle();if(!w)throw new Error('Workspace nicht gefunden.');
 return {user,admin,w,supabase};
}
export async function transferWorkspaceOwnership(formData:FormData){
 const id=String(formData.get('workspace_id')||''),target=String(formData.get('new_owner_id')||'');if(!id||!target)throw new Error('Bitte ein Mitglied auswählen.');
 const {user,supabase,admin}=await ownerContext(id);
 // Revoke personal connectors first. If transfer later fails, the old owner remains owner but no personal token is left active.
 const {error:disconnect}=await admin.from('social_accounts').delete().eq('workspace_id',id).eq('connected_by',user.id);
 if(disconnect)throw new Error('Persönliche Social-Verbindungen konnten nicht getrennt werden: '+disconnect.message);
 const {error}=await admin.rpc('transfer_workspace_ownership',{p_workspace_id:id,p_actor_id:user.id,p_new_owner_id:target});
 if(error)throw new Error('Verbindungen wurden getrennt; Workspace-Übertragung fehlgeschlagen: '+error.message);
 revalidatePath('/workspace');revalidatePath('/workspace/account');redirect('/workspace/account?transferred=1');
}
async function deleteStoragePrefix(admin:ReturnType<typeof createAdminClient>,bucket:string,prefix:string){
 const paths:string[]=[];
 async function walk(folder:string){let offset=0;while(true){const {data,error}=await admin.storage.from(bucket).list(folder,{limit:100,offset});if(error)throw new Error('Storage-Inventar fehlgeschlagen: '+error.message);if(!data?.length)break;for(const item of data){const path=folder+'/'+item.name;if(item.id===null)await walk(path);else paths.push(path);}if(data.length<100)break;offset+=100;}}
 await walk(prefix);for(let i=0;i<paths.length;i+=100){const {error}=await admin.storage.from(bucket).remove(paths.slice(i,i+100));if(error)throw new Error('Storage-Löschung fehlgeschlagen: '+error.message);}
}
async function deleteR2Prefix(prefix:string){
 const bucket=process.env.R2_BUCKET_NAME;if(!bucket)throw new Error('R2_BUCKET_NAME fehlt.');
 const client=getR2Client();let token:string|undefined;
 do{const result=await client.send(new ListObjectsV2Command({Bucket:bucket,Prefix:prefix,ContinuationToken:token}));const objects=(result.Contents||[]).flatMap(x=>x.Key?[{Key:x.Key}]:[]);if(objects.length){const deleted=await client.send(new DeleteObjectsCommand({Bucket:bucket,Delete:{Objects:objects,Quiet:true}}));if(deleted.Errors?.length)throw new Error('Einige R2-Dateien konnten nicht gelöscht werden.');}token=result.IsTruncated?result.NextContinuationToken:undefined;}while(token);
}
export async function deleteWorkspaceForAccount(formData:FormData){
 const id=String(formData.get('workspace_id')||''),confirm=String(formData.get('confirm_name')||'').trim();if(!id)throw new Error('Workspace fehlt.');
 const {admin,w}=await ownerContext(id);if(confirm!==w.name)throw new Error('Workspace-Name stimmt nicht überein.');
 // Storage-first and retryable: DB rows remain if any external object cleanup fails.
 await deleteR2Prefix(id+'/');await deleteStoragePrefix(admin,'content-media',id);await deleteStoragePrefix(admin,'brand-assets',id);
 const {error}=await admin.from('workspaces').delete().eq('id',id);if(error)throw new Error('Workspace-Daten konnten nicht vollständig gelöscht werden: '+error.message);
 revalidatePath('/workspace');revalidatePath('/workspace/account');redirect('/workspace/account?deleted=1');
}

 
export async function deleteAccount(formData:FormData){
 const confirmEmail=String(formData.get('confirm_email')||'').trim().toLowerCase();
 const confirmWord=String(formData.get('confirm_word')||'').trim();
 const supabase=await createClient();if(!supabase)redirect('/login');
 const {data:{user},error:userError}=await supabase.auth.getUser();
 if(userError||!user?.email)redirect('/login');
 if(confirmEmail!==user.email.toLowerCase()||confirmWord!=='DELETE')
  throw new Error('Bestätigung stimmt nicht. Bitte E-Mail-Adresse und DELETE exakt eingeben.');
 const admin=createAdminClient();
 const {count:ownedCount,error:ownedError}=await admin.from('workspace_memberships').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('role','owner');
 if(ownedError)throw new Error('Eigene Workspaces konnten nicht geprüft werden.');
 if((ownedCount||0)>0)throw new Error('Bitte übertrage oder lösche zuerst alle Workspaces, die dir gehören.');
 const {error:prepareError}=await admin.rpc('prepare_account_deletion',{p_user_id:user.id});
 if(prepareError){
  if(prepareError.message.includes('Signed publisher consent documents'))
   throw new Error('Ein unterschriebenes Publisher-Einwilligungsdokument muss vor der Account-Löschung manuell geprüft werden.');
  throw new Error('Die Account-Daten konnten nicht sicher vorbereitet werden: '+prepareError.message);
 }
 const {error:signOutError}=await supabase.auth.signOut({scope:'global'});
 if(signOutError)throw new Error('Aktive Sitzungen konnten nicht widerrufen werden. Account-Löschung wurde abgebrochen.');
 const {error:deleteError}=await admin.auth.admin.deleteUser(user.id);
 if(deleteError)throw new Error('Daten wurden vorbereitet, der Auth-Account konnte aber nicht gelöscht werden. Bitte erneut anmelden und den Vorgang wiederholen.');
 redirect('/login?account_deleted=1');
}
