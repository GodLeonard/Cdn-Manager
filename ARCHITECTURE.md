# Architecture

This document explains how CDN Manager works and why it is built the way it is.

## System overview

```
                       ┌────────────────────────────────────────────┐
                       │              Next.js 16 (one process)      │
                       │                                            │
  Browser ───────────▶ │  /dashboard   RSC pages + Server Actions   │
                       │                                            │
  API clients ───────▶ │  /api/v1/*    Bearer-key REST API          │
                       │                                            │
  End users / CDNs ──▶ │  /cdn/[...]   Delivery route               │
                       │        │                                   │
                       │        ▼                                   │
                       │  lib/  (framework-free domain layer)       │
                       │   ├─ storage.ts    content-addressed blobs │
                       │   ├─ db.ts         SQLite + migrations     │
                       │   ├─ transform.ts  sharp + variant cache   │
                       │   ├─ signing.ts    HMAC signed URLs        │
                       │   ├─ apiKeys.ts    hashed keys + scopes    │
                       │   ├─ rateLimit.ts  token buckets           │
                       │   ├─ analytics.ts  request logs + rollups  │
                       │   └─ ai.ts         Claude tagging (opt-in) │
                       └───────────────┬────────────────────────────┘
                                       ▼
                          data/  (gitignored, portable)
                           ├─ cdn.db            SQLite (WAL)
                           ├─ blobs/ab/cdef…    originals by SHA-256
                           ├─ cache/<hash>/<variant>  derived images
                           └─ signing-secret.key
```

The `lib/` layer has no Next.js imports (except the thin `apiAuth.ts` helper), which is what
makes the whole domain testable without spinning up a server — the integration tests import the
actual route handlers and call them with `NextRequest` objects.

## Key design decisions

### 1. Content-addressed storage

Blobs are written once under their SHA-256 hash (`blobs/ab/cdef…`, sharded by the first byte to
keep directories small). Consequences:

- **Deduplication is free.** Uploading the same file twice creates two asset records pointing
  at one blob. Deletion reference-counts: the blob is reclaimed only when the last live asset
  referencing it is deleted (`deleteAsset` returns `orphanedHash`).
- **The hash is the ETag.** A strong validator with zero bookkeeping.
- **Writes are atomic.** Blobs are written to a temp file and `rename()`d into place, so a crash
  can never leave a truncated blob at a content-addressed path.

### 2. Immutability makes caching trivial

The hardest problem in cache design is invalidation, so the design removes it: an asset's
content never changes under a given URL (`/cdn/<id>/<filename>`). Re-uploading is a new asset
with a new id. That's what justifies `Cache-Control: public, max-age=31536000, immutable` —
browsers and intermediary CDNs can cache forever with no correctness risk.

"Purging" therefore only applies to *derived* variants (the transform cache), never originals.

### 3. The delivery pipeline (app/cdn/[...path]/route.ts)

Request flow, in order:

1. **Rate limit** per client IP (token bucket, 240 burst / 60 rps refill).
2. **Resolve asset** by id; the filename in the URL must match (canonical URLs, no aliasing).
3. **Signature check** for private assets (see §4).
4. **Parse transform params** — invalid values are a 400, not silently ignored, so a typo never
   poisons caches with wrong bytes.
5. **Conditional request** — if `If-None-Match` equals the ETag (hash, or hash + variant key for
   transforms), answer `304` with no body.
6. **Serve** — original bytes, or a transformed variant through the on-disk cache
   (`X-Cache: MISS` on first compute, `HIT` after).
7. **Log** the request (status, bytes, cache result, variant) for analytics.

### 4. Signed URLs

Private assets require `?sig=<expiry>.<hmac>` where the MAC covers
`canonicalPath + "\n" + expiry` and `canonicalPath` is the pathname plus **all query params
except `sig`, sorted**. Binding the transform params into the MAC means a token minted for the
original cannot fetch `?w=4096`, and vice versa — each variant needs its own grant.

Verification uses `crypto.timingSafeEqual` and distinguishes `expired` from `invalid` (but both
serve an opaque 403). The secret comes from `CDN_SIGNING_SECRET`, or is generated once
(32 random bytes) and persisted in the data directory — no insecure default value.

### 5. Transform cache keyed by (blob, params)

`variantKey()` renders params deterministically (`w320.q80.cover.webp`), and variants live in
`cache/<contentHash>/<variantKey>`. Because the key includes the content hash, the cache can
never serve stale bytes; because variants are grouped per hash, purge is one directory removal.
`withoutEnlargement` prevents upscale waste, and dimensions are capped at 4096 to bound CPU.

