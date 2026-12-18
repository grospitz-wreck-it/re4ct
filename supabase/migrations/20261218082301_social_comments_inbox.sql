create table if not exists public.social_comments (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 social_account_id uuid not null references public.social_accounts(id) on delete cascade,
 external_comment_id text not null,
 external_post_id text not null,
 external_parent_comment_id text,
 author_platform_id text,
 author_name text not null default 'Unbekannt',
 message text not null,
 created_at_platform timestamptz not null,
 permalink text,
 post_text text,
 post_permalink text,
 is_from_account boolean not null default false,
 inbox_status text not null default 'unread' check(inbox_status in ('unread','open','done')),
 last_synced_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(social_account_id,external_comment_id)
);
create index if not exists social_comments_workspace_created_idx on public.social_comments(workspace_id,created_at_platform desc);
create index if not exists social_comments_workspace_status_created_idx on public.social_comments(workspace_id,inbox_status,created_at_platform desc);
create index if not exists social_comments_account_created_idx on public.social_comments(social_account_id,created_at_platform desc);
create index if not exists social_comments_parent_idx on public.social_comments(social_account_id,external_parent_comment_id) where external_parent_comment_id is not null;
create table if not exists public.social_comment_sync_state (
 social_account_id uuid primary key references public.social_accounts(id) on delete cascade,
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 last_synced_at timestamptz,
 sync_status text not null default 'ok' check(sync_status in ('ok','missing_scope','error')),
 sync_error text,
 updated_at timestamptz not null default now()
);
create index if not exists social_comment_sync_state_workspace_idx on public.social_comment_sync_state(workspace_id);
alter table public.social_comments enable row level security;
alter table public.social_comment_sync_state enable row level security;
revoke all on public.social_comments from anon,authenticated;
revoke all on public.social_comment_sync_state from anon,authenticated;
grant all on public.social_comments to service_role;
grant all on public.social_comment_sync_state to service_role;
