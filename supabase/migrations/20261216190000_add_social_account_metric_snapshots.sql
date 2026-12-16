create table if not exists public.social_account_metric_snapshots (
 id uuid primary key default gen_random_uuid(),
 social_account_id uuid not null references public.social_accounts(id) on delete cascade,
 snapshot_date date not null,
 followers_count bigint,
 metrics jsonb not null default '{}'::jsonb,
 sync_status text not null default 'ok' check (sync_status in ('ok','missing_scope','error')),
 sync_error text,
 captured_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 unique (social_account_id,snapshot_date),
 check (followers_count is null or followers_count>=0)
);
create index if not exists social_account_metric_snapshots_account_date_idx on public.social_account_metric_snapshots(social_account_id,snapshot_date desc);
alter table public.social_account_metric_snapshots enable row level security;
revoke all on public.social_account_metric_snapshots from anon,authenticated;
grant all on public.social_account_metric_snapshots to service_role;