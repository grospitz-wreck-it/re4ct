import 'server-only';

export function getMetaRedirectUri() {
  const value = process.env.META_REDIRECT_URI?.trim();
  if (!value) throw new Error('META_REDIRECT_URI muss explizit konfiguriert sein.');

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('META_REDIRECT_URI ist keine gültige URL.');
  }

  const isLocalDevelopment = process.env.NODE_ENV !== 'production'
    && ['localhost', '127.0.0.1'].includes(url.hostname);

  if ((!isLocalDevelopment && url.protocol !== 'https:')
      || url.username || url.password
      || url.pathname !== '/api/social/meta/callback'
      || url.search || url.hash) {
    throw new Error('META_REDIRECT_URI muss eine feste HTTPS-Callback-URL ohne Zusatzparameter sein.');
  }

  return url.toString();
}
