create table public.social_oauth_states (
  state_hash text primary key check (state_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  constraint social_oauth_states_expiry_after_creation check (expires_at > created_at)
);

create index social_oauth_states_expiry_idx
  on public.social_oauth_states (expires_at);

alter table public.social_oauth_states enable row level security;

revoke all on public.social_oauth_states from public, anon, authenticated;
grant all on public.social_oauth_states to service_role;
