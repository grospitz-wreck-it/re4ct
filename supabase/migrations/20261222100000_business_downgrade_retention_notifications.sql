-- Business downgrade foundation: global retention, event ledger and in-app notices.
-- This migration records downgrade intent. Asset access blocking and storage purge
-- are deliberately implemented in application/API layers in a follow-up step.

create table if not exists public.platform_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  description text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.platform_settings(setting_key,setting_value,description)
values (
  'business_downgrade_retention_days',
  '365'::jsonb,
  'Global retention period for assets made unavailable after a Business-to-Free downgrade.'
)
on conflict (setting_key) do nothing;

create table if not exists public.workspace_downgrade_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  from_plan_id text not null,
  to_plan_id text not null,
  retention_days integer not null check (retention_days between 1 and 3650),
  downgraded_at timestamptz not null default now(),
  purge_after timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','purging','completed','failed','cancelled')),
  purge_started_at timestamptz,
  purged_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists workspace_downgrade_events_due_idx
  on public.workspace_downgrade_events(status,purge_after)
  where status in ('pending','failed');

create index if not exists workspace_downgrade_events_workspace_idx
  on public.workspace_downgrade_events(workspace_id,downgraded_at desc);

create table if not exists public.platform_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete set null,
  notification_type text not null default 'platform',
  title text not null,
  body text not null,
  metadata jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists platform_notifications_recipient_created_idx
  on public.platform_notifications(recipient_user_id,created_at desc);

alter table public.platform_settings enable row level security;
alter table public.workspace_downgrade_events enable row level security;
alter table public.platform_notifications enable row level security;

revoke all on public.platform_settings,public.workspace_downgrade_events,public.platform_notifications from anon,authenticated;
grant all on public.platform_settings,public.workspace_downgrade_events to service_role;
grant all on public.platform_notifications to service_role;
grant select on public.platform_notifications to authenticated;
grant update(read_at) on public.platform_notifications to authenticated;

drop policy if exists "users read own platform notifications" on public.platform_notifications;
create policy "users read own platform notifications"
  on public.platform_notifications for select to authenticated
  using (recipient_user_id=(select auth.uid()));

drop policy if exists "users mark own platform notifications read" on public.platform_notifications;
create policy "users mark own platform notifications read"
  on public.platform_notifications for update to authenticated
  using (recipient_user_id=(select auth.uid()))
  with check (recipient_user_id=(select auth.uid()));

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
  if old.plan_id='business' and new.plan_id='free'
     and old.status in ('active','trialing')
     and new.status in ('active','trialing') then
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
      new.workspace_id,old.plan_id,new.plan_id,v_retention_days,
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
  when (old.plan_id is distinct from new.plan_id)
  execute function public.record_business_workspace_downgrade();

revoke all on function public.record_business_workspace_downgrade() from public,anon,authenticated;
