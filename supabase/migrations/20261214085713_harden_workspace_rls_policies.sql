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
create policy "workspace admins can update workspace" on public.workspaces for update to authenticated using (public.has_workspace_role(id, array['owner','admin'])) with check (public.has_workspace_role(id, array['owner','admin']));
drop policy if exists "members can read workspace memberships" on public.workspace_memberships;
create policy "members can read workspace memberships" on public.workspace_memberships for select to authenticated using (user_id = (select auth.uid()) or public.has_workspace_role(workspace_id, array['owner','admin']));
drop policy if exists "admins can add non-owner members" on public.workspace_memberships;
create policy "admins can add non-owner members" on public.workspace_memberships for insert to authenticated with check (role <> 'owner' and public.has_workspace_role(workspace_id, array['owner','admin']));
drop policy if exists "admins can update non-owner members" on public.workspace_memberships;
create policy "admins can update non-owner members" on public.workspace_memberships for update to authenticated using (role <> 'owner' and public.has_workspace_role(workspace_id, array['owner','admin'])) with check (role <> 'owner' and public.has_workspace_role(workspace_id, array['owner','admin']));
drop policy if exists "admins can remove non-owner members" on public.workspace_memberships;
create policy "admins can remove non-owner members" on public.workspace_memberships for delete to authenticated using (role <> 'owner' and public.has_workspace_role(workspace_id, array['owner','admin']));
drop policy if exists "workspace members can read brands" on public.brands;
create policy "workspace members can read brands" on public.brands for select to authenticated using (public.is_workspace_member(workspace_id));
drop policy if exists "editors can create brands" on public.brands;
create policy "editors can create brands" on public.brands for insert to authenticated with check (public.has_workspace_role(workspace_id, array['owner','admin','editor']));
drop policy if exists "editors can update brands" on public.brands;
create policy "editors can update brands" on public.brands for update to authenticated using (public.has_workspace_role(workspace_id, array['owner','admin','editor'])) with check (public.has_workspace_role(workspace_id, array['owner','admin','editor']));
drop policy if exists "editors can delete brands" on public.brands;
create policy "editors can delete brands" on public.brands for delete to authenticated using (public.has_workspace_role(workspace_id, array['owner','admin','editor']));
drop policy if exists "workspace members can read brand voice" on public.brand_voice_profiles;
create policy "workspace members can read brand voice" on public.brand_voice_profiles for select to authenticated using (exists (select 1 from public.brands b where b.id = brand_voice_profiles.brand_id and public.is_workspace_member(b.workspace_id)));
drop policy if exists "editors can manage brand voice" on public.brand_voice_profiles;
create policy "editors can manage brand voice" on public.brand_voice_profiles for all to authenticated using (exists (select 1 from public.brands b where b.id = brand_voice_profiles.brand_id and public.has_workspace_role(b.workspace_id, array['owner','admin','editor']))) with check (exists (select 1 from public.brands b where b.id = brand_voice_profiles.brand_id and public.has_workspace_role(b.workspace_id, array['owner','admin','editor'])));
