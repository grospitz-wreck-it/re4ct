create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  slug text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_memberships (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);
create index workspace_memberships_user_idx on public.workspace_memberships(user_id);
create index workspace_memberships_workspace_idx on public.workspace_memberships(workspace_id);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  website text,
  industry text,
  description text,
  logo_path text,
  primary_color text not null default '#FF2E93',
  secondary_color text not null default '#FFE500',
  default_locale text not null default 'de-DE',
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, name)
);
create index brands_workspace_idx on public.brands(workspace_id);

create table public.brand_voice_profiles (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null unique references public.brands(id) on delete cascade,
  locale text not null default 'de-DE',
  tone text,
  audience text,
  personality text[] not null default '{}',
  preferred_terms text[] not null default '{}',
  avoided_terms text[] not null default '{}',
  sample_copy text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger workspaces_set_updated_at before update on public.workspaces for each row execute function public.set_updated_at();
create trigger brands_set_updated_at before update on public.brands for each row execute function public.set_updated_at();
create trigger brand_voice_profiles_set_updated_at before update on public.brand_voice_profiles for each row execute function public.set_updated_at();

alter table public.workspaces enable row level security;
alter table public.workspace_memberships enable row level security;
alter table public.brands enable row level security;
alter table public.brand_voice_profiles enable row level security;

create policy "workspace members can read their workspaces" on public.workspaces for select to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = workspaces.id and m.user_id = (select auth.uid()))
);
create policy "workspace admins can update workspace" on public.workspaces for update to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = workspaces.id and m.user_id = (select auth.uid()) and m.role in ('owner','admin'))
) with check (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = workspaces.id and m.user_id = (select auth.uid()) and m.role in ('owner','admin'))
);
create policy "members can read workspace memberships" on public.workspace_memberships for select to authenticated using (
  user_id = (select auth.uid()) or exists (select 1 from public.workspace_memberships actor where actor.workspace_id = workspace_memberships.workspace_id and actor.user_id = (select auth.uid()) and actor.role in ('owner','admin'))
);
create policy "admins can add non-owner members" on public.workspace_memberships for insert to authenticated with check (
  role <> 'owner' and exists (select 1 from public.workspace_memberships actor where actor.workspace_id = workspace_memberships.workspace_id and actor.user_id = (select auth.uid()) and actor.role in ('owner','admin'))
);
create policy "admins can update non-owner members" on public.workspace_memberships for update to authenticated using (
  role <> 'owner' and exists (select 1 from public.workspace_memberships actor where actor.workspace_id = workspace_memberships.workspace_id and actor.user_id = (select auth.uid()) and actor.role in ('owner','admin'))
) with check (role <> 'owner');
create policy "admins can remove non-owner members" on public.workspace_memberships for delete to authenticated using (
  role <> 'owner' and exists (select 1 from public.workspace_memberships actor where actor.workspace_id = workspace_memberships.workspace_id and actor.user_id = (select auth.uid()) and actor.role in ('owner','admin'))
);
create policy "workspace members can read brands" on public.brands for select to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = brands.workspace_id and m.user_id = (select auth.uid()))
);
create policy "editors can create brands" on public.brands for insert to authenticated with check (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = brands.workspace_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
);
create policy "editors can update brands" on public.brands for update to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = brands.workspace_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
) with check (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = brands.workspace_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
);
create policy "editors can delete brands" on public.brands for delete to authenticated using (
  exists (select 1 from public.workspace_memberships m where m.workspace_id = brands.workspace_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
);
create policy "workspace members can read brand voice" on public.brand_voice_profiles for select to authenticated using (
  exists (select 1 from public.brands b join public.workspace_memberships m on m.workspace_id = b.workspace_id where b.id = brand_voice_profiles.brand_id and m.user_id = (select auth.uid()))
);
create policy "editors can manage brand voice" on public.brand_voice_profiles for all to authenticated using (
  exists (select 1 from public.brands b join public.workspace_memberships m on m.workspace_id = b.workspace_id where b.id = brand_voice_profiles.brand_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
) with check (
  exists (select 1 from public.brands b join public.workspace_memberships m on m.workspace_id = b.workspace_id where b.id = brand_voice_profiles.brand_id and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor'))
);

create or replace function public.create_workspace_with_owner(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_slug text;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 80 then raise exception 'Workspace name must be between 2 and 80 characters'; end if;
  v_slug := trim(both '-' from regexp_replace(lower(trim(p_name)), '[^a-z0-9]+', '-', 'g'));
  if v_slug = '' then v_slug := 'workspace'; end if;
  v_slug := left(v_slug, 48) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  insert into public.workspaces(name, slug, created_by) values (trim(p_name), v_slug, v_user_id) returning id into v_workspace_id;
  insert into public.workspace_memberships(workspace_id, user_id, role) values (v_workspace_id, v_user_id, 'owner');
  return v_workspace_id;
end;
$$;
revoke all on function public.create_workspace_with_owner(text) from public;
grant execute on function public.create_workspace_with_owner(text) to authenticated;
