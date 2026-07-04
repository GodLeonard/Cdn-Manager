import { getDb } from './db';
import { newId } from './ids';

export interface Asset {
  id: string;
  filename: string;
  contentHash: string;
  contentType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  visibility: 'public' | 'private';
  altText: string | null;
  createdAt: string;
  tags: AssetTag[];
}

export interface AssetTag {
  tag: string;
  source: 'user' | 'ai';
}

interface AssetRow {
  id: string;
  filename: string;
  content_hash: string;
  content_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  visibility: 'public' | 'private';
  alt_text: string | null;
  created_at: string;
}

function toAsset(row: AssetRow, tags: AssetTag[]): Asset {
  return {
    id: row.id,
    filename: row.filename,
    contentHash: row.content_hash,
    contentType: row.content_type,
    sizeBytes: row.size_bytes,
    width: row.width,
    height: row.height,
    visibility: row.visibility,
    altText: row.alt_text,
    createdAt: row.created_at,
    tags,
  };
}

function tagsFor(assetIds: string[]): Map<string, AssetTag[]> {
  const map = new Map<string, AssetTag[]>();
  if (assetIds.length === 0) return map;
  const placeholders = assetIds.map(() => '?').join(',');
  const rows = getDb()
    .prepare(`SELECT asset_id, tag, source FROM asset_tags WHERE asset_id IN (${placeholders}) ORDER BY tag`)
    .all(...assetIds) as { asset_id: string; tag: string; source: 'user' | 'ai' }[];
  for (const row of rows) {
    const list = map.get(row.asset_id) ?? [];
    list.push({ tag: row.tag, source: row.source });
    map.set(row.asset_id, list);
  }
  return map;
}

export interface CreateAssetInput {
  filename: string;
  contentHash: string;
  contentType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  visibility?: 'public' | 'private';
  altText?: string | null;
}

export function createAsset(input: CreateAssetInput): Asset {
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO assets (id, filename, content_hash, content_type, size_bytes, width, height, visibility, alt_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      input.filename,
      input.contentHash,
      input.contentType,
      input.sizeBytes,
      input.width ?? null,
      input.height ?? null,
      input.visibility ?? 'public',
      input.altText ?? null,
    );
  return getAsset(id)!;
}

export function getAsset(id: string): Asset | null {
  const row = getDb()
    .prepare('SELECT * FROM assets WHERE id = ? AND deleted_at IS NULL')
    .get(id) as AssetRow | undefined;
  if (!row) return null;
  return toAsset(row, tagsFor([row.id]).get(row.id) ?? []);
}

export interface ListAssetsOptions {
  limit?: number;
  offset?: number;
  search?: string;
}

export function listAssets({ limit = 50, offset = 0, search }: ListAssetsOptions = {}): {
  assets: Asset[];
  total: number;
} {
  const db = getDb();
  const where = ['deleted_at IS NULL'];
  const params: unknown[] = [];
  if (search) {
    where.push(
      `(filename LIKE ? OR id IN (SELECT asset_id FROM asset_tags WHERE tag LIKE ?))`,
    );
    params.push(`%${search}%`, `%${search}%`);
  }
  const whereSql = where.join(' AND ');

  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM assets WHERE ${whereSql}`).get(...params) as { n: number }
  ).n;
  const rows = db
    .prepare(`SELECT * FROM assets WHERE ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as AssetRow[];

  const tagMap = tagsFor(rows.map((r) => r.id));
  return { assets: rows.map((r) => toAsset(r, tagMap.get(r.id) ?? [])), total };
}

export function updateAsset(
  id: string,
  patch: { visibility?: 'public' | 'private'; altText?: string | null; filename?: string },
): Asset | null {
  const existing = getAsset(id);
  if (!existing) return null;
  getDb()
    .prepare('UPDATE assets SET visibility = ?, alt_text = ?, filename = ? WHERE id = ?')
    .run(
      patch.visibility ?? existing.visibility,
      patch.altText === undefined ? existing.altText : patch.altText,
      patch.filename ?? existing.filename,
      id,
    );
  return getAsset(id);
}

/** Soft-deletes the asset; returns its content hash if no live asset still references the blob. */
export function deleteAsset(id: string): { orphanedHash: string | null } | null {
  const db = getDb();
  const asset = getAsset(id);
  if (!asset) return null;
  db.prepare(`UPDATE assets SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(id);
  const stillUsed = db
    .prepare('SELECT COUNT(*) AS n FROM assets WHERE content_hash = ? AND deleted_at IS NULL')
    .get(asset.contentHash) as { n: number };
  return { orphanedHash: stillUsed.n === 0 ? asset.contentHash : null };
}

export function setTags(assetId: string, tags: string[], source: 'user' | 'ai'): void {
  const db = getDb();
  const insert = db.prepare(
    'INSERT OR IGNORE INTO asset_tags (asset_id, tag, source) VALUES (?, ?, ?)',
  );
  db.transaction(() => {
    db.prepare('DELETE FROM asset_tags WHERE asset_id = ? AND source = ?').run(assetId, source);
    for (const tag of tags) {
      const clean = tag.trim().toLowerCase().slice(0, 64);
      if (clean) insert.run(assetId, clean, source);
    }
  })();
}
