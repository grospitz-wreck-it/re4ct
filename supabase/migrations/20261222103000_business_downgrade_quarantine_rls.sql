-- Enforce Business downgrade quarantine at the database boundary.
-- Service-role maintenance remains able to inspect and purge retained data.

create or replace function public.workspace_has_active_downgrade(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_downgrade_events e
    where e.workspace_id = p_workspace_id
      and e.status in ('pending','purging','failed','completed')
  );
$$;

revoke all on function public.workspace_has_active_downgrade(uuid) from public, anon;
grant execute on function public.workspace_has_active_downgrade(uuid) to authenticated, service_role;

-- Restrictive policies are ANDed with existing workspace membership policies.
drop policy if exists "downgrade quarantine content pieces" on public.content_pieces;
create policy "downgrade quarantine content pieces"
on public.content_pieces as restrictive for all to authenticated
using (not public.workspace_has_active_downgrade(workspace_id))
with check (not public.workspace_has_active_downgrade(workspace_id));

drop policy if exists "downgrade quarantine media assets" on public.content_media_assets;
create policy "downgrade quarantine media assets"
on public.content_media_assets as restrictive for all to authenticated
using (not public.workspace_has_active_downgrade(workspace_id))
with check (not public.workspace_has_active_downgrade(workspace_id));

drop policy if exists "downgrade quarantine brands" on public.brands;
create policy "downgrade quarantine brands"
on public.brands as restrictive for all to authenticated
using (not public.workspace_has_active_downgrade(workspace_id))
with check (not public.workspace_has_active_downgrade(workspace_id));

drop policy if exists "downgrade quarantine social accounts" on public.social_accounts;
create policy "downgrade quarantine social accounts"
on public.social_accounts as restrictive for all to authenticated
using (not public.workspace_has_active_downgrade(workspace_id))
with check (not public.workspace_has_active_downgrade(workspace_id));

drop policy if exists "downgrade quarantine social comments" on public.social_comments;
create policy "downgrade quarantine social comments"
on public.social_comments as restrictive for all to authenticated
using (not public.workspace_has_active_downgrade(workspace_id))
with check (not public.workspace_has_active_downgrade(workspace_id));

drop policy if exists "downgrade quarantine content targets" on public.content_piece_targets;
create policy "downgrade quarantine content targets"
on public.content_piece_targets as restrictive for all to authenticated
using (
  exists (
    select 1 from public.content_pieces cp
    where cp.id = content_piece_targets.content_piece_id
      and not public.workspace_has_active_downgrade(cp.workspace_id)
  )
)
with check (
  exists (
    select 1 from public.content_pieces cp
    where cp.id = content_piece_targets.content_piece_id
      and not public.workspace_has_active_downgrade(cp.workspace_id)
  )
);

comment on function public.workspace_has_active_downgrade(uuid) is
'True while a Business downgrade quarantine is active. Retained rows are hidden from authenticated workspace members until the purge completes.';

drop policy if exists "downgrade quarantine brand voice profiles" on public.brand_voice_profiles;
create policy "downgrade quarantine brand voice profiles"
on public.brand_voice_profiles as restrictive for all to authenticated
using (
  exists (
    select 1 from public.brands b
    where b.id = brand_voice_profiles.brand_id
      and not public.workspace_has_active_downgrade(b.workspace_id)
  )
)
with check (
  exists (
    select 1 from public.brands b
    where b.id = brand_voice_profiles.brand_id
      and not public.workspace_has_active_downgrade(b.workspace_id)
  )
);
