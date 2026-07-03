import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { GET, HEAD } from '@/app/cdn/[...path]/route';
import { createAsset, type Asset } from '@/lib/assets';
import { resetRateLimiter } from '@/lib/rateLimit';
import { buildSignedUrl } from '@/lib/signing';
import { putBlob } from '@/lib/storage';
import { deliveryPath } from '@/lib/urls';
import { testImage, withTempDataDir } from './helpers';

withTempDataDir();
beforeEach(() => resetRateLimiter());

async function makeImageAsset(visibility: 'public' | 'private' = 'public'): Promise<Asset> {
  const img = await testImage();
  return createAsset({
    filename: 'pic.png',
    contentHash: putBlob(img),
    contentType: 'image/png',
    sizeBytes: img.byteLength,
    width: 64,
    height: 48,
    visibility,
  });
}

function deliver(pathWithQuery: string, headers: Record<string, string> = {}, headOnly = false) {
  const url = `http://localhost:3000${pathWithQuery}`;
  const req = new NextRequest(url, { headers });
  const [, , ...segments] = pathWithQuery.split('?')[0].split('/'); // drop '', 'cdn'
  const ctx = { params: Promise.resolve({ path: segments }) };
  return headOnly ? HEAD(req, ctx) : GET(req, ctx);
}

describe('delivery endpoint', () => {
  it('serves originals with immutable caching headers and a strong ETag', async () => {
    const asset = await makeImageAsset();
    const res = await deliver(deliveryPath(asset));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(res.headers.get('ETag')).toBe(`"${asset.contentHash}"`);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect(res.headers.get('X-Cache')).toBe('ORIGINAL');
    expect((await res.arrayBuffer()).byteLength).toBe(asset.sizeBytes);
  });

  it('answers conditional requests with 304', async () => {
    const asset = await makeImageAsset();
    const res = await deliver(deliveryPath(asset), { 'if-none-match': `"${asset.contentHash}"` });
    expect(res.status).toBe(304);
    expect(res.body).toBeNull();
  });

  it('transforms images with MISS then HIT', async () => {
    const asset = await makeImageAsset();
    const path = `${deliveryPath(asset)}?w=32&format=webp`;
    const miss = await deliver(path);
    expect(miss.status).toBe(200);
    expect(miss.headers.get('X-Cache')).toBe('MISS');
    expect(miss.headers.get('Content-Type')).toBe('image/webp');

    const hit = await deliver(path);
    expect(hit.headers.get('X-Cache')).toBe('HIT');
  });

  it('rejects bad transform params with 400', async () => {
    const asset = await makeImageAsset();
    expect((await deliver(`${deliveryPath(asset)}?w=0`)).status).toBe(400);
    expect((await deliver(`${deliveryPath(asset)}?format=exe`)).status).toBe(400);
  });

  it('404s unknown assets and mismatched filenames', async () => {
    const asset = await makeImageAsset();
    expect((await deliver('/cdn/nope12345678/pic.png')).status).toBe(404);
    expect((await deliver(`/cdn/${asset.id}/wrong-name.png`)).status).toBe(404);
    expect((await deliver(`/cdn/${asset.id}`)).status).toBe(404);
  });

  it('enforces signatures on private assets', async () => {
    const asset = await makeImageAsset('private');
    const path = deliveryPath(asset);

    expect((await deliver(path)).status).toBe(403);

    const signed = buildSignedUrl(path, {}, 60);
    const ok = await deliver(signed);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Cache-Control')).toContain('private');

    // Token minted for no transforms cannot fetch a transformed variant.
    expect((await deliver(`${signed}&w=32`)).status).toBe(403);

    // Expired token.
    const past = Math.floor(Date.now() / 1000) - 120;
    const expired = buildSignedUrl(path, {}, 60, past);
    expect((await deliver(expired)).status).toBe(403);
  });

  it('supports HEAD without a body', async () => {
    const asset = await makeImageAsset();
    const res = await deliver(deliveryPath(asset), {}, true);
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Length')).toBe(String(asset.sizeBytes));
    expect(res.body).toBeNull();
  });

  it('rate limits per IP', async () => {
    const asset = await makeImageAsset();
    let last = 200;
    for (let i = 0; i < 260; i++) {
      const res = await deliver(deliveryPath(asset), { 'x-forwarded-for': '203.0.113.9' });
      last = res.status;
      if (last === 429) break;
    }
    expect(last).toBe(429);
    // A different IP is not affected.
    const other = await deliver(deliveryPath(asset), { 'x-forwarded-for': '203.0.113.10' });
    expect(other.status).toBe(200);
  });

  it('sandboxes scriptable content types', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const asset = createAsset({
      filename: 'sneaky.svg',
      contentHash: putBlob(svg),
      contentType: 'image/svg+xml',
      sizeBytes: svg.byteLength,
    });
    const res = await deliver(deliveryPath(asset));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Security-Policy')).toContain('sandbox');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });
});
