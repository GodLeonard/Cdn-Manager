import { NextRequest } from 'next/server';
import { getAsset } from '@/lib/assets';
import { logRequest, type CacheResult } from '@/lib/analytics';
import { checkRateLimit } from '@/lib/rateLimit';
import { canonicalPath, verifySignedPath } from '@/lib/signing';
import { readBlob } from '@/lib/storage';
import {
  parseTransformParams,
  transformImage,
  TransformParamError,
  TRANSFORMABLE_TYPES,
  variantKey,
} from '@/lib/transform';

/**
 * Delivery endpoint: GET /cdn/<assetId>/<filename>[?w=&h=&format=&q=&fit=&sig=]
 *
 * - Strong ETags (content hash, plus variant key for transforms) with
 *   If-None-Match revalidation → 304
 * - `public, max-age=31536000, immutable` for public assets: URLs are
 *   content-addressed via immutable asset ids, so they can never go stale
 * - Private assets require an HMAC signature covering path + params
 * - On-the-fly image transforms served through the on-disk variant cache
 */

interface DeliveryContext {
  params: Promise<{ path: string[] }>;
}

const DELIVERY_RATE_LIMIT = { capacity: 240, refillPerSecond: 60 };

// Types that could execute script if rendered inline from our origin.
const SANDBOXED_TYPES = new Set(['text/html', 'image/svg+xml', 'application/xml', 'text/xml']);

export async function GET(req: NextRequest, ctx: DeliveryContext) {
  return handle(req, ctx, false);
}

export async function HEAD(req: NextRequest, ctx: DeliveryContext) {
  return handle(req, ctx, true);
}

async function handle(
  req: NextRequest,
  ctx: DeliveryContext,
  headOnly: boolean,
): Promise<Response> {
  const { path } = await ctx.params;
  const url = req.nextUrl;

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const limit = checkRateLimit(`cdn:${ip}`, DELIVERY_RATE_LIMIT);
  if (!limit.allowed) {
    return new Response('Too Many Requests', {
      status: 429,
      headers: { 'Retry-After': String(limit.retryAfter) },
    });
  }

  if (path.length !== 2) return notFound(url.pathname);
  const [assetId, filename] = path;
  const asset = getAsset(assetId);
  if (!asset || asset.filename !== decodeURIComponent(filename)) {
    return notFound(url.pathname, assetId);
  }

  // Private assets: every param except `sig` is covered by the MAC, so a
  // token minted for one transform can't be replayed for another.
  if (asset.visibility === 'private') {
    const sig = url.searchParams.get('sig');
    const params: Record<string, string> = {};
    for (const [k, v] of url.searchParams) if (k !== 'sig') params[k] = v;
    const canonical = canonicalPath(url.pathname, params);
    if (!sig || verifySignedPath(canonical, sig) !== 'ok') {
      logRequest({
        assetId: asset.id,
        path: url.pathname,
        status: 403,
        bytesSent: 0,
        cacheResult: 'DENIED',
      });
      return new Response('Forbidden: missing or invalid signature', { status: 403 });
    }
  }

  let transform;
  try {
    transform = parseTransformParams(url.searchParams);
  } catch (err) {
    if (err instanceof TransformParamError) {
      return new Response(`Bad Request: ${err.message}`, { status: 400 });
    }
    throw err;
  }
  if (transform && !TRANSFORMABLE_TYPES.has(asset.contentType)) {
    return new Response('Bad Request: asset is not a transformable image', { status: 400 });
  }

  const etag = transform
    ? `"${asset.contentHash}.${variantKey(transform)}"`
    : `"${asset.contentHash}"`;

  const baseHeaders: Record<string, string> = {
    ETag: etag,
    'Cache-Control':
      asset.visibility === 'public'
        ? 'public, max-age=31536000, immutable'
        : 'private, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'none',
  };

  if (req.headers.get('if-none-match') === etag) {
    logRequest({
      assetId: asset.id,
      path: url.pathname,
      status: 304,
      bytesSent: 0,
      cacheResult: 'REVALIDATED',
      transform: transform ? variantKey(transform) : null,
    });
    return new Response(null, { status: 304, headers: baseHeaders });
  }

  const source = readBlob(asset.contentHash);
  if (!source) return notFound(url.pathname, asset.id); // blob purged out of band

  let body: Buffer;
  let contentType: string;
  let cacheResult: CacheResult;
  if (transform) {
    const result = await transformImage(asset.contentHash, source, asset.contentType, transform);
    body = result.buffer;
    contentType = result.contentType;
    cacheResult = result.cacheStatus;
  } else {
    body = source;
    contentType = asset.contentType;
    cacheResult = 'ORIGINAL';
  }

  const headers: Record<string, string> = {
    ...baseHeaders,
    'Content-Type': contentType,
    'Content-Length': String(body.byteLength),
    'X-Cache': cacheResult,
  };
  // Never let user uploads run script in this origin.
  if (SANDBOXED_TYPES.has(contentType)) {
    headers['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
  }

  logRequest({
    assetId: asset.id,
    path: url.pathname,
    status: 200,
    bytesSent: headOnly ? 0 : body.byteLength,
    cacheResult,
    transform: transform ? variantKey(transform) : null,
  });

  return new Response(headOnly ? null : new Uint8Array(body), { status: 200, headers });
}

function notFound(path: string, assetId: string | null = null): Response {
  logRequest({ assetId, path, status: 404, bytesSent: 0, cacheResult: 'DENIED' });
  return new Response('Not Found', { status: 404 });
}
