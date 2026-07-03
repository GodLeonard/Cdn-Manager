'use client';

import { useState } from 'react';
import { formatBytes } from '@/lib/format';

/**
 * Hand-rolled SVG charts following the dataviz method: thin marks with
 * rounded data-ends, hairline gridlines, one hue per chart, hover
 * tooltips where the mark is the hit target, and a legend + visible
 * values as the relief channel for low-contrast slots.
 *
 * Series colors are CSS variables (--chart-s1…s5) defined in
 * globals.css for both light and dark surfaces; the palette was
 * validated with the dataviz skill's six-checks script in both modes.
 */

export interface DayPoint {
  day: string; // YYYY-MM-DD
  value: number;
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? 10 * pow;
  const ticks: number[] = [];
  for (let t = 0; t <= max + step * 0.999; t += step) ticks.push(t);
  return ticks;
}

/** Single-series column chart: one hue, no legend (the title names the series). */
export function ColumnChart({
  title,
  points,
  slot,
  format,
}: {
  title: string;
  points: DayPoint[];
  slot: 1 | 2 | 3 | 4 | 5;
  format: 'number' | 'bytes';
}) {
  const formatValue = format === 'bytes' ? formatBytes : (n: number) => n.toLocaleString();
  const [hover, setHover] = useState<number | null>(null);

  const W = 640;
  const H = 220;
  const pad = { top: 12, right: 8, bottom: 24, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const max = Math.max(1, ...points.map((p) => p.value));
  const ticks = niceTicks(max);
  const yMax = ticks[ticks.length - 1];
  const y = (v: number) => pad.top + plotH * (1 - v / yMax);

  const band = plotW / Math.max(1, points.length);
  const barW = Math.min(24, Math.max(2, band - 2)); // ≤24px thick, 2px surface gap

  return (
    <div className="relative rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title}>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={y(t)}
              y2={y(t)}
              className="stroke-neutral-200 dark:stroke-neutral-800"
              strokeWidth={1}
            />
            <text
              x={pad.left - 6}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-neutral-400 text-[10px]"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {formatValue(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const cx = pad.left + band * i + band / 2;
          const h = (p.value / yMax) * plotH;
          const barTop = y(p.value);
          const r = Math.min(4, barW / 2, h); // rounded data-end, square baseline
          return (
            <g key={p.day}>
              {p.value > 0 && (
                <path
                  d={`M ${cx - barW / 2} ${pad.top + plotH}
                      L ${cx - barW / 2} ${barTop + r}
                      Q ${cx - barW / 2} ${barTop} ${cx - barW / 2 + r} ${barTop}
                      L ${cx + barW / 2 - r} ${barTop}
                      Q ${cx + barW / 2} ${barTop} ${cx + barW / 2} ${barTop + r}
                      L ${cx + barW / 2} ${pad.top + plotH} Z`}
                  fill={`var(--chart-s${slot})`}
                  opacity={hover === null || hover === i ? 1 : 0.55}
                />
              )}
              {/* hit target is the whole band, wider than the mark */}
              <rect
                x={pad.left + band * i}
                y={pad.top}
                width={band}
                height={plotH}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
              />
              {(i === 0 || i === points.length - 1 || (points.length > 14 && i % 7 === 0 && i < points.length - 3)) && (
                <text x={cx} y={H - 8} textAnchor="middle" className="fill-neutral-400 text-[10px]">
                  {p.day.slice(5)}
                </text>
              )}
            </g>
          );
        })}
        <line
          x1={pad.left}
          x2={W - pad.right}
          y1={pad.top + plotH}
          y2={pad.top + plotH}
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth={1}
        />
      </svg>
      {hover !== null && points[hover] && (
        <div className="pointer-events-none absolute left-1/2 top-10 z-10 -translate-x-1/2 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
          <span className="font-semibold">{formatValue(points[hover].value)}</span>
          <span className="ml-2 text-neutral-500">{points[hover].day}</span>
        </div>
      )}
    </div>
  );
}

const RESULT_LABELS: Record<string, string> = {
  HIT: 'Transform cache hit',
  REVALIDATED: '304 revalidated',
  ORIGINAL: 'Original served',
  MISS: 'Transform computed',
  DENIED: 'Denied / not found',
};

// Fixed slot assignment for the cache-result series (never cycled).
const RESULT_ORDER: { key: string; slot: number }[] = [
  { key: 'HIT', slot: 1 },
  { key: 'REVALIDATED', slot: 2 },
  { key: 'ORIGINAL', slot: 3 },
  { key: 'MISS', slot: 4 },
  { key: 'DENIED', slot: 5 },
];

/** Part-to-whole: horizontal stacked bar, 2px surface gaps, legend carries values. */
export function CacheBreakdown({ byResult }: { byResult: Record<string, number> }) {
  const rows = RESULT_ORDER.map((r) => ({ ...r, value: byResult[r.key] ?? 0 })).filter(
    (r) => r.value > 0,
  );
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <h3 className="mb-3 text-sm font-medium">Cache result breakdown</h3>
      {total === 0 ? (
        <p className="text-sm text-neutral-500">No delivery requests recorded yet.</p>
      ) : (
        <>
          <div className="flex h-6 w-full gap-[2px] overflow-hidden rounded">
            {rows.map((r) => (
              <div
                key={r.key}
                title={`${RESULT_LABELS[r.key]}: ${r.value.toLocaleString()}`}
                style={{ flexGrow: r.value, flexBasis: 0, background: `var(--chart-s${r.slot})` }}
              />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {rows.map((r) => (
              <li key={r.key} className="flex items-center gap-2">
                <span
                  className="inline-block h-3 w-3 rounded-sm"
                  style={{ background: `var(--chart-s${r.slot})` }}
                />
                <span className="text-neutral-600 dark:text-neutral-400">{RESULT_LABELS[r.key]}</span>
                <span className="font-medium" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {r.value.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
