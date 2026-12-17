alter table public.publisher_sources
  add column if not exists verification_token text,
  add column if not exists verified_at timestamptz,
  add column if not exists preflight_checked_at timestamptz,
  add column if not exists preflight_result jsonb,
  add column if not exists last_crawl_error text;

create table if not exists public.publisher_crawl_pages (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.publisher_sources(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  page_url text not null,
  title text,
  content_excerpt text not null default '',
  http_status integer not null,
  fetched_at timestamptz not null default now(),
  unique(source_id,page_url)
);
create index if not exists publisher_crawl_pages_source_fetched_idx on public.publisher_crawl_pages(source_id,fetched_at desc);
alter table public.publisher_crawl_pages enable row level security;
revoke all on public.publisher_crawl_pages from anon, authenticated, service_role;
grant select,insert,update,delete on public.publisher_crawl_pages to service_role;
revoke all on public.publisher_sources from anon, authenticated;
grant select,insert,update,delete on public.publisher_sources to service_role;
