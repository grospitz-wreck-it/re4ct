'use server';

import {createHash, randomBytes} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {headers} from 'next/headers';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';

async function context() {
  const supabase = await createClient();
  if (!supabase) throw new Error('Supabase ist nicht konfiguriert.');
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const membership=await getActiveWorkspaceMembership(supabase,user.id);
  if (!membership) throw new Error('Kein Workspace gefunden.');
  if (!['owner','admin'].includes(membership.role)) throw new Error('Du darfst das Team nicht verwalten.');
  return {user,workspaceId:membership.workspace_id,role:membership.role,supabase};
}

export async function createInvitation(formData: FormData) {
  const {user,workspaceId,role:actorRole,supabase} = await context();
  let entitlements;try{entitlements=await getWorkspaceEntitlements(supabase,workspaceId);}catch{throw new Error('Workspace-Tarif konnte nicht geprüft werden.');}
  if(!hasWorkspaceFeature(entitlements,'team.invite'))throw new Error('Team-Einladungen sind im Free-Tarif nicht verfügbar. Upgrade auf Business, um Mitglieder einzuladen.');
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const role = String(formData.get('role') || '');
  const inviteeName = String(formData.get('invitee_name') || '').trim().slice(0,120);
  const locale = String(formData.get('locale') || 'de') === 'en' ? 'en' : 'de';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return {success:false as const,emailSent:false,error:locale==='en'?'Please enter a valid email address.':'Bitte gib eine gültige E-Mail-Adresse ein.'};
  if (!['admin','editor'].includes(role) || (role==='admin' && actorRole!=='owner'))
    return {success:false as const,emailSent:false,error:locale==='en'?'You are not allowed to assign this role.':'Du darfst diese Rolle nicht vergeben.'};

  const admin = createAdminClient();
  const {data:existing} = await admin.from('workspace_memberships').select('user_id').eq('workspace_id',workspaceId);
  const userIds = (existing||[]).map(x=>x.user_id);
  if (userIds.length) {
    const {data:{users}} = await admin.auth.admin.listUsers({perPage:1000});
    if (users.some(u=>userIds.includes(u.id) && u.email?.toLowerCase()===email))
      return {success:false as const,emailSent:false,error:locale==='en'?'This person is already a workspace member.':'Diese Person ist bereits Mitglied des Workspaces.'};
  }

  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const {data:invitation,error} = await admin.from('workspace_invitations').insert({
    workspace_id:workspaceId,email,role,invitee_name:inviteeName||null,token_hash:tokenHash,invited_by:user.id,
    expires_at:new Date(Date.now()+7*24*60*60*1000).toISOString()
  }).select('id').single();
  if (error || !invitation) {
    if (error?.code==='23505') return {success:false as const,emailSent:false,error:locale==='en'?'There is already a pending invitation for this email address.':'Für diese E-Mail-Adresse gibt es bereits eine offene Einladung.'};
    console.error('[workspace-invitation] insert failed', {code:error?.code});
    return {success:false as const,emailSent:false,error:locale==='en'?'The invitation could not be created.':'Einladung konnte nicht erstellt werden.'};
  }

  const requestHeaders=await headers();
  const host=requestHeaders.get('x-forwarded-host')||requestHeaders.get('host');
  const previewOrigin=host ? 'https://'+host : null;
  // Production invitations must always use the public app domain, even when
  // the request was opened through a deployment-specific Vercel URL.
  // Preview invitations intentionally stay on their Preview deployment.
  const origin=process.env.VERCEL_ENV==='production'
    ? (process.env.NEXT_PUBLIC_SITE_URL||'https://re4ct.app')
    : (previewOrigin||process.env.NEXT_PUBLIC_SITE_URL||'https://re4ct.app');
  const invitePath=locale==='en'?'/en/workspace/invite/':'/workspace/invite/';
  const inviteUrl=origin+invitePath+token;
  const roleLabel=role==='admin'?'Admin':'Editor';
  const resendKey=process.env.RESEND_API_KEY;

  if (!resendKey) {
    console.error('[workspace-invitation] RESEND_API_KEY is not configured');
    return {success:true as const,inviteUrl,email,emailSent:false,emailError:locale==='en'?'Email delivery is not configured yet.':'E-Mail-Versand ist noch nicht konfiguriert.'};
  }

  const templateId=locale==='en'?'02052911-8379-400f-b4cc-a740b2bc2a87':'4d9efaca-0803-4b25-9612-449d54579e55';
  try {
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',
      headers:{Authorization:`Bearer ${resendKey}`,'Content-Type':'application/json','Idempotency-Key':`workspace-invitation-${invitation.id}`},
      body:JSON.stringify({from:'re4ct <team@re4ct.app>',to:[email],template:{id:templateId,variables:{ROLE:roleLabel,INVITE_URL:inviteUrl}}})
    });
    if (!response.ok) {
      const details=await response.text();
      console.error('[workspace-invitation] Resend rejected email', {status:response.status,details:details.slice(0,500)});
      return {success:true as const,inviteUrl,email,emailSent:false,emailError:locale==='en'?'Email could not be sent. You can still copy the invitation link.':'E-Mail konnte nicht versendet werden. Du kannst den Einladungslink trotzdem kopieren.'};
    }
    return {success:true as const,inviteUrl,email,emailSent:true};
  } catch (error) {
    console.error('[workspace-invitation] Resend request failed', {error:error instanceof Error?error.message:'unknown'});
    return {success:true as const,inviteUrl,email,emailSent:false,emailError:locale==='en'?'Email could not be sent. You can still copy the invitation link.':'E-Mail konnte nicht versendet werden. Du kannst den Einladungslink trotzdem kopieren.'};
  }
}

