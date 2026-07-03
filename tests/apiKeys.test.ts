import { describe, expect, it } from 'vitest';
import { createApiKey, hasScope, listApiKeys, revokeApiKey, verifyApiKey } from '@/lib/apiKeys';
import { withTempDataDir } from './helpers';

withTempDataDir();

describe('API keys', () => {
  it('creates a key whose secret verifies', () => {
    const { key, secret } = createApiKey('ci-uploader', ['write']);
    expect(secret.startsWith('cdn_')).toBe(true);
    expect(key.prefix).toBe(secret.slice(0, 10));

    const verified = verifyApiKey(secret)!;
    expect(verified.id).toBe(key.id);
    expect(verified.scopes).toEqual(['write']);
  });

  it('rejects unknown and revoked secrets', () => {
    expect(verifyApiKey('cdn_bogus')).toBeNull();
    const { key, secret } = createApiKey('temp', ['read']);
    expect(revokeApiKey(key.id)).toBe(true);
    expect(verifyApiKey(secret)).toBeNull();
    // Revoking twice is a no-op.
    expect(revokeApiKey(key.id)).toBe(false);
  });

  it('enforces scopes with admin superseding', () => {
    const { key: reader } = createApiKey('r', ['read']);
    const { key: admin } = createApiKey('a', ['admin']);
    expect(hasScope(reader, 'read')).toBe(true);
    expect(hasScope(reader, 'write')).toBe(false);
    expect(hasScope(admin, 'write')).toBe(true);
    expect(hasScope(admin, 'admin')).toBe(true);
  });

  it('tracks last_used_at on verification', () => {
    const { key, secret } = createApiKey('tracked', ['read']);
    expect(key.lastUsedAt).toBeNull();
    verifyApiKey(secret);
    const after = listApiKeys().find((k) => k.id === key.id)!;
    expect(after.lastUsedAt).not.toBeNull();
  });
});
