import { getDb } from './db';

export type CacheResult = 'HIT' | 'MISS' | 'REVALIDATED' | 'ORIGINAL' | 'DENIED';

export interface RequestLogEntry {
  assetId: string | null;
  path: string;
  status: number;
  bytesSent: number;
  cacheResult: CacheResult;
  transform?: string | null;
}

export function logRequest(entry: RequestLogEntry): void {
  getDb()
    .prepare(
      `INSERT INTO request_logs (asset_id, path, status, bytes_sent, cache_result, transform)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      entry.assetId,
      entry.path,
      entry.status,
      entry.bytesSent,
      entry.cacheResult,
      entry.transform ?? null,
    );
}

export interface DailyStat {
  day: string;
  requests: number;
  bytesSent: number;
}

export interface AnalyticsSummary {
  totalRequests: number;
  totalBytesSent: number;
  cacheHitRatio: number | null;
  byCacheResult: Record<string, number>;
  daily: DailyStat[];
  topAssets: { assetId: string; filename: string | null; requests: number; bytesSent: number }[];
}

export function getAnalyticsSummary(days = 30): AnalyticsSummary {
  const db = getDb();
  const since = `-${days} days`;

  const totals = db
    .prepare(
      `SELECT COUNT(*) AS requests, COALESCE(SUM(bytes_sent), 0) AS bytes
       FROM request_logs WHERE ts >= datetime('now', ?)`,
    )
    .get(since) as { requests: number; bytes: number };

  const byResult = db
    .prepare(
      `SELECT cache_result, COUNT(*) AS n FROM request_logs
       WHERE ts >= datetime('now', ?) GROUP BY cache_result`,
    )
    .all(since) as { cache_result: string; n: number }[];
  const byCacheResult: Record<string, number> = {};
  for (const row of byResult) byCacheResult[row.cache_result] = row.n;

  // Hit ratio counts 304s and transform-cache hits as hits; only
  // requests that had to do real work (MISS) count against it.
  const hits = (byCacheResult.HIT ?? 0) + (byCacheResult.REVALIDATED ?? 0);
  const misses = byCacheResult.MISS ?? 0;
  const cacheHitRatio = hits + misses > 0 ? hits / (hits + misses) : null;

  const daily = db
    .prepare(
      `SELECT date(ts) AS day, COUNT(*) AS requests, COALESCE(SUM(bytes_sent), 0) AS bytesSent
       FROM request_logs WHERE ts >= datetime('now', ?)
       GROUP BY date(ts) ORDER BY day`,
    )
    .all(since) as DailyStat[];

  const topAssets = db
    .prepare(
      `SELECT l.asset_id AS assetId, a.filename AS filename,
              COUNT(*) AS requests, COALESCE(SUM(l.bytes_sent), 0) AS bytesSent
       FROM request_logs l LEFT JOIN assets a ON a.id = l.asset_id
       WHERE l.ts >= datetime('now', ?) AND l.asset_id IS NOT NULL
       GROUP BY l.asset_id ORDER BY requests DESC LIMIT 10`,
    )
    .all(since) as AnalyticsSummary['topAssets'];

  return {
    totalRequests: totals.requests,
    totalBytesSent: totals.bytes,
    cacheHitRatio,
    byCacheResult,
    daily,
    topAssets,
  };
}
