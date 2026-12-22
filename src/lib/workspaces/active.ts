import {cookies} from 'next/headers';
import {createClient} from '@/lib/supabase/server';

export type WorkspaceMembership = {
  workspace_id: string;
  role: string;
  workspace: {id: string; name: string; slug?: string} | null;
};

type WorkspaceMembershipRow = {
  workspace_id: string;
  role: string;
  workspace:
    | {id: string; name: string; slug?: string}
    | {id: string; name: string; slug?: string}[]
    | null;
};

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

export async function getActiveWorkspaceMembership(
  supabase: SupabaseServerClient,
  userId: string
): Promise<WorkspaceMembership | null> {
  const [result, cookieStore] = await Promise.all([
    supabase
      .from('workspace_memberships')
      .select('workspace_id,role,workspace:workspaces(id,name,slug)')
      .eq('user_id', userId),
    cookies()
  ]);

  if (result.error || !result.data?.length) return null;

  const rows = result.data as WorkspaceMembershipRow[];
  const activeId = cookieStore.get('re4ct_active_workspace')?.value;
  const selected = rows.find((membership) => membership.workspace_id === activeId) ?? rows[0];
  if (!selected) return null;

  const workspace = Array.isArray(selected.workspace)
    ? selected.workspace[0] ?? null
    : selected.workspace ?? null;

  return {
    workspace_id: selected.workspace_id,
    role: selected.role,
    workspace
  };
}
