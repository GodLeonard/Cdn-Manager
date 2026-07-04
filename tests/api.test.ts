import { NextRequest } from 'next/server';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { GET as listAssetsRoute, POST as uploadRoute } from '@/app/api/v1/assets/route';
import { DELETE as deleteAssetRoute } from '@/app/api/v1/assets/[id]/route';
import { POST as purgeRoute } from '@/app/api/v1/assets/[id]/purge/route';
import { POST as signRoute } from '@/app/api/v1/assets/[id]/sign/route';
import { GET as listKeysRoute, POST as createKeyRoute } from '@/app/api/v1/keys/route';
import { createApiKey } from '@/lib/apiKeys';
import { resetRateLimiter } from '@/lib/rateLimit';
import { readBlob } from '@/lib/storage';
import { testImage, withTempDataDir } from './helpers';

withTempDataDir();
beforeEach(() => resetRateLimiter());

let adminSecret: string;
let writeSecret: string;
let readSecret: string;

beforeAll(() => {
  // Created after withTempDataDir's beforeAll has pointed at the temp dir.
  adminSecret = createApiKey('admin', ['admin']).secret;
  writeSecret = createApiKey('writer', ['write']).secret;
  readSecret = createApiKey('reader', ['read']).secret;
});

function apiRequest(
  path: string,
  {
    method = 'GET',
    token,
    body,
    json,
  }: { method?: string; token?: string; body?: BodyInit; json?: unknown } = {},
) {
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  let requestBody = body;
  if (json !== undefined) {
    headers['content-type'] = 'application/json';
    requestBody = JSON.stringify(json);
  }
  return new NextRequest(`http://localhost:3000${path}`, { method, headers, body: requestBody });
}

async function uploadTestAsset(extra: Record<string, string> = {}) {
  const form = new FormData();
  form.set('file', new File([new Uint8Array(await testImage())], 'upload.png', { type: 'image/png' }));
  for (const [k, v] of Object.entries(extra)) form.set(k, v);
  const res = await uploadRoute(apiRequest('/api/v1/assets', { method: 'POST', token: writeSecret, body: form }));
  return res;
}

describe('auth', () => {
  it('rejects missing, invalid, and under-scoped keys', async () => {
    expect((await listAssetsRoute(apiRequest('/api/v1/assets'))).status).toBe(401);
    expect((await listAssetsRoute(apiRequest('/api/v1/assets', { token: 'cdn_wrong' }))).status).toBe(401);

    const form = new FormData();
    form.set('file', new File([new Uint8Array(8)], 'x.bin'));
    const underScoped = await uploadRoute(
      apiRequest('/api/v1/assets', { method: 'POST', token: readSecret, body: form }),
    );
    expect(underScoped.status).toBe(403);

    expect((await listKeysRoute(apiRequest('/api/v1/keys', { token: writeSecret }))).status).toBe(403);
  });
});

describe('asset lifecycle over HTTP', () => {
  it('uploads, lists, signs, purges, and deletes', async () => {
    const uploadRes = await uploadTestAsset({ visibility: 'private', tags: 'test, api' });
    expect(uploadRes.status).toBe(201);
    const { asset } = await uploadRes.json();
    expect(asset.width).toBe(64);
    expect(asset.visibility).toBe('private');
    expect(asset.tags.map((t: { tag: string }) => t.tag).sort()).toEqual(['api', 'test']);

    const listRes = await listAssetsRoute(apiRequest('/api/v1/assets?search=upload', { token: readSecret }));
    expect(listRes.status).toBe(200);
    const listed = await listRes.json();
    expect(listed.assets.some((a: { id: string }) => a.id === asset.id)).toBe(true);

    const signRes = await signRoute(
      apiRequest(`/api/v1/assets/${asset.id}/sign`, { method: 'POST', token: readSecret, json: { ttl: 120 } }),
      { params: Promise.resolve({ id: asset.id }) },
    );
    expect(signRes.status).toBe(200);
    expect((await signRes.json()).url).toContain('sig=');

    const badTtl = await signRoute(
      apiRequest(`/api/v1/assets/${asset.id}/sign`, { method: 'POST', token: readSecret, json: { ttl: -5 } }),
      { params: Promise.resolve({ id: asset.id }) },
    );
    expect(badTtl.status).toBe(400);

    const purgeRes = await purgeRoute(
      apiRequest(`/api/v1/assets/${asset.id}/purge`, { method: 'POST', token: writeSecret }),
      { params: Promise.resolve({ id: asset.id }) },
    );
    expect(purgeRes.status).toBe(200);

    const deleteRes = await deleteAssetRoute(
      apiRequest(`/api/v1/assets/${asset.id}`, { method: 'DELETE', token: writeSecret }),
      { params: Promise.resolve({ id: asset.id }) },
    );
    expect(deleteRes.status).toBe(200);
    const { blobReclaimed } = await deleteRes.json();
    expect(blobReclaimed).toBe(true);
    expect(readBlob(asset.contentHash)).toBeNull();
  });

  it('rejects empty and malformed uploads', async () => {
    const form = new FormData();
    form.set('file', new File([], 'empty.bin'));
    const empty = await uploadRoute(apiRequest('/api/v1/assets', { method: 'POST', token: writeSecret, body: form }));
    expect(empty.status).toBe(400);

    const noFile = new FormData();
    noFile.set('other', 'value');
    const missing = await uploadRoute(
      apiRequest('/api/v1/assets', { method: 'POST', token: writeSecret, body: noFile }),
    );
    expect(missing.status).toBe(400);

    const badVis = await uploadTestAsset({ visibility: 'secret' });
    expect(badVis.status).toBe(400);
  });

  it('rejects fake images claiming an image content type', async () => {
    const form = new FormData();
    form.set('file', new File([new TextEncoder().encode('not an image')], 'fake.png', { type: 'image/png' }));
    const res = await uploadRoute(apiRequest('/api/v1/assets', { method: 'POST', token: writeSecret, body: form }));
    expect(res.status).toBe(400);
  });
});

describe('key management over HTTP', () => {
  it('creates and lists keys with admin scope', async () => {
    const createRes = await createKeyRoute(
      apiRequest('/api/v1/keys', { method: 'POST', token: adminSecret, json: { name: 'new-key', scopes: ['read'] } }),
    );
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.secret.startsWith('cdn_')).toBe(true);

    const listRes = await listKeysRoute(apiRequest('/api/v1/keys', { token: adminSecret }));
    const { keys } = await listRes.json();
    expect(keys.some((k: { name: string }) => k.name === 'new-key')).toBe(true);
    // The full secret (and its hash) never leak in list responses; only the short prefix does.
    expect(JSON.stringify(keys)).not.toContain(created.secret);
    expect(JSON.stringify(keys)).not.toContain(created.secret.slice(12));
  });

  it('validates key creation input', async () => {
    const noName = await createKeyRoute(
      apiRequest('/api/v1/keys', { method: 'POST', token: adminSecret, json: { scopes: ['read'] } }),
    );
    expect(noName.status).toBe(400);
    const badScope = await createKeyRoute(
      apiRequest('/api/v1/keys', { method: 'POST', token: adminSecret, json: { name: 'x', scopes: ['root'] } }),
    );
    expect(badScope.status).toBe(400);
  });
});
