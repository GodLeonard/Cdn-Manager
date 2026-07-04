import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { revokeApiKey } from '@/lib/apiKeys';

/** DELETE /api/v1/keys/:id — revoke a key (admin). */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = authenticate(req, 'admin');
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  if (auth.key.id === id) {
    return NextResponse.json(
      { error: 'cannot_revoke_self', message: 'A key cannot revoke itself; use another admin key' },
      { status: 400 },
    );
  }
  if (!revokeApiKey(id)) {
    return NextResponse.json(
      { error: 'not_found', message: 'Key not found or already revoked' },
      { status: 404 },
    );
  }
  return NextResponse.json({ revoked: true });
}
