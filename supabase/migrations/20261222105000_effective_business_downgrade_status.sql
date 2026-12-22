-- Treat a cancelled, suspended or past-due Business subscription as an
-- effective downgrade to Free, matching getWorkspaceEntitlements().
create or replace function public.record_business_workspace_downgrade()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_retention_days integer;
  v_event_id uuid;
begin
  if old.plan_id='business'
     and old.status in ('active','trialing')
     and (new.plan_id='free' or new.status not in ('active','trialing')) then
    select case
      when jsonb_typeof(setting_value)='number'
        then greatest(1,least(3650,(setting_value #>> '{}')::integer))
      else 365
    end
    into v_retention_days
    from public.platform_settings
    where setting_key='business_downgrade_retention_days';

    v_retention_days := coalesce(v_retention_days,365);

    insert into public.workspace_downgrade_events(
      workspace_id,from_plan_id,to_plan_id,retention_days,purge_after
    ) values (
      new.workspace_id,'business','free',v_retention_days,
      now() + make_interval(days => v_retention_days)
    ) returning id into v_event_id;

    insert into public.platform_notifications(
      recipient_user_id,workspace_id,notification_type,title,body,metadata
    )
    select
      membership.user_id,
      new.workspace_id,
      'business_downgrade',
      'Dein Workspace wurde auf Free umgestellt',
      'Der Business-Tarif ist nicht mehr aktiv. Bisherige Business-Inhalte sind im Workspace nicht mehr verfügbar. Die Aufbewahrungsfrist beträgt '||v_retention_days||' Tage; danach werden die gespeicherten Inhalte und Marken gelöscht.',
      jsonb_build_object(
        'downgrade_event_id',v_event_id,
        'from_plan','business',
        'to_plan','free',
        'retention_days',v_retention_days,
        'purge_after',now() + make_interval(days => v_retention_days)
      )
    from public.workspace_memberships membership
    where membership.workspace_id=new.workspace_id;
  end if;
  return new;
end;
$$;

drop trigger if exists workspace_business_downgrade_notice on public.workspace_subscriptions;
create trigger workspace_business_downgrade_notice
  after update of plan_id,status on public.workspace_subscriptions
  for each row
  when (old.plan_id is distinct from new.plan_id or old.status is distinct from new.status)
  execute function public.record_business_workspace_downgrade();

create or replace function public.cancel_unstarted_business_downgrade()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.plan_id='business'
     and new.status in ('active','trialing')
     and (old.plan_id='free' or old.status not in ('active','trialing')) then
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
  after update of plan_id,status on public.workspace_subscriptions
  for each row
  when (old.plan_id is distinct from new.plan_id or old.status is distinct from new.status)
  execute function public.cancel_unstarted_business_downgrade();

revoke all on function public.record_business_workspace_downgrade() from public,anon,authenticated;
revoke all on function public.cancel_unstarted_business_downgrade() from public,anon,authenticated;
