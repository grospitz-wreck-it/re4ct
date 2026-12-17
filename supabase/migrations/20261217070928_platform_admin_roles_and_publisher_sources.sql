create table if not exists public.platform_user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('platform_admin','partner','publisher','creator')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
create index if not exists platform_user_roles_user_id_idx on public.platform_user_roles(user_id);
alter table public.platform_user_roles enable row level security;
revoke all on public.platform_user_roles from anon, authenticated;
grant all on public.platform_user_roles to service_role;

create table if not exists public.publisher_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete set null,
  source_mode text not null check (source_mode in ('api','crawl')),
  website_url text not null,
  normalized_domain text not null,
  api_base_url text,
  status text not null default 'pending' check (status in ('pending','active','paused','revoked')),
  crawl_authorized_at timestamptz,
  crawl_authorized_by uuid references auth.users(id) on delete set null,
  crawl_scope text[] not null default array['/']::text[],
  robots_checked_at timestamptz,
  last_crawled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source_mode <> 'crawl' or (crawl_authorized_at is not null and crawl_authorized_by is not null)),
  check (source_mode <> 'api' or api_base_url is not null)
);
create index if not exists publisher_sources_user_id_idx on public.publisher_sources(user_id);
create index if not exists publisher_sources_domain_idx on public.publisher_sources(normalized_domain);
insert into public.platform_user_roles(user_id, role, assigned_by)
select u.id, 'platform_admin', u.id
from auth.users u
where lower(u.email) = 'info@pxxl.com'
on conflict (user_id, role) do nothing;
