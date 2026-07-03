import Link from 'next/link';
import { getAnalyticsSummary } from '@/lib/analytics';
import { formatBytes } from '@/lib/format';
import { CacheBreakdown, ColumnChart, StatTile, type DayPoint } from './charts';

export const dynamic = 'force-dynamic';

const RANGES = [7, 30, 90] as const;

export default async function AnalyticsPage(props: {
  searchParams: Promise<{ days?: string }>;
}) {
  const { days: daysParam } = await props.searchParams;
  const days = (RANGES as readonly number[]).includes(Number(daysParam)) ? Number(daysParam) : 30;
  const summary = getAnalyticsSummary(days);

  const requestSeries = fillDays(days, summary.daily.map((d) => ({ day: d.day, value: d.requests })));
  const bytesSeries = fillDays(days, summary.daily.map((d) => ({ day: d.day, value: d.bytesSent })));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Analytics</h1>
        {/* Date range first; presets scope everything below. */}
        <nav className="flex gap-1 text-sm">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/dashboard/analytics?days=${r}`}
              className={`rounded-md px-3 py-1.5 ${
                r === days
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900'
              }`}
            >
              Last {r} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Requests" value={summary.totalRequests.toLocaleString()} hint={`last ${days} days`} />
        <StatTile label="Bandwidth served" value={formatBytes(summary.totalBytesSent)} hint={`last ${days} days`} />
        <StatTile
          label="Cache hit ratio"
          value={summary.cacheHitRatio === null ? '—' : `${Math.round(summary.cacheHitRatio * 100)}%`}
          hint="hits + 304s vs computed transforms"
        />
        <StatTile
          label="304 revalidations"
          value={(summary.byCacheResult.REVALIDATED ?? 0).toLocaleString()}
          hint="conditional requests answered without a body"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ColumnChart title="Requests per day" points={requestSeries} slot={1} format="number" />
        <ColumnChart title="Bandwidth per day" points={bytesSeries} slot={2} format="bytes" />
      </div>

      <CacheBreakdown byResult={summary.byCacheResult} />

      <section className="rounded-lg border border-neutral-200 dark:border-neutral-800">
        <h3 className="border-b border-neutral-200 px-4 py-3 text-sm font-medium dark:border-neutral-800">
          Top assets
        </h3>
        {summary.topAssets.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-neutral-500">No asset requests yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr className="border-b border-neutral-200 dark:border-neutral-800">
                <th className="px-4 py-2">Asset</th>
                <th className="px-4 py-2 text-right">Requests</th>
                <th className="px-4 py-2 text-right">Bandwidth</th>
              </tr>
            </thead>
            <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
              {summary.topAssets.map((a) => (
                <tr key={a.assetId} className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                  <td className="px-4 py-2">
                    {a.filename ? (
                      <Link href={`/dashboard/assets/${a.assetId}`} className="hover:underline">
                        {a.filename}
                      </Link>
                    ) : (
                      <span className="font-mono text-xs text-neutral-500">{a.assetId} (deleted)</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">{a.requests.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right">{formatBytes(a.bytesSent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

/** Fills missing days with zeros so the x-axis is a continuous calendar range. */
function fillDays(days: number, sparse: DayPoint[]): DayPoint[] {
  const map = new Map(sparse.map((p) => [p.day, p.value]));
  const out: DayPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, value: map.get(key) ?? 0 });
  }
  return out;
}
