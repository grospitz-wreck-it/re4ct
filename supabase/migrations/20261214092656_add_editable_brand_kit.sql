alter table public.brands
  add column if not exists logo_url text,
  add column if not exists accent_color text not null default '#E9167B',
  add column if not exists background_color text not null default '#F7F5F0',
  add column if not exists heading_font text not null default 'Geist',
  add column if not exists body_font text not null default 'Geist';

alter table public.brands
  add constraint brands_primary_color_hex check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint brands_secondary_color_hex check (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint brands_accent_color_hex check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint brands_background_color_hex check (background_color ~ '^#[0-9A-Fa-f]{6}$');

create or replace function public.save_brand_kit(
  p_brand_id uuid, p_name text, p_website text, p_industry text, p_description text,
  p_logo_url text, p_primary_color text, p_secondary_color text, p_accent_color text,
  p_background_color text, p_heading_font text, p_body_font text, p_locale text,
  p_tone text, p_audience text, p_personality text[], p_preferred_terms text[],
  p_avoided_terms text[], p_sample_copy text
)
returns void language plpgsql security definer set search_path = '' as $$
declare v_workspace_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_name is null or char_length(trim(p_name)) not between 1 and 100 then raise exception 'Invalid brand name'; end if;
  if p_primary_color !~ '^#[0-9A-Fa-f]{6}$' or p_secondary_color !~ '^#[0-9A-Fa-f]{6}$'
    or p_accent_color !~ '^#[0-9A-Fa-f]{6}$' or p_background_color !~ '^#[0-9A-Fa-f]{6}$'
    then raise exception 'Invalid brand color'; end if;
  select b.workspace_id into v_workspace_id from public.brands b where b.id = p_brand_id;
  if v_workspace_id is null or not public.has_workspace_role(v_workspace_id, array['owner','admin','editor'])
    then raise exception 'Not authorized to edit this brand'; end if;
  update public.brands set
    name = trim(p_name), website = nullif(trim(coalesce(p_website, '')), ''),
    industry = nullif(trim(coalesce(p_industry, '')), ''),
    description = nullif(trim(coalesce(p_description, '')), ''),
    logo_url = nullif(trim(coalesce(p_logo_url, '')), ''),
    primary_color = upper(p_primary_color), secondary_color = upper(p_secondary_color),
    accent_color = upper(p_accent_color), background_color = upper(p_background_color),
    heading_font = p_heading_font, body_font = p_body_font
  where id = p_brand_id;
  insert into public.brand_voice_profiles (
    brand_id, locale, tone, audience, personality, preferred_terms, avoided_terms, sample_copy
  ) values (
    p_brand_id, p_locale, nullif(trim(coalesce(p_tone, '')), ''),
    nullif(trim(coalesce(p_audience, '')), ''), coalesce(p_personality, '{}'),
    coalesce(p_preferred_terms, '{}'), coalesce(p_avoided_terms, '{}'),
    nullif(trim(coalesce(p_sample_copy, '')), '')
  ) on conflict (brand_id) do update set
    locale = excluded.locale, tone = excluded.tone, audience = excluded.audience,
    personality = excluded.personality, preferred_terms = excluded.preferred_terms,
    avoided_terms = excluded.avoided_terms, sample_copy = excluded.sample_copy;
end;
$$;

revoke all on function public.save_brand_kit(uuid,text,text,text,text,text,text,text,text,text,text,text,text,text,text,text[],text[],text[],text) from public;
grant execute on function public.save_brand_kit(uuid,text,text,text,text,text,text,text,text,text,text,text,text,text,text,text[],text[],text[],text) to authenticated;
