-- Qualify the storage object path explicitly. The inner brands table also has a
-- "name" column, so an unqualified reference resolves to brands.name and breaks
-- path matching for both logo reads and uploads.
drop policy if exists "Workspace members can read active brand logos" on storage.objects;
create policy "Workspace members can read active brand logos"
on storage.objects for select to authenticated
using (
  bucket_id='brand-assets'
  and exists (
    select 1
    from public.brands b
    where b.id::text=split_part(storage.objects.name,'/',2)
      and b.workspace_id::text=split_part(storage.objects.name,'/',1)
      and not public.workspace_has_active_downgrade(b.workspace_id)
      and exists (
        select 1 from public.workspace_memberships wm
        where wm.workspace_id=b.workspace_id and wm.user_id=(select auth.uid())
      )
  )
);

drop policy if exists "downgrade quarantine brand asset storage" on storage.objects;
create policy "downgrade quarantine brand asset storage"
on storage.objects as restrictive
for all to authenticated
using (
  bucket_id <> 'brand-assets'
  or exists (
    select 1
    from public.brands b
    where b.id::text=split_part(storage.objects.name,'/',2)
      and b.workspace_id::text=split_part(storage.objects.name,'/',1)
      and not public.workspace_has_active_downgrade(b.workspace_id)
      and public.has_workspace_role(b.workspace_id,array['owner','admin'])
  )
)
with check (
  bucket_id <> 'brand-assets'
  or exists (
    select 1
    from public.brands b
    where b.id::text=split_part(storage.objects.name,'/',2)
      and b.workspace_id::text=split_part(storage.objects.name,'/',1)
      and not public.workspace_has_active_downgrade(b.workspace_id)
      and public.has_workspace_role(b.workspace_id,array['owner','admin'])
  )
);
