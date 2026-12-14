create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null check (provider in ('meta')),
  provider_account_id text not null,
  account_type text not null check (account_type in ('facebook_page','instagram_professional')),
  name text not null,
  username text,
  profile_picture_url text,
  page_id text,
  is_enabled boolean not null default true,
  connected_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider, account_type, provider_account_id)
);

create index if not exists social_accounts_workspace_idx on public.social_accounts(workspace_id, created_at desc);

alter table public.social_accounts enable row level security;

create policy "Workspace members can view social accounts"
on public.social_accounts for select to authenticated
using (exists (
  select 1 from public.workspace_memberships wm
  where wm.workspace_id = social_accounts.workspace_id and wm.user_id = (select auth.uid())
));

create policy "Workspace editors can manage social accounts"
on public.social_accounts for all to authenticated
using (exists (
  select 1 from public.workspace_memberships wm
  where wm.workspace_id = social_accounts.workspace_id and wm.user_id = (select auth.uid())
    and wm.role in ('owner','admin','editor')
))
with check (exists (
  select 1 from public.workspace_memberships wm
  where wm.workspace_id = social_accounts.workspace_id and wm.user_id = (select auth.uid())
    and wm.role in ('owner','admin','editor')
));

create table if not exists public.social_account_tokens (
  social_account_id uuid primary key references public.social_accounts(id) on delete cascade,
  access_token_ciphertext text not null,
  token_expires_at timestamptz,
  scopes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.social_account_tokens enable row level security;
revoke all on public.social_account_tokens from anon, authenticated;
grant all on public.social_account_tokens to service_role;

create or replace function public.set_social_account_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists social_accounts_updated_at on public.social_accounts;
create trigger social_accounts_updated_at before update on public.social_accounts
for each row execute function public.set_social_account_updated_at();

drop trigger if exists social_account_tokens_updated_at on public.social_account_tokens;
create trigger social_account_tokens_updated_at before update on public.social_account_tokens
for each row execute function public.set_social_account_updated_at();
