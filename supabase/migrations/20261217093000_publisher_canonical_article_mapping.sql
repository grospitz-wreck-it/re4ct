create table if not exists public.publisher_field_mappings (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null unique references public.publisher_sources(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  source_format text not null default 'auto' check (source_format in ('auto','schema_org','rss','atom','newsml_g2','nitf','custom_json','html')),
  mapping_version integer not null default 1 check (mapping_version > 0),
  field_map jsonb not null default '{}'::jsonb check (jsonb_typeof(field_map) = 'object'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists publisher_field_mappings_user_idx on public.publisher_field_mappings(user_id);
alter table public.publisher_field_mappings enable row level security;
revoke all on public.publisher_field_mappings from anon, authenticated;
grant all on public.publisher_field_mappings to service_role;

create table if not exists public.publisher_articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.publisher_sources(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  canonical_url text not null,
  source_format text not null default 'unknown',
  mapping_version integer not null default 1,
  canonical_article jsonb not null check (jsonb_typeof(canonical_article) = 'object'),
  raw_payload jsonb not null default '{}'::jsonb check (jsonb_typeof(raw_payload) = 'object'),
  imported_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_id, canonical_url)
);
create index if not exists publisher_articles_user_imported_idx on public.publisher_articles(user_id, imported_at desc);
create index if not exists publisher_articles_workspace_idx on public.publisher_articles(workspace_id, imported_at desc);
alter table public.publisher_articles enable row level security;
revoke all on public.publisher_articles from anon, authenticated;
grant all on public.publisher_articles to service_role;

comment on table public.publisher_field_mappings is 'Partner-specific field mappings into the re4ct Canonical Article Model. Managed server-side only.';
comment on column public.publisher_field_mappings.field_map is 'JSON object mapping canonical field names to source paths or path arrays.';
comment on table public.publisher_articles is 'Imported publisher content with normalized canonical representation and retained source payload.';
comment on column public.publisher_articles.canonical_article is 'Normalized re4ct Canonical Article Model; rights and attribution fields are preserved separately per image.';
