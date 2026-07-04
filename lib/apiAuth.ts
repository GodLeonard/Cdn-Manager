import { NextRequest, NextResponse } from 'next/server';
import { verifyApiKey, hasScope, type ApiKey, type Scope } from './apiKeys';
import { checkRateLimit } from './rateLimit';

/**
 * Bearer-token auth + per-key rate limiting for the management API.
 *
 * Bootstrap: when no API keys exist yet, the dashboard (same-origin UI)
 * creates the first one via a server action, so the HTTP API always
 * requires a valid key.
 */

const API_RATE_LIMIT = { capacity: 60, refillPerSecond: 1 };

export type AuthResult = { ok: true; key: ApiKey } | { ok: false; response: NextResponse };

export function authenticate(req: NextRequest, scope: Scope): AuthResult {
  const header = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'missing_api_key', message: 'Provide an API key: Authorization: Bearer <key>' },
        { status: 401 },
      ),
    };
  }

  const key = verifyApiKey(match[1].trim());
  if (!key) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'invalid_api_key', message: 'API key is unknown or revoked' },
        { status: 401 },
      ),
    };
  }

  const limit = checkRateLimit(`api:${key.id}`, API_RATE_LIMIT);
  if (!limit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'rate_limited', message: 'Too many requests' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
      ),
    };
  }

  if (!hasScope(key, scope)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'insufficient_scope', message: `This operation requires the '${scope}' scope` },
        { status: 403 },
      ),
    };
  }

  return { ok: true, key };
}
