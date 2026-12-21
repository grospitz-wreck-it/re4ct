import 'server-only';

type EntitlementRow = { feature_key: string; enabled: boolean; limit_value: unknown };
type OverrideRow = { feature_key: string; enabled: boolean | null; limit_value: unknown };

export type WorkspaceEntitlements = {
  workspaceId: string;
  planId: string;
  status: string;
  features: Record<string, boolean>;
  limits: Record<string, unknown>;
};

import type { SupabaseClient } from '@supabase/supabase-js';

type SupabaseReader = SupabaseClient;

/** Resolve entitlements for an explicit workspace; workspace overrides win over plan defaults. */
export async function getWorkspaceEntitlements(
  supabase: SupabaseReader,
  workspaceId: string
): Promise<WorkspaceEntitlements> {
  const { data: subscription, error: subscriptionError } = await supabase
    .from('workspace_subscriptions').select('plan_id,status').eq('workspace_id', workspaceId).maybeSingle();
  if (subscriptionError) throw new Error('Workspace-Tarif konnte nicht geladen werden.');

  const planId = subscription?.plan_id || 'free';
  const status = subscription?.status || 'active';
  const [{ data: planRows, error: planError }, { data: overrideRows, error: overrideError }] = await Promise.all([
    supabase.from('plan_entitlements').select('feature_key,enabled,limit_value').eq('plan_id', planId),
    supabase.from('workspace_entitlement_overrides').select('feature_key,enabled,limit_value').eq('workspace_id', workspaceId),
  ]);
  if (planError || overrideError) throw new Error('Workspace-Berechtigungen konnten nicht geladen werden.');

  const features: Record<string, boolean> = {};
  const limits: Record<string, unknown> = {};
  for (const row of (planRows || []) as EntitlementRow[]) {
    features[row.feature_key] = row.enabled;
    if (row.limit_value !== null) limits[row.feature_key] = row.limit_value;
  }
  for (const row of (overrideRows || []) as OverrideRow[]) {
    if (row.enabled !== null) features[row.feature_key] = row.enabled;
    if (row.limit_value !== null) limits[row.feature_key] = row.limit_value;
  }

  if (status !== 'active' && status !== 'trialing') {
    const { data: freeRows, error: freeError } = await supabase
      .from('plan_entitlements').select('feature_key,enabled,limit_value').eq('plan_id', 'free');
    if (freeError) throw new Error('Free-Berechtigungen konnten nicht geladen werden.');
    for (const row of (freeRows || []) as EntitlementRow[]) {
      features[row.feature_key] = row.enabled;
      if (row.limit_value !== null) limits[row.feature_key] = row.limit_value;
      else delete limits[row.feature_key];
    }
    return { workspaceId, planId: 'free', status, features, limits };
  }
  return { workspaceId, planId, status, features, limits };
}

export function hasWorkspaceFeature(entitlements: WorkspaceEntitlements, featureKey: string): boolean {
  return entitlements.features[featureKey] === true;
}

export function getWorkspaceLimit(entitlements: WorkspaceEntitlements, featureKey: string): number | null {
  const value = entitlements.limits[featureKey];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
