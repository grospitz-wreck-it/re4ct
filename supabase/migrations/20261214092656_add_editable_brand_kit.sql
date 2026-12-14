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
  if p_primary_colo¶»§q«^