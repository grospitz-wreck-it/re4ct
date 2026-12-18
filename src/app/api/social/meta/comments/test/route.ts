import {NextRequest, NextResponse} from 'next/server';
import {createAdminClient} from '@/lib/supabase/admin';
import {createClient} from '@/lib/supabase/server';
import {decryptSocialToken} from '@/lib/social/meta';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GRAPH_VERSION = 'v27.0';
const COMMENT_SCOPE = 'instagram_manage_comments';

type GraphErrorPayload = {
  error?: {
    code?: number;
    error_subcode?: number;
    message?: string;
  };
};

type GraphMedia = {
  id: string;
};

type GraphComment = {
  id: string;
  text?: string;
  username?: string;
  timestamp?: string;
};

type GraphList<T> = {
  data?: T[];
};

class MetaGraphError extends Error {
  constructor(
    readonly httpStatus: number,
    readonly code: number | null,
    readonly subcode: number | null,
    message: string
  ) {
    super(message);
    this.name = 'MetaGraphError';
  }
}

async function graph<T>(
  edge: string,
  accessToken: string,
  params: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${edge}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  url.searchParams.set('access_token', accessToken);

  const response = await fetch(url, {cache: 'no-store'});
  const payload: unknown = await response.json().catch(() => null);
  const apiError = payload && typeof payload === 'object' && 'error' in payload
    ? (payload as GraphErrorPayload).error
    : null;

  if (!response.ok || apiError) {
    throw new MetaGraphError(
      response.status,
      typeof apiError?.code === 'number' ? apiError.code : null,
      typeof apiError?.error_subcode === 'number' ? apiError.error_subcode : null,
      apiError?.message || 'Meta Graph API request failed.'
    );
  }

  return payload as T;
}

export async function GET(request: NextRequest) {
  const accountId = request.nextUrl.searchParams.get('accountId');
  if (!accountId || !/^[0-9a-f-]{36}$/i.test(accountId)) {
    return NextResponse.json({error: 'invalid_account_id'}, {status: 400});
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({error: 'supabase_not_configured'}, {status: 503});
  }

  const {data: {user}} = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  try {
    const admin = createAdminClient();
    const {data: account, error: accountError} = await admin
      .from('social_accounts')
      .select('id,workspace_id,name,username,provider,account_type,is_enabled,provider_account_id')
      .eq('id', accountId)
      .eq('provider', 'meta')
      .eq('account_type', 'instagram_professional')
      .maybeSingle();

    if (accountError) throw accountError;
    if (!account || !account.is_enabled) {
      return NextResponse.json({error: 'instagram_account_not_found'}, {status: 404});
    }

    const {data: membership, error: membershipError} = await admin
      .from('workspace_memberships')
      .select('role')
      .eq('workspace_id', account.workspace_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (membershipError) throw membershipError;
    if (!membership) {
      return NextResponse.json({error: 'forbidden'}, {status: 403});
    }

    const {data: tokenRecord, error: tokenError} = await admin
      .from('social_account_tokens')
      .select('access_token_ciphertext,scopes')
      .eq('social_account_id', account.id)
      .maybeSingle();

    if (tokenError) throw tokenError;
    if (!tokenRecord?.access_token_ciphertext) {
      return NextResponse.json({error: 'instagram_token_missing'}, {status: 409});
    }

    const scopes = Array.isArray(tokenRecord.scopes)
      ? tokenRecord.scopes.filter((scope): scope is string => typeof scope === 'string')
      : [];

    if (!scopes.includes(COMMENT_SCOPE)) {
      return NextResponse.json({
        error: 'instagram_comment_permission_missing',
        requiredScope: COMMENT_SCOPE
      }, {status: 403});
    }

    const accessToken = decryptSocialToken(tokenRecord.access_token_ciphertext);
    const mediaResult = await graph<GraphList<GraphMedia>>(
      `${encodeURIComponent(account.provider_account_id)}/media`,
      accessToken,
      {fields: 'id', limit: '5'}
    );
    const media = mediaResult.data || [];
    const comments: Array<GraphComment & {mediaId: string}> = [];
    let commentEdgesChecked = 0;

    for (const item of media.slice(0, 3)) {
      const commentResult = await graph<GraphList<GraphComment>>(
        `${encodeURIComponent(item.id)}/comments`,
        accessToken,
        {fields: 'id,text,username,timestamp', limit: '5'}
      );
      commentEdgesChecked += 1;

      for (const comment of commentResult.data || []) {
        comments.push({...comment, mediaId: item.id});
        if (comments.length >= 5) break;
      }

      if (comments.length >= 5) break;
    }

    return NextResponse.json({
      ok: true,
      account: account.username ? `@${account.username}` : account.name,
      permissions: {
        mediaRead: true,
        commentRead: commentEdgesChecked > 0
      },
      mediaChecked: media.length,
      commentEdgesChecked,
      commentsFetched: comments.length,
      comments: comments.map(comment => ({
        id: comment.id,
        mediaId: comment.mediaId,
        author: comment.username || null,
        text: (comment.text || '').slice(0, 500),
        timestamp: comment.timestamp || null
      })),
      message: media.length === 0
        ? 'Instagram-Zugriff funktioniert, aber das Konto hat keine abrufbaren Medien.'
        : comments.length === 0
          ? 'Der Kommentar-Endpunkt ist erreichbar. In den geprüften Beiträgen wurden keine Kommentare gefunden.'
          : 'Instagram-Medien und Kommentare konnten erfolgreich gelesen werden.'
    });
  } catch (error) {
    if (error instanceof MetaGraphError) {
      return NextResponse.json({
        error: 'meta_graph_api_error',
        providerStatus: error.httpStatus,
        providerCode: error.code,
        providerSubcode: error.subcode,
        message: error.message
      }, {status: 502});
    }

    console.error('Instagram comment access test failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({error: 'instagram_comment_test_failed'}, {status: 500});
  }
}
