import 'server-only';

import {createHash} from 'node:crypto';
import {createAdminClient} from '@/lib/supabase/admin';

type RateLimitOptions = {
  userId: string;
  scope: string;
  limit: number;
  windowSeconds: number;
};

export async function consumeApiRateLimit({userId, scope, limit, windowSeconds}: RateLimitOptions) {
  const keyHash = createHash('sha256').update(`re4ct:${scope}:${userId}`).digest('hex');
  const admin = createAdminClient();
  const {data, error} = await admin.rpc('consume_api_rate_limit', {
    p_key_hash: keyHash,
    p_window_seconds: windowSeconds,
    p_limit: limit
  });

  if (error || typeof data !== 'boolean') {
    console.error('API rate limit store unavailable:', error?.message ?? 'invalid response');
    throw new Error('RATE_LIMIT_STORE_UNAVAILABLE');
  }

  return data;
}
