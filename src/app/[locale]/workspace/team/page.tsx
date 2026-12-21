import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {TeamManager} from '@/components/workspace/team-manager';
import {getActiveWorkspaceMembership} from '@/lib/workspaces/active';
import {getWorkspaceEntitlements,hasWorkspaceFeature} from '@/lib/billing/entitlements';

export default async function TeamPage({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params;
  const supabase=await createClient();
  if(!supabase) redirect('/login');
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect('/login');
  const membership=await getActiveWorkspaceMembership(supabase,user.id);
  if(!membership) redirect('/workspace');
  if(!['owner','admin'].includes(membership.role)) redirect('/workspace');
  let canInvite=false; try{const e=await getWorkspaceEntitlements(supabase,membership.workspace_id);canInvite=hasWorkspaceFeature(e,'team.invite');}catch{canInvite=false;}
  const workspaceId=membership.workspace_id;
  const admin=createAdminClient();
  const [{data:members},{data:invitations},{data:{users}}]=await Promise.all([
    admin.from('workspace_memberships').select('user_id,role,created_at')
      .eq('workspace_id',workspaceId).order('created_at'),
    admin.from('workspace_invitations').select('id,email,role,invitee_name,expires_at,created_at')
      .eq('workspace_id',workspaceId).is('accepted_at',null).is('revoked_at',null).order('created_at',{ascending:false}),
    admin.auth.admin.listUsers({perPage:1000})
  ]);
  const userMap=new Map(users.map(item=>[item.id,item]));
  const memberRows=(members||[]).map(item=>({
    id:item.user_id,role:item.role,createdAt:item.created_at,
    email:userMap.get(item.user_id)?.email||'',
    name:userMap.get(item.user_id)?.user_metadata?.full_name||''
  }));
  const language=locale==='en'?'en':'de';
  return <TeamManager language={language} role={membership.role}
    workspaceName={(membership.workspace as unknown as {name:string}|null)?.name||'Workspace'}
    members={memberRows} invitations={invitations||[]} currentUserId={user.id} canInvite={canInvite}/>;
}
