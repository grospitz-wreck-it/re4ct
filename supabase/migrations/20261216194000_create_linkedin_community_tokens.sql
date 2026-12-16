create table if not exists public.social_account_community_tokens (
 social_account_id uuid primary key references public.social_accounts(id) on delete cascade,
 access_token_ciphertext text not null,
 token_expires_at timestamptz,
 scopes text[] not null default '{}',
 connected_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists social_account_community_tokens_expiry_idx
 on public.social_account_community_tokens(token_expires_at);
alter table public.social_account_community_tokens enable row level security;
revoke all on public.social_account_community_tokens from anon, authenticated;
grant all on public.social_account_community_tokens to service_role;
