import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { getAsset } from '@/lib/assets';
import { purgeTransformCache } from '@/lib/storage';

/**
 * POST /api/v1/assets/:id/purge — drops every cached transform variant
 * for the asset's blob. Originals are content-addressed and never stale,
 * so purging only concerns derived variants.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = authenticate(req, 'write');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const asset = getAsset(id);
  if (!asset) {
    return NextResponse.json({ error: 'not_found', message: 'Asset not found' }, { status: 404 });
  }

  const purgedVariants = purgeTransformCache(asset.contentHash);
  return NextResponse.json({ purgedVariants });
}
