-- Rename the Publisher entitlement key without changing effective access.
insert into public.plan_entitlements(plan_id,feature_key,enabled,limit_value,updated_at)
select plan_id,'publisher.access',enabled,limit_value,now()
from public.plan_entitlements where feature_key='publisher.n18t'
on conflict(plan_id,feature_key) do update
set enabled=public.plan_entitlements.enabled and excluded.enabled,
    limit_value=coalesce(public.plan_entitlements.limit_value,excluded.limit_value),
    updated_at=now();
delete from public.plan_entitlements where feature_key='publisher.n18t';

insert into public.workspace_entitlement_overrides(workspace_id,feature_key,enabled,limit_value,reason,updated_at,updated_by)
select workspace_id,'publisher.access',enabled,limit_value,reason,now(),updated_by
from public.workspace_entitlement_overrides where feature_key='publisher.n18t'
on conflict(workspace_id,feature_key) do update
set enabled=case
      when public.workspace_entitlement_overrides.enabled is null then excluded.enabled
      when excluded.enabled is null then public.workspace_entitlement_overrides.enabled
      else public.workspace_entitlement_overrides.enabled and excluded.enabled
    end,
    limit_value=coalesce(public.workspace_entitlement_overrides.limit_value,excluded.limit_value),
    reason=coalesce(public.workspace_entitlement_overrides.reason,excluded.reason),
    updated_at=now(),
    updated_by=coalesce(public.workspace_entitlement_overrides.updated_by,excluded.updated_by);
delete from public.workspace_entitlement_overrides where feature_key='publisher.n18t';
