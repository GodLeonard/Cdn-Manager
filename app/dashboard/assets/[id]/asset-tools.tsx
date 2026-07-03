'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  aiTagAction,
  deleteAssetAction,
  purgeAssetAction,
  signUrlAction,
  updateAssetAction,
} from '../../actions';

interface AssetView {
  id: string;
  filename: string;
  contentType: string;
  visibility: 'public' | 'private';
  altText: string | null;
  tags: { tag: string; source: 'user' | 'ai' }[];
  url: string;
  isImage: boolean;
  aiEnabled: boolean;
}

export function AssetTools({ asset }: { asset: AssetView }) {
  return (
    <div className="flex flex-col gap-6">
      {asset.isImage && <TransformPlayground asset={asset} />}
      {asset.isImage && <AiTagging asset={asset} />}
      <SignedUrlTool asset={asset} />
      <MetadataEditor asset={asset} />
      <DangerZone asset={asset} />
    </div>
  );
}

function AiTagging({ asset }: { asset: AssetView }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Section title="AI tagging">
      {asset.aiEnabled ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <button
              className={buttonCls}
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  setError(null);
                  setMessage(null);
                  const result = await aiTagAction(asset.id);
                  if (result.ok && result.data) {
                    setMessage(
                      `Added ${result.data.tags.length} tag(s)${result.data.altText ? ' and alt text' : ''}.`,
                    );
                    router.refresh();
                  } else {
                    setError(result.error ?? 'AI tagging failed.');
                  }
                })
              }
            >
              {pending ? 'Analyzing…' : 'Generate tags & alt text'}
            </button>
            {message && <span className="text-sm text-emerald-600 dark:text-emerald-400">{message}</span>}
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <p className="text-xs text-neutral-500">
            Uses the Claude API to suggest searchable tags and accessible alt text. AI tags appear in
            violet and are kept separate from your own.
          </p>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">
          Set <code className="font-mono">ANTHROPIC_API_KEY</code> in the server environment to enable
          AI-generated tags and alt text. Everything else works without it.
        </p>
      )}
    </Section>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
        {title}
      </h2>
      {children}
    </section>
  );
}

const inputCls =
  'rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 text-sm dark:border-neutral-700';
const buttonCls =
  'rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900';

/** Live preview of the ?w/h/format/q/fit delivery params. */
function TransformPlayground({ asset }: { asset: AssetView }) {
  const [w, setW] = useState('480');
  const [format, setFormat] = useState('webp');
  const [q, setQ] = useState('80');
  const [fit, setFit] = useState('cover');

  const params = new URLSearchParams();
  if (w) params.set('w', w);
  if (format) params.set('format', format);
  if (q) params.set('q', q);
  if (fit !== 'cover') params.set('fit', fit);
  const previewUrl = `${asset.url}?${params.toString()}`;

  return (
    <Section title="Transform playground">
      <div className="mb-3 flex flex-wrap gap-3 text-sm">
        <label className="flex items-center gap-2">
          w <input value={w} onChange={(e) => setW(e.target.value)} className={`w-20 ${inputCls}`} />
        </label>
        <label className="flex items-center gap-2">
          format
          <select value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>
            <option value="">original</option>
            <option>webp</option>
            <option>avif</option>
            <option>jpeg</option>
            <option>png</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          q <input value={q} onChange={(e) => setQ(e.target.value)} className={`w-16 ${inputCls}`} />
        </label>
        <label className="flex items-center gap-2">
          fit
          <select value={fit} onChange={(e) => setFit(e.target.value)} className={inputCls}>
            <option>cover</option>
            <option>contain</option>
            <option>inside</option>
          </select>
        </label>
      </div>
      {asset.visibility === 'public' ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- previews our own transform pipeline */}
          <img src={previewUrl} alt="transform preview" className="max-h-64 rounded border border-neutral-200 dark:border-neutral-800" />
          <code className="mt-2 block break-all rounded bg-neutral-100 p-2 text-xs dark:bg-neutral-900">
            {previewUrl}
          </code>
        </>
      ) : (
        <p className="text-sm text-neutral-500">
          Private asset — generate a signed URL below to preview transforms.
        </p>
      )}
    </Section>
  );
}

function SignedUrlTool({ asset }: { asset: AssetView }) {
  const [ttl, setTtl] = useState('3600');
  const [url, setUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Section title="Signed URL">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          TTL (seconds)
          <input value={ttl} onChange={(e) => setTtl(e.target.value)} className={`w-24 ${inputCls}`} />
        </label>
        <button
          className={buttonCls}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await signUrlAction(asset.id, Number(ttl), {});
              if (result.ok && result.data) {
                setUrl(result.data.url);
                setCopied(false);
              }
            })
          }
        >
          {pending ? 'Signing…' : 'Generate'}
        </button>
      </div>
      {url && (
        <div className="mt-3 flex items-start gap-2">
          <code className="block flex-1 break-all rounded bg-neutral-100 p-2 text-xs dark:bg-neutral-900">
            {url}
          </code>
          <button
            className={buttonCls}
            onClick={async () => {
              await navigator.clipboard.writeText(new URL(url, location.origin).toString());
              setCopied(true);
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
    </Section>
  );
}

function MetadataEditor({ asset }: { asset: AssetView }) {
  const router = useRouter();
  const [visibility, setVisibility] = useState(asset.visibility);
  const [altText, setAltText] = useState(asset.altText ?? '');
  const [tags, setTags] = useState(asset.tags.filter((t) => t.source === 'user').map((t) => t.tag).join(', '));
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  return (
    <Section title="Metadata">
      <div className="flex flex-col gap-3 text-sm">
        <label className="flex items-center gap-2">
          Visibility
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
            className={inputCls}
          >
            <option value="public">public</option>
            <option value="private">private</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-neutral-500">Alt text</span>
          <input value={altText} onChange={(e) => setAltText(e.target.value)} className={inputCls} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-neutral-500">Tags (comma-separated)</span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} />
        </label>
        <div>
          <button
            className={buttonCls}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await updateAssetAction(asset.id, {
                  visibility,
                  altText: altText || null,
                  tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
                });
                if (result.ok) {
                  setSaved(true);
                  router.refresh();
                }
              })
            }
          >
            {pending ? 'Saving…' : saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>
    </Section>
  );
}

function DangerZone({ asset }: { asset: AssetView }) {
  const router = useRouter();
  const [purgeMsg, setPurgeMsg] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Section title="Cache & lifecycle">
      <div className="flex flex-wrap items-center gap-3">
        <button
          className={buttonCls}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await purgeAssetAction(asset.id);
              if (result.ok && result.data) setPurgeMsg(`Purged ${result.data.purged} cached variant(s).`);
            })
          }
        >
          Purge transform cache
        </button>
        <button
          className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
          disabled={pending}
          onClick={() => {
            if (!confirm(`Delete ${asset.filename}? This cannot be undone.`)) return;
            startTransition(async () => {
              const result = await deleteAssetAction(asset.id);
              if (result.ok) router.push('/dashboard');
            });
          }}
        >
          Delete asset
        </button>
        {purgeMsg && <span className="text-sm text-neutral-500">{purgeMsg}</span>}
      </div>
    </Section>
  );
}
