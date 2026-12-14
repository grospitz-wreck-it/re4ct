drop policy if exists "editors can create brands" on public.brands;
create policy "editors can create brands" on public.brands
for insert to authenticated
with check (
  created_by = (select auth.uid())
  and public.has_workspace_role(workspace_id, array['owner','admin','editor'])
);
