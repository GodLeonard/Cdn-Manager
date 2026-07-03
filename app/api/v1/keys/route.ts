import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/apiAuth';
import { createApiKey, listApiKeys, type Scope } from '@/lib/apiKeys';

const VALID_SCOPES: Scope[] = ['read', 'write', 'admin'];

/** GET /api/v1/keys — list keys (admin). POST — create key (admin). */
export async function GET(req: NextRequest) {
  const auth = authenticate(req, 'admin');
  if (!auth.ok) return auth.response;
  return NextResponse.json({ keys: listApiKeys() });
}

export async function POST(req: NextRequest) {
  const auth = authenticate(req, 'admin');
  if (!auth.ok) return auth.response;

  let body: { name?: unknown; scopes?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'Expected JSON' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) {
    return NextResponse.json({ error: 'invalid_name', message: 'name is required' }, { status: 400 });
  }

  const scopes = Array.isArray(body.scopes) ? body.scopes : [];
  if (scopes.length === 0 || !scopes.every((s): s is Scope => VALID_SCOPES.includes(s as Scope))) {
    return NextResponse.json(
      { error: 'invalid_scopes', message: `scopes must be a non-empty subset of: ${VALID_SCOPES.join(', ')}` },
      { status: 400 },
    );
  }

  const { key, secret } = createApiKey(name, scopes);
  // The secret is returned exactly once and never stored in plaintext.
  return NextResponse.json({ key, secret }, { status: 201 });
}
