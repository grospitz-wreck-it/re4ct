create table if not exists public.workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  role text not null check (role in ('admin','editor')),
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists workspace_invitations_pending_email_idx
  on public.workspace_invitations(workspace_id, lower(email))
  where accepted_at is null and revoked_at is null;
create index if not exists workspace_invitations_workspace_idx
  on public.workspace_invitations(workspace_id, created_at desc);
alter table public.workspace_invitations enable row level security;
drop policy if exists "workspace admins can read invitations" on public.workspace_invitations;
create policy "workspace admins can read invitations"
  on public.workspace_invitations for select to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin']::text[]));
revoke all on public.workspace_invitations from anon, authenticated;
grant select on public.workspace_invitations to authenticated;
grant all on public.workspace_invitations to service_role;

-- Membership changes are performed only by trusted server actions or this
-- one-time acceptance RPC; authenticated clients cannot forge memberships.
revoke insert, update, delete on public.workspace_memberships from anon, authenticated;

create or replace function public.accept_workspace_invitation(p_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_invitation public.workspace_invitations%rowtype;
begin
  if v_user_id is null or v_email = '' or p_token_hash is null then
    raise exception 'Valid signed-in user and invitation token required';
  end if;

  select * into v_invitation
  from public.workspace_invitations
  where token_hash = p_token_hash
    and lower(email) = v_email
    and accepted_at is null
    and revoked_at is null
    and expires_at > now()
  for update;

  if not found then
    raise exception 'Invitation is invalid, expired, or already used';
  end if;

  insert into public.workspace_memberships(workspace_id, user_id, role)
  values (v_invitation.workspace_id, v_user_id, v_invitation.role)
  on conflict (workspace_id, user_id) do nothing;

  update public.workspace_invitations
  set accepted_at = now()
  where id = v_invitation.id;

  return v_invitation.workspace_id;
end;
$$;
revoke all on function public.accept_workspace_invitation(text) from public, anon;
grant execute on function public.accept_workspace_invitation(text) to authenticated;
