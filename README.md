# CDN Manager

A self-hosted asset delivery platform built with Next.js 16. Upload assets once, deliver them
with production-grade HTTP caching, transform images on the fly, protect private files with
expiring signed URLs, and watch it all happen in a real-time analytics dashboard.

Everything runs from a single process with zero external services — storage is a
content-addressed blob store on disk and metadata lives in embedded SQLite — so you can clone
this repo and have a working CDN in under a minute.

![Analytics dashboard](docs/screenshots/analytics.png)

## Features

- **Content-addressed storage** — blobs are stored under their SHA-256 hash, giving free
  deduplication and a strong ETag for every asset.
- **Real HTTP caching semantics** — `Cache-Control: public, max-age=31536000, immutable` for
  public assets (URLs are immutable by construction), strong ETags, and `If-None-Match` → `304`
  conditional revalidation.
- **On-the-fly image transforms** — `?w=`, `?h=`, `?format=webp|avif|jpeg|png`, `?q=`, `?fit=`
  powered by sharp, with a deterministic on-disk variant cache (`X-Cache: MISS` then `HIT`).
- **Signed URLs for private assets** — HMAC-SHA256 tokens with expiry, bound to the exact path
  *and* transform params so a token can't be replayed for a different variant.
- **Scoped API keys** — `read` / `write` / `admin` scopes, secrets stored as SHA-256 hashes and
  shown exactly once, per-key token-bucket rate limiting.
- **Delivery analytics** — requests, bandwidth, cache hit ratio, per-day charts, cache result
  breakdown, and top assets, all queryable by time range.
- **AI-assisted tagging (optional)** — one click generates searchable tags and accessible alt
  text via the Claude API. Degrades gracefully when no `ANTHROPIC_API_KEY` is set.
- **Security hardening** — path-traversal-proof storage keys, CSP sandboxing for scriptable
  content types (SVG/HTML), `X-Content-Type-Options: nosniff`, per-IP delivery rate limits,
  image payloads validated against their claimed content type.

## Quickstart

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), upload an asset on the dashboard, and it's
immediately served from `/cdn/<id>/<filename>` with immutable caching.

Runtime data (SQLite database, blobs, transform cache) lives in `./data`, which is gitignored.

### Run the tests

```bash
npm test          # 45 unit + integration tests (vitest)
npm run typecheck # tsc --noEmit
npm run build     # production build
```

## Delivery URLs

```
GET /cdn/<assetId>/<filename>                      original, immutable
GET /cdn/<assetId>/<filename>?w=480&format=webp    resized WebP variant
GET /cdn/<assetId>/<filename>?...&sig=<token>      private asset with signed URL
```

| Param    | Values                          | Notes                              |
| -------- | ------------------------------- | ---------------------------------- |
| `w`, `h` | 1–4096                          | resize (never enlarges)            |
| `format` | `webp`, `avif`, `jpeg`, `png`   | output format conversion           |
| `q`      | 1–100                           | quality                            |
| `fit`    | `cover`, `contain`, `inside`    | resize strategy (default `cover`)  |

## HTTP API

All `/api/v1` endpoints authenticate with `Authorization: Bearer <api-key>`. Create the first
key in the dashboard under **API Keys**.

| Endpoint                        | Method | Scope   | Description                                |
| ------------------------------- | ------ | ------- | ------------------------------------------ |
| `/api/v1/assets`                | POST   | `write` | Multipart upload (`file`, `visibility`, `alt_text`, `tags`) |
| `/api/v1/assets`                | GET    | `read`  | List assets (`limit`, `offset`, `search`)  |
| `/api/v1/assets/:id`            | GET    | `read`  | Asset detail                               |
| `/api/v1/assets/:id`            | PATCH  | `write` | Update visibility / alt text / tags        |
| `/api/v1/assets/:id`            | DELETE | `write` | Soft-delete; reclaims unreferenced blobs   |
| `/api/v1/assets/:id/sign`       | POST   | `read`  | Mint an expiring signed URL (`ttl`, `transform`) |
| `/api/v1/assets/:id/purge`      | POST   | `write` | Drop cached transform variants             |
| `/api/v1/assets/:id/ai-tag`     | POST   | `write` | AI tags + alt text (needs `ANTHROPIC_API_KEY`) |
| `/api/v1/keys`                  | GET/POST | `admin` | List / create API keys                   |
| `/api/v1/keys/:id`              | DELETE | `admin` | Revoke a key                               |

Example:

```bash
curl -H "Authorization: Bearer $CDN_KEY" \
  -F "file=@hero.jpg" -F "tags=homepage, hero" \
  http://localhost:3000/api/v1/assets
```

## Configuration

| Env var               | Default          | Purpose                                    |
| --------------------- | ---------------- | ------------------------------------------ |
| `CDN_DATA_DIR`        | `./data`         | Root for blobs, SQLite DB, transform cache |
| `CDN_SIGNING_SECRET`  | auto-generated   | HMAC secret for signed URLs (persisted in the data dir when unset) |
| `CDN_MAX_UPLOAD_BYTES`| `52428800` (50 MB) | Upload size limit                        |
| `ANTHROPIC_API_KEY`   | unset            | Enables AI tagging                         |
| `CDN_AI_MODEL`        | `claude-opus-4-8`| Claude model used for tagging              |

The dashboard is an admin surface with no built-in login — deploy it behind your own
authentication (reverse proxy, Vercel protection, VPN). The `/api/v1` and `/cdn` surfaces are
self-protecting via API keys and signed URLs.

![Asset detail with transform playground](docs/screenshots/asset-detail.png)

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full design: storage layout, the caching model,
the signing scheme, security decisions, and the testing strategy.

## Tech stack

Next.js 16 (App Router, React Server Components, Server Actions) · TypeScript · better-sqlite3 ·
sharp · Tailwind CSS 4 · Anthropic SDK · Vitest · GitHub Actions
