import 'server-only';
import {createCipheriv, createDecipheriv, createHash, randomBytes} from 'node:crypto';

function encryptionKey() {
  const value = process.env.SOCIAL_TOKEN_ENCRYPTION_KEY;
  if (!value) throw new Error('SOCIAL_TOKEN_ENCRYPTION_KEY fehlt.');
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) throw new Error('SOCIAL_TOKEN_ENCRYPTION_KEY muss Base64-kodiert genau 32 Bytes enthalten.');
  return key;
}

export function encryptSocialToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return [iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), encrypted.toString('base64url')].join('.');
}

export function decryptSocialToken(value: string) {
  const [iv, tag, encrypted] = value.split('.');
  if (!iv || !tag || !encrypted) throw new Error('Ungültiger Token-Datensatz.');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64url')), decipher.final()]).toString('utf8');
}

export function createOAuthState() { return randomBytes(32).toString('hex'); }

export function hashOAuthState(state: string) {
  return createHash('sha256').update(state, 'utf8').digest('hex');
}
