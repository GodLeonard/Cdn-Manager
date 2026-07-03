import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

/**
 * All runtime configuration is resolved lazily so tests can point
 * CDN_DATA_DIR at a temp directory before the first access.
 */
export function dataDir(): string {
  return process.env.CDN_DATA_DIR ?? path.join(process.cwd(), 'data');
}

export function dbPath(): string {
  return process.env.CDN_DB_PATH ?? path.join(dataDir(), 'cdn.db');
}

export function blobDir(): string {
  return path.join(dataDir(), 'blobs');
}

export function transformCacheDir(): string {
  return path.join(dataDir(), 'cache');
}

export function maxUploadBytes(): number {
  return Number(process.env.CDN_MAX_UPLOAD_BYTES ?? 50 * 1024 * 1024);
}

export function publicBaseUrl(): string {
  return process.env.CDN_PUBLIC_BASE_URL ?? '';
}

/**
 * HMAC secret for signed URLs. Uses CDN_SIGNING_SECRET when provided;
 * otherwise generates a random secret once and persists it in the data
 * directory so signed URLs survive restarts without insecure defaults.
 */
export function signingSecret(): Buffer {
  const fromEnv = process.env.CDN_SIGNING_SECRET;
  if (fromEnv && fromEnv.length > 0) return Buffer.from(fromEnv, 'utf8');

  const secretFile = path.join(dataDir(), 'signing-secret.key');
  try {
    return fs.readFileSync(secretFile);
  } catch {
    const secret = crypto.randomBytes(32);
    fs.mkdirSync(dataDir(), { recursive: true });
    fs.writeFileSync(secretFile, secret, { mode: 0o600 });
    return secret;
  }
}
