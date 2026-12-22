create index if not exists workspace_downgrade_events_stale_purge_idx
  on public.workspace_downgrade_events(purge_started_at)
  where status='purging';

-- A downgrade must stop automated publishing immediately, not only hide its UI.
-- Existing content and account records remain retained for the configured retention period.
create or replace function public.pause_business_workspace_automation()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
begin
  update public.social_accounts
  set is_enabled=false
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

drop trigger if exists workspace_downgrade_pause_automation on public.workspace_downgrade_events;
create trigger workspace_downgrade_pause_automation
after insert on public.workspace_downgrade_events
for each row execute function public.pause_business_workspace_automation();

revoke all on function public.pause_business_workspace_automation() from public,anon,authenticated;
