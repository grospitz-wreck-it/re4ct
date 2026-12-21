-- Preserve shared workspace/content records while allowing an account to be erased.
-- Creator attribution is cleared (not reassigned) to avoid falsely attributing work.
alter table public.brands alter column created_by drop not null;
alter table public.brands drop constraint brands_created_by_fkey;
alter table public.brands add constraint brands_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

alter table public.content_pieces alter column created_by drop not null;
alter table public.content_pieces drop constraint content_pieces_created_by_fkey;
alter table public.content_pieces add constraint content_pieces_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

alter table public.content_media_assets alter column created_by drop not null;
alter table public.content_media_assets drop constraint content_media_assets_created_by_fkey;
alter table public.content_media_assets add constraint content_media_assets_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

-- A workspace must not disappear merely because its original creator leaves.
alter table public.workspaces alter column created_by drop not null;
alter table public.workspaces drop constraint workspaces_created_by_fkey;
alter table public.workspaces add constraint workspaces_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

-- Keep publisher source and consent history, but detach it from the deleted auth identity.
alter table public.publisher_sources alter column user_id drop not null;
alter table public.publisher_sources drop constraint publisher_sources_user_id_fkey;
alter table public.publisher_sources add constraint publisher_sources_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

alter table public.publisher_sources drop constraint publisher_sources_check;
alter table public.publisher_sources add constraint publisher_sources_check
  check (source_mode <> 'crawl' or status = 'revoked' or
    (crawl_authorized_at is not null and crawl_authorized_by is not null));

alter table public.publisher_source_consent_events alter column user_id drop not null;
alter table public.publisher_source_consent_events drop constraint publisher_source_consent_events_user_id_fkey;
alter table public.publisher_source_consent_events add constraint publisher_source_consent_events_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

create or replace function public.prepare_account_deletion(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null then
    raise exception 'User id is required';
  end if;

  if exists (
    select 1 from public.workspace_memberships
    where user_id = p_user_id and role = 'owner'
  ) then
    raise exception 'Resolve all owned workspaces before deleting the account';
  end if;

  if exists (
    select 1
    from public.publisher_source_consent_events e
    left join public.publisher_sources s on s.id = e.source_id
    where (e.user_id = p_user_id or s.user_id = p_user_id or s.crawl_authorized_by = p_user_id)
      and e.signed_document_path is not null
  ) then
    raise exception 'Signed publisher consent documents require manual retention review';
  end if;

  -- Revoke sources but retain their consent/audit events in pseudonymized form.
  update public.publisher_sources
  set status = 'revoked', user_id = null, crawl_authorized_by = null, updated_at = now()
  where user_id = p_user_id;

  update public.publisher_sources
  set status = 'revoked', crawl_authorized_by = null, updated_at = now()
  where crawl_authorized_by = p_user_id and user_id <> p_user_id;

  update public.publisher_source_consent_events
  set user_id = null
  where user_id = p_user_id;

  -- Preserve shared content; remove the creator reference instead of deleting/reassigning it.
  update public.brands set created_by = null where created_by = p_user_id;
  update public.content_pieces set created_by = null where created_by = p_user_id;
  update public.content_media_assets set created_by = null where created_by = p_user_id;
  update public.workspaces set created_by = null where created_by = p_user_id;

  -- Personal OAuth connections are never transferred. Their dependent tokens,
  -- comments, metrics, and publication rows are removed by their FK cascades.
  delete from public.social_accounts where connected_by = p_user_id;
  delete from public.social_oauth_states where user_id = p_user_id;
  delete from public.workspace_invitations where invited_by = p_user_id;
  delete from public.platform_user_roles where user_id = p_user_id;
end;
$$;

revoke all on function public.prepare_account_deletion(uuid) from public, anon, authenticated;
grant execute on function public.prepare_account_deletion(uuid) to service_role;
