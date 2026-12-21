create table if not exists public.plan_catalog (
  id text primary key,
  name text not null,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.plan_entitlements (
  plan_id text not null references public.plan_catalog(id) on delete cascade,
  feature_key text not null,
  enabled boolean not null default false,
  limit_value jsonb,
  updated_at timestamptz not null default now(),
  primary key (plan_id, feature_key)
);
create table if not exists public.workspace_subscriptions (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  plan_id text not null references public.plan_catalog(id) on delete restrict default 'free',
  status text not null default 'active' check (status in ('active','trialing','past_due','cancelled','suspended')),
  billing_provider text,
  billing_customer_id text,
  billing_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.workspace_entitlement_overrides (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  feature_key text not null,
  enabled boolean,
  limit_value jsonb,
  reason text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (workspace_id, feature_key),
  check (enabled is not null or limit_value is not null)
);
create index if not exists workspace_subscriptions_plan_idx on public.workspace_subscriptions(plan_id);
create index if not exists workspace_entitlement_overrides_workspace_idx on public.workspace_entitlement_overrides(workspace_id);

insert into public.plan_catalog (id,name,description,is_active,sort_order) values
  ('free','Free','Persönlicher Workspace ohne Teamfunktionen.',true,10),
  ('business','Business','Workspace-Tarif für Zusammenarbeit und Business-Funktionen.',true,20)
on conflict (id) do update set name=excluded.name, description=excluded.description,
  is_active=excluded.is_active, sort_order=excluded.sort_order, updated_at=now();

insert into public.plan_entitlements (plan_id,feature_key,enabled,limit_value) values
  ('free','content.create',true,null),
  ('free','content.schedule',true,null),
  ('free','team.collaboration',false,null),
  ('free','team.invite',false,'0'::jsonb),
  ('free','brands.multiple',false,'1'::jsonb),
  ('free','ai.assistant',true,null),
  ('free','publisher.n18t',false,null),
  ('free','social.accounts',true,'2'::jsonb),
  ('free','media.storage_mb',true,'1024'::jsonb),
  ('business','content.create',true,null),
  ('business','content.schedule',true,null),
  ('business','team.collaboration',true,null),
  ('business','team.invite',true,null),
  ('business','brands.multiple',true,null),
  ('business','ai.assistant',true,null),
  ('business','publisher.n18t',true,null),
  ('business','social.accounts',true,null),
  ('business','media.storage_mb',true,'10240'::jsonb)
on conflict (plan_id,feature_key) do update set enabled=excluded.enabled,
  limit_value=excluded.limit_value, updated_at=now();

insert into public.workspace_subscriptions (workspace_id,plan_id,status)
select id,'free','active' from public.workspaces
on conflict (workspace_id) do nothing;

create or replace function public.assign_default_workspace_plan()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.workspace_subscriptions (workspace_id,plan_id,status)
  values (new.id,'free','active') on conflict (workspace_id) do nothing;
  return new;
end;
$$;
drop trigger if exists workspaces_assign_default_plan on public.workspaces;
create trigger workspaces_assign_default_plan after insert on public.workspaces
for each row execute function public.assign_default_workspace_plan();

alter table public.plan_catalog enable row level security;
alter table public.plan_entitlements enable row level security;
alter table public.workspace_subscriptions enable row level security;
alter table public.workspace_entitlement_overrides enable row level security;

create policy "authenticated can read active plans" on public.plan_catalog
for select to authenticated using (is_active);
create policy "authenticated can read plan entitlements" on public.plan_entitlements
for select to authenticated using (
  exists (select 1 from public.plan_catalog p where p.id=plan_entitlements.plan_id and p.is_active)
);
create policy "workspace members can read subscriptions" on public.workspace_subscriptions
for select to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id=workspace_subscriptions.workspace_id and m.user_id=(select auth.uid()))
);
create policy "workspace members can read entitlement overrides" on public.workspace_entitlement_overrides
for select to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id=workspace_entitlement_overrides.workspace_id and m.user_id=(select auth.uid()))
);
revoke all on public.plan_catalog, public.plan_entitlements, public.workspace_subscriptions, public.workspace_entitlement_overrides from anon, authenticated;
grant select on public.plan_catalog, public.plan_entitlements, public.workspace_subscriptions, public.workspace_entitlement_overrides to authenticated;
grant all on public.plan_catalog, public.plan_entitlements, public.workspace_subscriptions, public.workspace_entitlement_overrides to service_role;
revoke all on function public.assign_default_workspace_plan() from public, anon, authenticated;