### 6. API keys: hash-only storage, scopes, one-time secrets

Secrets (`cdn_` + 24 random bytes base64url) are shown once at creation; only the SHA-256 hash
is stored, plus a 10-char prefix for identification in the UI. Scopes are `read` / `write` /
`admin` with `admin` superseding. A key cannot revoke itself (prevents locking yourself out by
accident). Every API request also passes a per-key token bucket.

### 7. Analytics as an append-only log

Every delivery writes one row to `request_logs`. Rollups (per-day series, cache result
breakdown, top assets) are SQL aggregations at read time — no background jobs, no eventual
consistency. The interesting metric is the **cache hit ratio**: `(HIT + 304s) / (HIT + 304s +
MISS)`, i.e. how often the platform avoided doing real work. `ORIGINAL` serves are excluded —
serving an original is not a cache miss, it's the product working as intended.

### 8. Optional AI, mandatory graceful degradation

`lib/ai.ts` uses the Claude API with structured JSON output (`output_config.format` with a JSON
schema) to suggest tags and alt text. Images are downscaled to ≤1024px JPEG before upload to
keep token costs low. AI tags carry `source: 'ai'` in the database and render distinctly in the
UI, and replacing AI tags never touches user tags. Without an API key, the endpoint returns 503
with guidance and the dashboard explains how to enable it — the platform never *requires* AI.

### 9. SQLite over a database server

`better-sqlite3` in WAL mode is synchronous, transactional, and needs zero setup. For the
single-node deployment this project targets, it removes an entire class of operational
complexity, makes tests hermetic (each test file gets a throwaway data directory), and is fast
(the driver is faster than most async pools for point queries). Schema changes are versioned
migrations applied via `PRAGMA user_version`. The trade-off — a single writer node — is the
same trade-off the blob-on-disk storage already makes; scaling past one node means fronting
this with a real CDN (which the immutable caching headers are designed for) or swapping the
storage layer, which is isolated behind `lib/storage.ts`.

### 10. Security posture

- Blob/variant path components are regex-validated (`^[0-9a-f]{64}$`), so a malicious id can
  never traverse the filesystem.
- Filenames are sanitized to a safe character set and length at upload.
- Uploads claiming an image content type must actually parse as that image (sharp probe).
- Scriptable content types (SVG, HTML, XML) are served with `Content-Security-Policy: sandbox`
  so user uploads can never run script in the app's origin, plus `nosniff` everywhere.
- Rate limiting on both the management API (per key) and delivery (per IP).
- The dashboard mutates through Server Actions (same-origin, CSRF-protected by Next.js); the
  REST API is the only remote-writable surface and always requires a key.

## Request lifecycles

**Upload** (`POST /api/v1/assets`): authenticate → rate limit → validate size/visibility →
sanitize filename → probe image dimensions → `putBlob` (hash, atomic write) → insert asset row
→ apply tags → return asset JSON with delivery URL.

**Delivery with transform** (`GET /cdn/<id>/<file>?w=480&format=webp`): rate limit → asset
lookup → (signature check) → parse params → ETag check → read blob → transform cache read →
on miss: sharp resize/encode, atomic cache write → respond with immutable headers + `X-Cache`
→ log.

## Testing strategy

- **Unit tests** cover each `lib/` module in isolation: hashing/dedup/traversal-rejection in
  storage, expiry/tampering/param-binding in signing, drain/refill/eviction in the rate
  limiter, tag-source separation and orphan detection in the repository, param validation and
  real sharp output in transforms.
- **Integration tests** import the actual route handlers and drive them with `NextRequest` —
  the same code path production takes, minus the HTTP socket. They assert full caching
  semantics (304s, MISS→HIT, immutable headers), auth/scope enforcement, signed URL binding,
  and the CSP sandbox.
- Every test file runs against its own temp data directory (`CDN_DATA_DIR`), so tests are
  hermetic and parallel-safe.
- CI (GitHub Actions) runs typecheck, lint, tests, and a production build on Node 22.

## Limitations & future work

- **Single node.** In-memory rate limits and on-disk storage assume one process. The interfaces
  (`rateLimit.ts`, `storage.ts`) are designed to be swapped for Redis/S3 without touching
  routes.
- **No range requests.** `Accept-Ranges: none` is declared honestly; video streaming would need
  range support in the delivery route.
- **Analytics writes are synchronous.** One INSERT per delivery is fine for SQLite-in-WAL at
  this scale; a high-traffic deployment would batch or queue them.
- **Dashboard auth is delegated** to the deployment layer by design; built-in multi-user auth
  (sessions, roles) would be the next feature.
