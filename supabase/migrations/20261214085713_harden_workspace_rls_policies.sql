create or replace function public.is_workspace_member(p_workspace_id uuid, p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_memberships m where m.workspace_id = p_workspace_id and m.user_id = p_user_id);
$$;

create or replace function public.has_workspace_role(p_workspace_id uuid, p_roles text[], p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_memberships m where m.workspace_id = p_workspace_id and m.user_id = p_user_id and m.role = any(p_roles));
$$;

revoke all on function public.is_workspace_member(uuid, uuid) from public;
revoke all on function public.has_workspace_role(uuid, text[], uuid) from public;
grant execute on function public.is_workspace_member(uuid, uuid) to authenticated;
grant execute on function public.has_workspace_role(uuid, text[], uuid) to authenticated;

drop policy if exists "workspace members can read their workspaces" on public.workspaces;
create policy "workspace members can read their workspaces" on public.workspaces for select to authenticated using (public.is_workspace_member(id));
drop policy if exists "workspace admins can update workspace" on public.workspaces;
create policy "workspace admins can update workspace" on public.workspaces for update to authenticated using (public.has_workspace_role(id, array['owner','admi¶»§q«^