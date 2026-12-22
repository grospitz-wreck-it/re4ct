import 'server-only';
import {cache} from 'react';
import {cookies} from 'next/headers';
import {createClient} from '@/lib/supabase/server';

export type WorkspaceRequestMembership = {
  workspace_id: string;
  role: string;
  workspace: {id: string; name: string; slug?: string} | null;
};

type MembershipRow = {
  workspace_id: string;
  role: string;
  workspace: {id: string; name: string; slug?: string} | {id: string; name: string; slug?: string}[] | null;
};

/** Share auth and active-workspace resolution across the workspace layout and page in one server render. */
export const getWorkspaceRequestContext = cache(async () => {
  const supabase = await createClient();
  if (!supabase) return {supabase: null, user: null, memberships: [] as WorkspaceRequestMembership[], membership: null};

  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return {supabase, user: null, memberships: [] as WorkspaceRequestMembership[], membership: null};

  const [result, cookieStore] = await Promise.all([
    supabase.from('workspace_memberships').select('workspace_id,role,workspace:workspaces(id,name,slug)').eq('user_id', user.id),
    cookies()
  ]);
  const rows = (result.data || []) as MembershipRow[];
  const memberships: WorkspaceRequestMembership[] = rows.map(row => ({
    workspace_id: row.workspace_id,
    role: row.role,
    workspace: Array.isArray(row.workspace) ? row.workspace[0] ?? null : row.workspace
  }));
  const activeId = cookieStore.get('re4ct_active_workspace')?.value;
  const membership = memberships.find(item => item.workspace_id === activeId) ?? memberships[0] ?? null;
  return {supabase, user, memberships, membership};
});
