import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { getAsset } from '@/lib/assets';
import { buildSignedUrl } from '@/lib/signing';
import { deliveryPath } from '@/lib/urls';

const MAX_TTL_SECONDS = 7 * 24 * 60 * 60;

/**
 * POST /api/v1/assets/:id/sign — mints an expiring signed delivery URL.
 * Body: { ttl?: seconds (default 3600), transform?: { w?, h?, format?, q?, fit? } }
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = authenticate(req, 'read');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const asset = getAsset(id);
  if (!asset) {
    return NextResponse.json({ error: 'not_found', message: 'Asset not found' }, { status: 404 });
  }

  let body: Record<string, unknown> = {};
  try {
    const text = await req.text();
    if (text) body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'Expected JSON' }, { status: 400 });
  }

  const ttl = Number(body.ttl ?? 3600);
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > MAX_TTL_SECONDS) {
    return NextResponse.json(
      { error: 'invalid_ttl', message: `ttl must be an integer between 1 and ${MAX_TTL_SECONDS} seconds` },
      { status: 400 },
    );
  }

  const params: Record<string, string> = {};
  if (body.transform && typeof body.transform === 'object') {
    for (const [k, v] of Object.entries(body.transform as Record<string, unknown>)) {
      if (!['w', 'h', 'format', 'q', 'fit'].includes(k)) {
        return NextResponse.json(
          { error: 'invalid_transform', message: `unknown transform param: ${k}` },
          { status: 400 },
        );
      }
      params[k] = String(v);
    }
  }

  const url = buildSignedUrl(deliveryPath(asset), params, ttl);
  return NextResponse.json({ url, expiresIn: ttl });
}
