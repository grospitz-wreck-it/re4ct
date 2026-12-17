-- Shared brand logos are public read assets; only workspace owners/admins can write them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('brand-assets', 'brand-assets', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true, file_size_limit=5242880, allowed_mime_types=array['image/png','image/jpeg','image/webp'];

drop policy if exists "Brand logos are publicly readable" on storage.objects;
create policy "Brand logos are publicly readable" on storage.objects
for select using (bucket_id = 'brand-assets');

drop policy if exists "Workspace owners and admins upload brand logos" on storage.objects;
create policy "Workspace owners and admins upload brand logos" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = split_part(name, '/', 2)
      and b.workspace_id::text = split_part(name, '/', 1)
      and public.has_workspace_role(b.workspace_id, array['owner','admin'])
  )
);

drop policy if exists "Workspace owners and admins update brand logos" on storage.objects;
create policy "Workspace owners and admins update brand logos" on storage.objects
for update to authenticated
using (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = split_part(name, '/', 2)
      and b.workspace_id::text = split_part(name, '/', 1)
      and public.has_workspace_role(b.workspace_id, array['owner','admin'])
  )
)
with check (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = split_part(name, '/', 2)
      and b.workspace_id::text = split_part(name, '/', 1)
      and public.has_workspace_role(b.workspace_id, array['owner','admin'])
  )
);

drop policy if exists "Workspace owners and admins delete brand logos" on storage.objects;
create policy "Workspace owners and admins delete brand logos" on storage.objects
for delete to authenticated
using (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = split_part(name, '/', 2)
      and b.workspace_id::text = split_part(name, '/', 1)
      and public.has_workspace_role(b.workspace_id, array['owner','admin'])
  )
);
