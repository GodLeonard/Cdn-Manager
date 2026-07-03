import Link from 'next/link';
import { listAssets } from '@/lib/assets';
import { deliveryPath } from '@/lib/urls';
import { formatBytes } from '@/lib/format';
import { UploadForm } from './upload-form';

export const dynamic = 'force-dynamic';

export default async function AssetsPage(props: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const { search = '', page = '1' } = await props.searchParams;
  const pageNum = Math.max(1, Number(page) || 1);
  const limit = 24;
  const { assets, total } = listAssets({ limit, offset: (pageNum - 1) * limit, search: search || undefined });
  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">Assets</h1>
        <span className="text-sm text-neutral-500">{total} total</span>
      </div>

      <UploadForm />

      <form className="flex gap-2" action="/dashboard">
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by filename or tag…"
          className="w-72 rounded-md border border-neutral-300 bg-transparent px-3 py-1.5 text-sm dark:border-neutral-700"
        />
        <button className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700">
          Search
        </button>
      </form>

      {assets.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">
          {search ? 'No assets match your search.' : 'No assets yet — upload one above.'}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Link
                href={`/dashboard/assets/${asset.id}`}
                className="block overflow-hidden rounded-lg border border-neutral-200 transition hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
              >
                <div className="flex h-32 items-center justify-center bg-neutral-50 dark:bg-neutral-900">
                  {asset.contentType.startsWith('image/') && asset.visibility === 'public' ? (
                    // eslint-disable-next-line @next/next/no-img-element -- served by our own CDN route with its own transform pipeline
                    <img
                      src={`${deliveryPath(asset)}?w=320&h=256&fit=inside`}
                      alt={asset.altText ?? asset.filename}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="font-mono text-xs text-neutral-400">{asset.contentType}</span>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-medium">{asset.filename}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                    {formatBytes(asset.sizeBytes)}
                    {asset.visibility === 'private' && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        private
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex justify-center gap-2 text-sm">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/dashboard?${new URLSearchParams({ ...(search && { search }), page: String(p) })}`}
              className={`rounded px-2.5 py-1 ${
                p === pageNum
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900'
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
