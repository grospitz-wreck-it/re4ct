create or replace function public.transfer_workspace_ownership(p_workspace_id uuid,p_new_owner_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := auth.uid();
begin
 if v_actor is null then raise exception 'Authentication required'; end if;
 if p_new_owner_id is null or p_new_owner_id=v_actor then raise exception 'Choose another existing member'; end if;
 perform 1 from public.workspace_memberships where workspace_id=p_workspace_id and user_id=v_actor and role='owner' for update;
 if not found then raise exception 'Only the current owner can transfer ownership'; end if;
 perform 1 from public.workspace_memberships where workspace_id=p_workspace_id and user_id=p_new_owner_id for update;
 if not found then raise exception 'New owner must already be a workspace member'; end if;
 update public.workspace_memberships set role='admin' where workspace_id=p_workspace_id and user_id=v_actor and role='owner';
 update public.workspace_memberships set role='owner' where workspace_id=p_workspace_id and user_id=p_new_owner_id;
end; $$;
revoke all on function public.transfer_workspace_ownership(uuid,uuid) from public,anon;
grant execute on function public.transfer_workspace_ownership(uuid,uuid) to authenticated;
