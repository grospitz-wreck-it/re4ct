create table if not exists public.publisher_source_consent_events (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.publisher_sources(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  event_type text not null check (event_type in ('granted','revoked')),
  terms_version text not null,
  terms_text text not null,
  website_url text not null,
  normalized_domain text not null,
  crawl_scope text[] not null default array['/']::text[],
  signed_document_path text,
  created_at timestamptz not null default now()
);
create index if not exists publisher_source_consent_events_source_created_idx on public.publisher_source_consent_events(source_id, created_at desc);
create index if not exists publisher_source_consent_events_user_created_idx on public.publisher_source_consent_events(user_id, created_at desc);
alter table public.publisher_source_consent_events enable row level security;
revoke all on public.publisher_source_consent_events from anon, authenticated, service_role;
grant select, insert on public.publisher_source_consent_events to service_role;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('publisher-consents', 'publisher-consents', false, 10485760, array['application/pdf'])
on conflict (id) do update set public=false, file_size_limit=10485760, allowed_mime_types=array['application/pdf'];
