import { NextRequest, NextResponse } from 'next/server';
import { AiError, isAiEnabled, suggestImageMetadata } from '@/lib/ai';
import { authenticate } from '@/lib/apiAuth';
import { getAsset, setTags, updateAsset } from '@/lib/assets';
import { readBlob } from '@/lib/storage';

/**
 * POST /api/v1/assets/:id/ai-tag — generate and apply AI tags + alt text.
 * Requires `write` scope. Returns 503 when no ANTHROPIC_API_KEY is set.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = authenticate(req, 'write');
  if (!auth.ok) return auth.response;

  if (!isAiEnabled()) {
    return NextResponse.json(
      { error: 'ai_disabled', message: 'Set ANTHROPIC_API_KEY on the server to enable AI tagging' },
      { status: 503 },
    );
  }

  const { id } = await ctx.params;
  const asset = getAsset(id);
  if (!asset) {
    return NextResponse.json({ error: 'not_found', message: 'Asset not found' }, { status: 404 });
  }
  const blob = readBlob(asset.contentHash);
  if (!blob) {
    return NextResponse.json({ error: 'blob_missing', message: 'Asset blob is missing' }, { status: 410 });
  }

  try {
    const suggestion = await suggestImageMetadata(blob, asset.contentType, asset.filename);
    setTags(id, suggestion.tags, 'ai');
    if (!asset.altText && suggestion.altText) updateAsset(id, { altText: suggestion.altText });
    return NextResponse.json({ tags: suggestion.tags, altText: suggestion.altText });
  } catch (err) {
    if (err instanceof AiError) {
      return NextResponse.json({ error: 'ai_failed', message: err.message }, { status: 502 });
    }
    throw err;
  }
}
