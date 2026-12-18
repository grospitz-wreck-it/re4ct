alter table public.social_comments add column if not exists is_hidden boolean not null default false;
create index if not exists social_comments_visible_workspace_created_idx on public.social_comments(workspace_id,created_at_platform desc) where is_hidden=false;
