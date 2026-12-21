create table if not exists public.workspace_publisher_admins (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  granted_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);
alter table public.workspace_publisher_admins enable row level security;
revoke all on public.workspace_publisher_admins from anon, authenticated;
grant all on public.workspace_publisher_admins to service_role;

-- Legacy sources were created before workspace scoping. Backfill only where
-- the source owner has exactly one workspace; never guess for ambiguous users.
with unique_membership as (
  select user_id,min(workspace_id::text)::uuid as workspace_id
  from public.workspace_memberships
  group by user_id
  having count(*)=1
)
update public.publisher_sources s
set workspace_id=u.workspace_id,updated_at=now()
from unique_membership u
where s.workspace_id is null and s.user_id=u.user_id;

-- Keep historical consent records intact. Their source_id remains the legal
-- association; new source records always carry workspace_id.
