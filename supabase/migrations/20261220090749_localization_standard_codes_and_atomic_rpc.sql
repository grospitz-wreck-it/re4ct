alter table public.platform_localization_languages
  add column if not exists language_code text,
  add column if not exists region_code text;

update public.platform_localization_languages
set
  language_code = lower(split_part(locale, '-', 1)),
  region_code = (
    select upper((regexp_match(locale, '(?:^|-)([A-Z]{2}|[0-9]{3})(?:-|$)'))[1])
  )
where language_code is null;

alter table public.platform_localization_languages
  alter column language_code set not null,
  alter column label drop not null,
  alter column native_name drop not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'platform_localization_languages_language_code_format'
      and conrelid = 'public.platform_localization_languages'::regclass
  ) then
    alter table public.platform_localization_languages
      add constraint platform_localization_languages_language_code_format
      check (language_code ~ '^[a-z]{2}$');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'platform_localization_languages_region_code_format'
      and conrelid = 'public.platform_localization_languages'::regclass
  ) then
    alter table public.platform_localization_languages
      add constraint platform_localization_languages_region_code_format
      check (region_code is null or region_code ~ '^([A-Z]{2}|[0-9]{3})$');
  end if;
end
$$;

create or replace function public.save_platform_localization(
  p_locale text,
  p_language_code text,
  p_region_code text,
  p_catalog jsonb,
  p_locked_keys text[],
  p_user_id uuid
)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if p_locale is null
    or p_language_code is null
    or p_user_id is null
    or p_catalog is null
    or jsonb_typeof(p_catalog) <> 'object'
    or p_language_code !~ '^[a-z]{2}$'
    or lower(split_part(p_locale, '-', 1)) <> p_language_code
    or (p_region_code is not null and p_region_code !~ '^([A-Z]{2}|[0-9]{3})$')
  then
    raise exception 'Invalid localization payload';
  end if;

  insert into public.platform_localization_languages (
    locale, language_code, region_code, catalog, enabled, is_default, created_by, updated_by, updated_at
  )
  values (
    p_locale, p_language_code, p_region_code, p_catalog, true, p_locale = 'de', p_user_id, p_user_id, now()
  )
  on conflict (locale) do update set
    language_code = excluded.language_code,
    region_code = excluded.region_code,
    catalog = excluded.catalog,
    enabled = true,
    is_default = excluded.is_default,
    updated_by = excluded.updated_by,
    updated_at = now();

  insert into public.platform_localization_settings (id, locked_keys, updated_by, updated_at)
  values (true, coalesce(p_locked_keys, '{}'::text[]), p_user_id, now())
  on conflict (id) do update set
    locked_keys = excluded.locked_keys,
    updated_by = excluded.updated_by,
    updated_at = now();
end;
$$;

create or replace function public.get_platform_localization_bundle(p_locale text)
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'catalog', (
      select catalog
      from public.platform_localization_languages
      where locale = p_locale
      limit 1
    ),
    'enabled', (
      select enabled
      from public.platform_localization_languages
      where locale = p_locale
      limit 1
    ),
    'german_catalog', (
      select catalog
      from public.platform_localization_languages
      where locale = 'de'
      limit 1
    ),
    'locked_keys', coalesce((
      select to_jsonb(locked_keys)
      from public.platform_localization_settings
      where id = true
      limit 1
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.save_platform_localization(text, text, text, jsonb, text[], uuid) from public, anon, authenticated;
revoke all on function public.get_platform_localization_bundle(text) from public, anon, authenticated;
grant execute on function public.save_platform_localization(text, text, text, jsonb, text[], uuid) to service_role;
grant execute on function public.get_platform_localization_bundle(text) to service_role;