export async function revokeInvitation(formData: FormData) {
  const {workspaceId} = await context();
  const id = String(formData.get('id')||'');
  const admin=createAdminClient();
  const {error}=await admin.from('workspace_invitations').update({revoked_at:new Date().toISOString()})
    .eq('id',id).eq('workspace_id',workspaceId).is('accepted_at',null).is('revoked_at',null);
  if(error) throw new Error('Einladung konnte nicht widerrufen werden.');
  revalidatePath('/workspace/team');
}

export async function updateMemberRole(formData: FormData) {
  const {workspaceId,role} = await context();
  const userId=String(formData.get('userId')||''), nextRole=String(formData.get('role')||'');
  if(!['admin','editor'].includes(nextRole)) throw new Error('Ungültige Rolle.');
  const admin=createAdminClient();
  const {data:target}=await admin.from('workspace_memberships').select('role')
    .eq('workspace_id',workspaceId).eq('user_id',userId).maybeSingle();
  if(!target || target.role==='owner') throw new Error('Die Owner-Rolle kann hier nicht geändert werden.');
  if(role==='admin' && (target.role==='admin' || nextRole==='admin')) {
    // Admins may manage members, but cannot demote another admin.
    throw new Error('Nur der Owner darf Admins herabstufen.');
  }
  const {error}=await admin.from('workspace_memberships').update({role:nextRole})
    .eq('workspace_id',workspaceId).eq('user_id',userId).neq('role','owner');
  if(error) throw new Error('Rolle konnte nicht geändert werden.');
  revalidatePath('/workspace/team');
}

export async function removeMember(formData: FormData) {
  const {workspaceId,role} = await context();
  const userId=String(formData.get('userId')||'');
  const admin=createAdminClient();
  const {data:target}=await admin.from('workspace_memberships').select('role')
    .eq('workspace_id',workspaceId).eq('user_id',userId).maybeSingle();
  if(!target || target.role==='owner') throw new Error('Der Owner kann nicht entfernt werden.');
  if(role==='admin' && target.role==='admin') throw new Error('Nur der Owner darf Admins entfernen.');
  const {error}=await admin.from('workspace_memberships').delete()
    .eq('workspace_id',workspaceId).eq('user_id',userId).neq('role','owner');
  if(error) throw new Error('Mitglied konnte nicht entfernt werden.');
  revalidatePath('/workspace/team');
}

