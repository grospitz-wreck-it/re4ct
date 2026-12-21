create or replace function public.transfer_workspace_ownership(p_workspace_id uuid,p_actor_id uuid,p_new_owner_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if p_actor_id is null or p_new_owner_id is null or p_new_owner_id=p_actor_id then raise exception 'Choose another existing workspace member'; end if;
 perform 1 from public.workspace_memberships where workspace_id=p_workspace_id and user_id=p_actor_id and role='owner' for update;
 if not found then raise exception 'Only the current workspace owner can transfer ownership'; end if;
 perform 1 from public.workspace_memberships where workspace_id=p_workspace_id and user_id=p_new_owner_id for update;
 if not found then raise exception 'The new owner must already be a workspace member'; end if;
 -- Disconnect the departing owner's personal OAuth accounts in the same transaction as the role transfer.
 delete from public.social_accounts where workspace_id=p_workspace_id and connected_by=p_actor_id;
 update public.workspace_memberships set role='admin' where workspace_id=p_workspace_id and user_id=p_actor_id and role='owner';
 update public.workspace_memberships set role='owner' where workspace_id=p_workspace_id and user_id=p_new_owner_id;
end; $$;
revoke all on function public.transfer_workspace_ownership(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.transfer_workspace_ownership(uuid,uuid,uuid) to service_role;
