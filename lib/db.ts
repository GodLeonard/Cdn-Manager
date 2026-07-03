import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { dbPath } from './config';

/**
 * Versioned migrations applied via PRAGMA user_version. Each entry runs in
 * a transaction; adding a new migration to the end of the list upgrades
 * existing databases in place.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE assets (
    id           TEXT PRIMARY KEY,
    filename     TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    content_type TEXT NOT NULL,
    size_bytes   INTEGER NOT NULL,
    width        INTEGER,
    height       INTEGER,
    visibility   TEXT NOT NULL DEFAULT 'public'
                 CHECK (visibility IN ('public', 'private')),
    alt_text     TEXT,
    created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    deleted_at   TEXT
  );
  CREATE INDEX idx_assets_content_hash ON assets(content_hash);
  CREATE INDEX idx_assets_created_at ON assets(created_at);

  CREATE TABLE asset_tags (
    asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    tag      TEXT NOT NULL,
    source   TEXT NOT NULL DEFAULT 'user' CHECK (source IN ('user', 'ai')),
    PRIMARY KEY (asset_id, tag)
  );

  CREATE TABLE api_keys (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    key_hash     TEXT NOT NULL UNIQUE,
    prefix       TEXT NOT NULL,
    scopes       TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    last_used_at TEXT,
    revoked_at   TEXT
  );

  CREATE TABLE request_logs (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id     TEXT,
    path         TEXT NOT NULL,
    status       INTEGER NOT NULL,
    bytes_sent   INTEGER NOT NULL DEFAULT 0,
    cache_result TEXT NOT NULL,
    transform    TEXT,
    ts           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX idx_request_logs_ts ON request_logs(ts);
  CREATE INDEX idx_request_logs_asset_id ON request_logs(asset_id);
  `,
];

let db: Database.Database | null = null;
let dbFile: string | null = null;

export function getDb(): Database.Database {
  const file = dbPath();
  // Re-open when the configured path changes (used by tests).
  if (db && dbFile === file) return db;
  db?.close();

  fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  migrate(db);
  dbFile = file;
  return db;
}

function migrate(database: Database.Database): void {
  const current = database.pragma('user_version', { simple: true }) as number;
  for (let v = current; v < MIGRATIONS.length; v++) {
    database.transaction(() => {
      database.exec(MIGRATIONS[v]);
      database.pragma(`user_version = ${v + 1}`);
    })();
  }
}

export function closeDb(): void {
  db?.close();
  db = null;
  dbFile = null;
}
