create table public.content_piece_publications (
 id uuid primary key default gen_random_uuid(),
 content_piece_id uuid not null references public.content_pieces(id) on delete cascade,
 content_piece_target_id uuid not null references public.content_piece_targets(id) on delete cascade,
 social_account_id uuid not null references public.social_accounts(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','publishing','retry_wait','published','failed','needs_review')),
 attempts integer not null default 0 check(attempts>=0),
 next_attempt_at timestamptz not null default now(),
 external_post_id text,
 last_error text,
 started_at timestamptz,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(content_piece_target_id)
);
create index content_piece_publications_due_idx on public.content_piece_publications(status,next_attempt_at) where status in ('pending','retry_wait');
create index content_piece_publications_piece_idx on public.content_piece_publications(content_piece_id);
alter table public.content_piece_publications enable row level security;
revoke all on public.content_piece_publications from anon,authenticated;
grant all on public.content_piece_publications to service_role;
create or replace function public.set_content_piece_publication_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger content_piece_publications_updated_at before update on public.content_piece_publications for each row execute function public.set_content_piece_publication_updated_at();
