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
