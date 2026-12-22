-- A Business re-upgrade before the purge starts cancels the quarantine.
-- Once purging has started, data may already have been deleted and cannot be restored.
create or replace function public.cancel_unstarted_business_downgrade()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.plan_id='free' and new.plan_id='business' then
    update public.workspace_downgrade_events
    set status='cancelled',last_error=null
    where workspace_id=new.workspace_id
      and status='pending'
      and purge_started_at is null;
  end if;
  return new;
end;
$$;

drop trigger if exists workspace_cancel_unstarted_downgrade on public.workspace_subscriptions;
create trigger workspace_cancel_unstarted_downgrade
  after update of plan_id on public.workspace_subscriptions
  for each row
  when (old.plan_id is distinct from new.plan_id)
  execute function public.cancel_unstarted_business_downgrade();

revoke all on function public.cancel_unstarted_business_downgrade() from public,anon,authenticated;
