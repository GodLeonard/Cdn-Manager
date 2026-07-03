import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAsset } from '@/lib/assets';
import { formatBytes } from '@/lib/format';
import { deliveryPath } from '@/lib/urls';
import { isAiEnabled } from '@/lib/ai';
import { TRANSFORMABLE_TYPES } from '@/lib/transform';
import { AssetTools } from './asset-tools';

export const dynamic = 'force-dynamic';

export default async function AssetDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const asset = getAsset(id);
  if (!asset) notFound();

  const url = deliveryPath(asset);
  const isImage = TRANSFORMABLE_TYPES.has(asset.contentType);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard" className="text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">
          ← Assets
        </Link>
        <h1 className="mt-1 break-all text-xl font-semibold">{asset.filename}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <div className="flex min-h-48 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            {isImage && asset.visibility === 'public' ? (
              // eslint-disable-next-line @next/next/no-img-element -- served by our own CDN route
              <img src={`${url}?w=640&fit=inside`} alt={asset.altText ?? asset.filename} className="max-h-80 max-w-full object-contain" />
            ) : (
              <span className="font-mono text-sm text-neutral-400">
                {asset.visibility === 'private' ? 'private asset — preview via signed URL' : asset.contentType}
              </span>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-neutral-200 p-4 text-sm dark:border-neutral-800">
            <dt className="text-neutral-500">ID</dt>
            <dd className="font-mono">{asset.id}</dd>
            <dt className="text-neutral-500">Type</dt>
            <dd>{asset.contentType}</dd>
            <dt className="text-neutral-500">Size</dt>
            <dd>{formatBytes(asset.sizeBytes)}</dd>
            {asset.width && asset.height && (
              <>
                <dt className="text-neutral-500">Dimensions</dt>
                <dd>
                  {asset.width} × {asset.height}
                </dd>
              </>
            )}
            <dt className="text-neutral-500">SHA-256</dt>
            <dd className="truncate font-mono" title={asset.contentHash}>
              {asset.contentHash.slice(0, 16)}…
            </dd>
            <dt className="text-neutral-500">Uploaded</dt>
            <dd>{asset.createdAt.replace('T', ' ').slice(0, 19)} UTC</dd>
            <dt className="text-neutral-500">Delivery URL</dt>
            <dd className="break-all font-mono text-xs">{url}</dd>
            {asset.tags.length > 0 && (
              <>
                <dt className="text-neutral-500">Tags</dt>
                <dd className="flex flex-wrap gap-1">
                  {asset.tags.map((t) => (
                    <span
                      key={t.tag}
                      className={`rounded px-1.5 py-0.5 text-xs ${
                        t.source === 'ai'
                          ? 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300'
                          : 'bg-neutral-100 dark:bg-neutral-800'
                      }`}
                      title={t.source === 'ai' ? 'AI-generated' : 'user tag'}
                    >
                      {t.tag}
                    </span>
                  ))}
                </dd>
              </>
            )}
          </dl>
        </div>

        <AssetTools
          asset={{
            id: asset.id,
            filename: asset.filename,
            contentType: asset.contentType,
            visibility: asset.visibility,
            altText: asset.altText,
            tags: asset.tags,
            url,
            isImage,
            aiEnabled: isAiEnabled(),
          }}
        />
      </div>
    </div>
  );
}
