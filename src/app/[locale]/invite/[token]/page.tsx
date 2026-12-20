import {createHash} from 'node:crypto';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {InvitationOnboarding} from '@/components/auth/invitation-onboarding';

export default async function AcceptWorkspaceInvite({params}:{params:Promise<{token:string;locale:string}>}) {
  const {token,locale}=await params;
  if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return <InvalidInvite locale={locale}/>;
  const admin=createAdminClient();
  const hash=createHash('sha256').update(token).digest('hex');
  const {data:invitation}=await admin.from('workspace_invitations')
    .select('workspace_id,email,role,invitee_name,expires_at,accepted_at,revoked_at')
    .eq('token_hash',hash).maybeSingle();
  const valid=!!invitation&&!invitation.accepted_at&&!invitation.revoked_at&&new Date(invitation.expires_at).getTime()>new Date().getTime();
  if(!valid) return <InvalidInvite locale={locale}/>;
  const {data:workspace}=await admin.from('workspaces').select('name').eq('id',invitation.workspace_id).maybeSingle();
  const supabase=await createClient();
  const {data:{user}}=supabase?await supabase.auth.getUser():{data:{user:null}};
  return <InvitationOnboarding token={token} locale={locale} email={invitation.email} inviteeName={invitation.invitee_name} role={invitation.role} workspaceName={workspace?.name||'re4ct Workspace'} userEmail={user?.email||null}/>;
}

function InvalidInvite({locale}:{locale:string}) {
  const en=locale==='en';
  return <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f5f0] px-5">
    <section className="max-w-md rounded-3xl bg-[#fffefa] p-9 text-center shadow-xl">
      <h1 className="text-2xl font-black">{en?'Invitation unavailable':'Einladung nicht verfügbar'}</h1>
      <p className="mt-3 text-sm leading-6 text-black/55">{en?'This invitation is invalid, expired or has already been used. Ask the workspace owner for a new link.':'Dieser Einladungslink ist ungültig, abgelaufen oder wurde bereits verwendet. Bitte lass dir einen neuen Link schicken.'}</p>
    </section>
  </main>;
}
