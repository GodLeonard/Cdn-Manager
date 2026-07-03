import crypto from 'node:crypto';
import { getDb } from './db';
import { newId } from './ids';

/**
 * API keys are shown to the caller exactly once at creation. Only a
 * SHA-256 hash is stored, plus a short prefix so keys are identifiable
 * in the dashboard without being recoverable.
 */

export type Scope = 'read' | 'write' | 'admin';

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: Scope[];
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

interface ApiKeyRow {
  id: string;
  name: string;
  key_hash: string;
  prefix: string;
  scopes: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

function toApiKey(row: ApiKeyRow): ApiKey {
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    scopes: row.scopes.split(',').filter(Boolean) as Scope[],
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
    revokedAt: row.revoked_at,
  };
}

function hashKey(secret: string): string {
  return crypto.createHash('sha256').update(secret).digest('hex');
}

export function createApiKey(name: string, scopes: Scope[]): { key: ApiKey; secret: string } {
  const id = newId();
  const secret = `cdn_${crypto.randomBytes(24).toString('base64url')}`;
  const prefix = secret.slice(0, 10);
  getDb()
    .prepare('INSERT INTO api_keys (id, name, key_hash, prefix, scopes) VALUES (?, ?, ?, ?, ?)')
    .run(id, name, hashKey(secret), prefix, scopes.join(','));
  return { key: getApiKey(id)!, secret };
}

export function getApiKey(id: string): ApiKey | null {
  const row = getDb().prepare('SELECT * FROM api_keys WHERE id = ?').get(id) as
    | ApiKeyRow
    | undefined;
  return row ? toApiKey(row) : null;
}

export function listApiKeys(): ApiKey[] {
  const rows = getDb()
    .prepare('SELECT * FROM api_keys ORDER BY created_at DESC')
    .all() as ApiKeyRow[];
  return rows.map(toApiKey);
}

export function revokeApiKey(id: string): boolean {
  const result = getDb()
    .prepare(
      `UPDATE api_keys SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE id = ? AND revoked_at IS NULL`,
    )
    .run(id);
  return result.changes > 0;
}

/** Verifies a bearer secret and returns the key when valid and not revoked. */
export function verifyApiKey(secret: string): ApiKey | null {
  const row = getDb()
    .prepare('SELECT * FROM api_keys WHERE key_hash = ? AND revoked_at IS NULL')
    .get(hashKey(secret)) as ApiKeyRow | undefined;
  if (!row) return null;
  getDb()
    .prepare(`UPDATE api_keys SET last_used_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`)
    .run(row.id);
  return toApiKey(row);
}

export function hasScope(key: ApiKey, scope: Scope): boolean {
  return key.scopes.includes('admin') || key.scopes.includes(scope);
}
