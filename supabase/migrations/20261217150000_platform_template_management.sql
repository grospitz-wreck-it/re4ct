create table if not exists public.platform_templates (
 id uuid primary key default gen_random_uuid(), name text not null check(char_length(trim(name)) between 1 and 100),
 set_key text not null check(set_key in ('editorial','publisher')),
 format text not null default 'portrait' check(format in ('portrait','square','landscape','story')),
 document jsonb not null default '{"version":1,"width":1080,"height":1350,"layers":[]}'::jsonb check(jsonb_typeof(document)='object'),
 status text not null default 'draft' check(status in ('draft','published','archived')),
 created_by uuid references auth.users(id) on delete set null, updated_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists platform_templates_set_status_idx on public.platform_templates(set_key,status,updated_at desc);
create table if not exists public.platform_template_assignments (
 id uuid primary key default gen_random_uuid(), template_id uuid not null references public.platform_templates(id) on delete cascade,
 target_type text not null check(target_type in ('all','platform_role','social_account_type','workspace','social_account')),
 target_value text not null default '*', created_at timestamptz not null default now(),
 unique(template_id,target_type,target_value),
 check((target_type='all' and target_value='*') or (target_type<>'all' and target_value<>'*'))
);
create index if not exists platform_template_assignments_template_idx on public.platform_template_assignments(template_id);
alter table public.platform_templates enable row level security;
alter table public.platform_template_assignments enable row level security;
revoke all on public.platform_templates,public.platform_template_assignments from anon,authenticated;
grant all on public.platform_templates,public.platform_template_assignments to service_role;
comment on table public.platform_templates is 'Abyss-managed templates with semantic brand color and font roles.';
comment on table public.platform_template_assignments is 'Template distribution targets; specific account overrides workspace and global targets.';
