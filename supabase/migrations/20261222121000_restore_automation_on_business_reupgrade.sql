-- Preserve only automation state changed by the downgrade so a timely re-upgrade
-- can restore it. Existing disabled accounts and non-scheduled content stay untouched.
alter table public.workspace_downgrade_events
  add column if not exists automation_snapshot jsonb not null default '{}'::jsonb;

create or replace function public.pause_business_workspace_automation()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
declare
  v_snapshot jsonb;
begin
  select jsonb_build_object(
    'enabled_social_account_ids',
    coalesce((
      select jsonb_agg(sa.id)
      from public.social_accounts sa
      where sa.workspace_id=new.workspace_id and sa.is_enabled=true
    ),'[]'::jsonb),
    'publications',
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',cpp.id,
        'status',cpp.status,
        'last_error',cpp.last_error
      ))
      from public.content_piece_publications cpp
      join public.content_pieces cp on cp.id=cpp.content_piece_id
      where cp.workspace_id=new.workspace_id
        and cpp.status in ('pending','retry_wait','publishing')
    ),'[]'::jsonb),
    'content_pieces',
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',cp.id,
        'status',cp.status,
        'scheduled_at',cp.scheduled_at
      ))
      from public.content_pieces cp
      where cp.workspace_id=new.workspace_id
        and cp.status in ('scheduled','publishing')
    ),'[]'::jsonb)
  ) into v_snapshot;

  update public.workspace_downgrade_events
  set automation_snapshot=v_snapshot
  where id=new.id;

  update public.social_accounts
  set is_enabled=false,updated_at=now()
  where workspace_id=new.workspace_id and is_enabled=true;

  update public.content_piece_publications cpp
  set status='needs_review',
      last_error='Workspace auf Free umgestellt; Veröffentlichung wurde aus Sicherheitsgründen angehalten.',
      updated_at=now()
  where cpp.status in ('pending','retry_wait','publishing')
    and exists (
      select 1
      from public.content_piece_targets cpt
      join public.content_pieces cp on cp.id=cpt.content_piece_id
      where cpt.id=cpp.content_piece_target_id
        and cp.workspace_id=new.workspace_id
    );

  update public.content_pieces
  set status='draft',scheduled_at=null,updated_at=now()
  where workspace_id=new.workspace_id
    and status in ('scheduled','publishing');

  return new;
end;
$$;

create or replace function public.restore_business_workspace_automation()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
begin
  if old.status='pending' and new.status='cancelled'
     and new.purge_started_at is null then
    update public.social_accounts sa
    set is_enabled=true,updated_at=now()
    where sa.workspace_id=new.workspace_id
      and sa.id in (
        select value::uuid
        from jsonb_array_elements_text(
          coalesce(new.automation_snapshot->'enabled_social_account_ids','[]'::jsonb)
        )
      );

    update public.content_piece_publications cpp
    set status=snapshot.status,
        last_error=snapshot.last_error,
        updated_at=now()
    from jsonb_to_recordset(
      coalesce(new.automation_snapshot->'publications','[]'::jsonb)
    ) as snapshot(id uuid,status text,last_error text)
    where cpp.id=snapshot.id;

    update public.content_pieces cp
    set status=snapshot.status,
        scheduled_at=snapshot.scheduled_at,
        updated_at=now()
    from jsonb_to_recordset(
      coalesce(new.automation_snapshot->'content_pieces','[]'::jsonb)
    ) as snapshot(id uuid,status text,scheduled_at timestamptz)
    where cp.id=snapshot.id
      and cp.workspace_id=new.workspace_id;
  end if;
  return new;
end;
$$;

drop trigger if exists workspace_downgrade_restore_automation on public.workspace_downgrade_events;
create trigger workspace_downgrade_restore_automation
after update of status on public.workspace_downgrade_events
for each row
when (old.status is distinct from new.status)
execute function public.restore_business_workspace_automation();

revoke all on function public.restore_business_workspace_automation() from public,anon,authenticated;