export async function acceptInvitation(token: string, locale: string, _formData: FormData) {
  void _formData;
  const supabase=await createClient();
  if(!supabase) redirect('/login');
  const {data:{user}}=await supabase.auth.getUser();
  const prefix=locale==='en'?'/en':'';
  if(!user) redirect(prefix+'/login?next='+encodeURIComponent('/workspace/invite/'+token));
  const hash=createHash('sha256').update(token).digest('hex');
  const {data:workspaceId,error}=await supabase.rpc('accept_workspace_invitation',{p_token_hash:hash});
  if(error || !workspaceId) redirect(prefix+'/workspace/invite/'+token+'?error=invalid');
  redirect(prefix+'/workspace');
}

export async function getInvitationDetails(token: string) {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return {valid:false as const};
  const admin=createAdminClient();
  const tokenHash=createHash('sha256').update(token).digest('hex');
  const {data:invitation,error}=await admin.from('workspace_invitations').select('workspace_id,email,role,invitee_name,expires_at,accepted_at,revoked_at').eq('token_hash',tokenHash).maybeSingle();
  if(error || !invitation || invitation.accepted_at || invitation.revoked_at || new Date(invitation.expires_at).getTime()<=Date.now()) return {valid:false as const};
  const {data:workspace}=await admin.from('workspaces').select('name').eq('id',invitation.workspace_id).maybeSingle();
  return {valid:true as const,email:invitation.email,role:invitation.role,inviteeName:invitation.invitee_name,workspaceName:workspace?.name||'re4ct Workspace'};
}

export async function registerInvitedUser(token: string, name: string, password: string, locale: string) {
  const en=locale==='en';
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token) || name.trim().length<2 || name.trim().length>120 || password.length<8 || password.length>128) return {success:false as const,error:en?'Please check your name and password.':'Bitte prüfe Name und Passwort.'};
  const details=await getInvitationDetails(token);
  if(!details.valid) return {success:false as const,error:en?'This invitation is invalid or expired.':'Diese Einladung ist ungültig oder abgelaufen.'};
  const admin=createAdminClient();
  for(let page=1;page<=20;page++){
    const {data,error}=await admin.auth.admin.listUsers({page,perPage:1000});
    if(error) return {success:false as const,error:en?'The account could not be verified right now.':'Der Account konnte gerade nicht geprüft werden.'};
    if(data.users.some(user=>user.email?.toLowerCase()===details.email.toLowerCase())) return {success:false as const,code:'account_exists' as const,error:en?'An account already exists for this email. Please sign in.':'Für diese E-Mail gibt es bereits einen Account. Bitte melde dich an.'};
    if(data.users.length<1000) break;
  }
  const {data,error}=await admin.auth.admin.createUser({email:details.email,password,email_confirm:true,user_metadata:{full_name:name.trim()}});
  if(error || !data.user){
    if(error?.message.toLowerCase().includes('already')) return {success:false as const,code:'account_exists' as const,error:'Für diese E-Mail gibt es bereits einen Account. Bitte melde dich an.'};
    console.error('[workspace-invitation] invited account creation failed',{status:error?.status||'unknown'});
    return {success:false as const,error:en?'The account could not be created. Please try again.':'Der Account konnte nicht erstellt werden. Bitte versuche es erneut.'};
  }
  return {success:true as const,email:details.email};
}

export async function completeInvitation(token: string) {
  const supabase=await createClient();
  if(!supabase) return {success:false as const,error:'Anmeldung gerade nicht verfügbar.'};
  const {data:{user}}=await supabase.auth.getUser();
  if(!user?.email) return {success:false as const,error:'Bitte melde dich zuerst an.'};
  if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return {success:false as const,error:'Einladung ungültig.'};
  const hash=createHash('sha256').update(token).digest('hex');
  const {data:workspaceId,error}=await supabase.rpc('accept_workspace_invitation',{p_token_hash:hash});
  if(error || !workspaceId) return {success:false as const,error:'Die Einladung ist ungültig, abgelaufen oder wurde bereits verwendet.'};
  return {success:true as const};
}
