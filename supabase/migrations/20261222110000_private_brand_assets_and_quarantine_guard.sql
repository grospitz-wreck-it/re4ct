-- Business downgrade: private brand assets and explicit write guard for privileged RPCs.
-- Existing public object URLs stop working once the bucket is private. Active workspace
-- members and platform admins use the authenticated /api/brand-assets proxy instead.
update storage.buckets set public=false where id='brand-assets';

drop policy if exists "Brand logos are publicly readable" on storage.objects;
drop policy if exists "Workspace members can read active brand logos" on storage.objects;
create policy "Workspace members can read active brand logos"
on storage.objects for select to authenticated
using (
  bucket_id='brand-assets'
  and exists (
    select 1
    from public.brands b
    where b.id::text=split_part(name,'/',2)
      and b.workspace_id::text=split_part(name,'/',1)
      and not public.workspace_has_active_downgrade(b.workspace_id)
      and exists (
        select 1 from public.workspace_memberships wm
        where wm.workspace_id=b.workspace_id and wm.user_id=(select auth.uid())
      )
  )
);

create or replace function public.reject_quarantined_brand_update()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
begin
  if public.workspace_has_active_downgrade(old.workspace_id) then
    raise exception 'Business workspace is in downgrade retention quarantine';
  end if;
  return new;
end;
$$;

drop trigger if exists brands_reject_quarantined_update on public.brands;
create trigger brands_reject_quarantined_update
before update on public.brands
for each row execute function public.reject_quarantined_brand_update();

revoke all on function public.reject_quarantined_brand_update() from public,anon,authenticated;
