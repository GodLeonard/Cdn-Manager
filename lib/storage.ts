import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { blobDir, transformCacheDir } from './config';

/**
 * Content-addressed blob store. Blobs are written once under their
 * SHA-256 hash (`blobs/ab/cdef...`), which gives free deduplication and
 * makes the hash usable as a strong ETag for delivery.
 */

export function hashBuffer(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function blobPathFor(hash: string): string {
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error(`invalid blob hash: ${hash}`);
  return path.join(blobDir(), hash.slice(0, 2), hash.slice(2));
}

/** Stores a buffer, returning its content hash. Idempotent. */
export function putBlob(buf: Buffer): string {
  const hash = hashBuffer(buf);
  const dest = blobPathFor(hash);
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    // Write to a temp file first so a crash never leaves a truncated
    // blob at the content-addressed path.
    const tmp = `${dest}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, dest);
  }
  return hash;
}

export function getBlobPath(hash: string): string | null {
  const p = blobPathFor(hash);
  return fs.existsSync(p) ? p : null;
}

export function readBlob(hash: string): Buffer | null {
  const p = getBlobPath(hash);
  return p ? fs.readFileSync(p) : null;
}

export function deleteBlob(hash: string): void {
  const p = blobPathFor(hash);
  fs.rmSync(p, { force: true });
}

export function blobSize(hash: string): number | null {
  const p = getBlobPath(hash);
  return p ? fs.statSync(p).size : null;
}

/**
 * Transform cache: derived variants (resized/re-encoded images) are stored
 * under `cache/<hash>/<variantKey>` so purging an asset can drop the whole
 * directory in one call.
 */
export function transformCachePath(hash: string, variantKey: string): string {
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error(`invalid blob hash: ${hash}`);
  if (!/^[a-z0-9._-]+$/i.test(variantKey)) throw new Error(`invalid variant key: ${variantKey}`);
  return path.join(transformCacheDir(), hash, variantKey);
}

export function readTransformCache(hash: string, variantKey: string): Buffer | null {
  const p = transformCachePath(hash, variantKey);
  try {
    return fs.readFileSync(p);
  } catch {
    return null;
  }
}

export function writeTransformCache(hash: string, variantKey: string, buf: Buffer): void {
  const p = transformCachePath(hash, variantKey);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, p);
}

/** Drops every cached variant for a blob. Used by the purge API. */
export function purgeTransformCache(hash: string): number {
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error(`invalid blob hash: ${hash}`);
  const dir = path.join(transformCacheDir(), hash);
  let count = 0;
  try {
    count = fs.readdirSync(dir).length;
  } catch {
    return 0;
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return count;
}
