import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { deleteAsset, getAsset, setTags, updateAsset } from '@/lib/assets';
import { deleteBlob, purgeTransformCache } from '@/lib/storage';
import { deliveryPath } from '@/lib/urls';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const auth = authenticate(req, 'read');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const asset = getAsset(id);
  if (!asset) return notFound();
  return NextResponse.json({ asset: { ...asset, url: deliveryPath(asset) } });
}

/** PATCH body: { visibility?, alt_text?, filename?, tags?: string[] } */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const auth = authenticate(req, 'write');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'Expected JSON' }, { status: 400 });
  }

  const visibility = body.visibility;
  if (visibility !== undefined && visibility !== 'public' && visibility !== 'private') {
    return NextResponse.json(
      { error: 'invalid_visibility', message: "visibility must be 'public' or 'private'" },
      { status: 400 },
    );
  }

  const asset = updateAsset(id, {
    visibility: visibility as 'public' | 'private' | undefined,
    altText: typeof body.alt_text === 'string' ? body.alt_text : body.alt_text === null ? null : undefined,
    filename: typeof body.filename === 'string' ? body.filename : undefined,
  });
  if (!asset) return notFound();

  if (Array.isArray(body.tags)) {
    setTags(id, body.tags.filter((t): t is string => typeof t === 'string'), 'user');
  }

  const fresh = getAsset(id)!;
  return NextResponse.json({ asset: { ...fresh, url: deliveryPath(fresh) } });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const auth = authenticate(req, 'write');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const result = deleteAsset(id);
  if (!result) return notFound();

  // When no live asset references the blob, reclaim it and its variants.
  if (result.orphanedHash) {
    purgeTransformCache(result.orphanedHash);
    deleteBlob(result.orphanedHash);
  }
  return NextResponse.json({ deleted: true, blobReclaimed: result.orphanedHash !== null });
}

function notFound(): NextResponse {
  return NextResponse.json({ error: 'not_found', message: 'Asset not found' }, { status: 404 });
}
