create table if not exists public.platform_localization_languages (
  locale text primary key,
  label text not null,
  native_name text not null,
  catalog jsonb not null default '{}'::jsonb,
  enabled boolean not null default true,
  is_default boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint platform_localization_languages_locale_format check (locale ~ '^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$'),
  constraint platform_localization_languages_catalog_object check (jsonb_typeof(catalog) = 'object')
);
create unique index if not exists platform_localization_languages_one_default
  on public.platform_localization_languages (is_default)
  where is_default = true;
create table if not exists public.platform_localization_settings (
  id boolean primary key default true check (id = true),
  locked_keys text[] not null default '{}',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.platform_localization_languages enable row level security;
alter table public.platform_localization_settings enable row level security;
revoke all on public.platform_localization_languages from anon, authenticated;
revoke all on public.platform_localization_settings from anon, authenticated;
grant all on public.platform_localization_languages to service_role;
grant all on public.platform_localization_settings to service_role;
