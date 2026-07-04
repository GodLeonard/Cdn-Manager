import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { listAssets } from '@/lib/assets';
import { processUpload, UploadError } from '@/lib/upload';
import { deliveryPath } from '@/lib/urls';

/**
 * POST /api/v1/assets — multipart upload (`file`, optional `visibility`,
 * `alt_text`, `tags`). Requires `write` scope.
 * GET /api/v1/assets — paginated list (`limit`, `offset`, `search`).
 * Requires `read` scope.
 */

export async function POST(req: NextRequest) {
  const auth = authenticate(req, 'write');
  if (!auth.ok) return auth.response;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'Expected multipart/form-data with a `file` field' },
      { status: 400 },
    );
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'missing_file', message: 'Include the upload as a `file` form field' },
      { status: 400 },
    );
  }

  try {
    const asset = await processUpload({
      file,
      visibility: str(form.get('visibility')),
      altText: str(form.get('alt_text')),
      tags: str(form.get('tags')),
    });
    return NextResponse.json({ asset: { ...asset, url: deliveryPath(asset) } }, { status: 201 });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: 'upload_failed', message: err.message }, { status: err.status });
    }
    throw err;
  }
}

export async function GET(req: NextRequest) {
  const auth = authenticate(req, 'read');
  if (!auth.ok) return auth.response;

  const q = req.nextUrl.searchParams;
  const limit = clamp(Number(q.get('limit') ?? 50), 1, 200);
  const offset = Math.max(0, Number(q.get('offset') ?? 0) || 0);
  const search = q.get('search') ?? undefined;

  const { assets, total } = listAssets({ limit, offset, search });
  return NextResponse.json({
    assets: assets.map((a) => ({ ...a, url: deliveryPath(a) })),
    total,
    limit,
    offset,
  });
}

function str(v: FormDataEntryValue | null): string | null {
  return typeof v === 'string' ? v : null;
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}
