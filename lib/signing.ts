import crypto from 'node:crypto';
import { signingSecret } from './config';

/**
 * Expiring signed URLs for private assets.
 *
 * Token format: `<expiresAtSeconds>.<hmacSha256Hex>` where the MAC covers
 * `<path>\n<expiresAt>` — binding the signature to both the exact asset
 * path (including transform params, sorted) and the expiry time.
 */

function mac(payload: string): string {
  return crypto.createHmac('sha256', signingSecret()).update(payload).digest('hex');
}

export function signPath(path: string, expiresAt: number): string {
  return `${expiresAt}.${mac(`${path}\n${expiresAt}`)}`;
}

export type VerifyResult = 'ok' | 'expired' | 'invalid';

export function verifySignedPath(
  path: string,
  token: string,
  now: number = Math.floor(Date.now() / 1000),
): VerifyResult {
  const dot = token.indexOf('.');
  if (dot === -1) return 'invalid';
  const expiresAt = Number(token.slice(0, dot));
  const given = token.slice(dot + 1);
  if (!Number.isInteger(expiresAt) || !/^[0-9a-f]{64}$/.test(given)) return 'invalid';

  const expected = mac(`${path}\n${expiresAt}`);
  const ok = crypto.timingSafeEqual(Buffer.from(given, 'hex'), Buffer.from(expected, 'hex'));
  if (!ok) return 'invalid';
  return expiresAt >= now ? 'ok' : 'expired';
}

/**
 * Builds a signed delivery URL. `path` must be the pathname the client
 * will request (e.g. `/cdn/<id>/<filename>`); transform params are folded
 * into the signature in sorted order so the token can't be reused with
 * different transforms.
 */
export function buildSignedUrl(
  path: string,
  params: Record<string, string>,
  ttlSeconds: number,
  now: number = Math.floor(Date.now() / 1000),
): string {
  const expiresAt = now + ttlSeconds;
  const canonical = canonicalPath(path, params);
  const token = signPath(canonical, expiresAt);
  const qs = new URLSearchParams({ ...params, sig: token });
  return `${path}?${qs.toString()}`;
}

/** Canonical string covered by the MAC: pathname + sorted transform params. */
export function canonicalPath(path: string, params: Record<string, string>): string {
  const entries = Object.entries(params)
    .filter(([k]) => k !== 'sig')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const qs = new URLSearchParams(entries).toString();
  return qs ? `${path}?${qs}` : path;
}
