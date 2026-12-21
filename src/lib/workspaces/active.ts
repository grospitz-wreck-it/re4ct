import {cookies} from 'next/headers';
import {createClient} from '@/lib/supabase/server';
export type WorkspaceMembership={workspace_id:string;role:string;workspace:{id:string;name:string;slug?:string}|null};
type WorkspaceMembershipRow = WorkspaceMembership;
type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;
export async function getActiveWorkspaceMembership(supabase:SupabaseServerClient,userId:string):Promise<WorkspaceMembership|null>{
 const [r,c]=await Promise.all([supabase.from('workspace_memberships').select('workspace_id,role,workspace:workspaces(id,name,slug)').eq('user_id',userId),cookies()]);
 const rows=(r.data ?? []) as WorkspaceMembershipRow[];
 if(r.error||!rows.length)return null;
 const id=c.get('re4ct_active_workspace')?.value;
 return rows.find((membership)=>membership.workspace_id===id) ?? rows[0] ?? null;
}
