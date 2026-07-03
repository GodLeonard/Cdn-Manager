'use server';

import { revalidatePath } from 'next/cache';
import { AiError, suggestImageMetadata } from '@/lib/ai';
import { deleteAsset, getAsset, setTags, updateAsset } from '@/lib/assets';
import { createApiKey, revokeApiKey, type Scope } from '@/lib/apiKeys';
import { buildSignedUrl } from '@/lib/signing';
import { deleteBlob, purgeTransformCache, readBlob } from '@/lib/storage';
import { processUpload, UploadError } from '@/lib/upload';
import { deliveryPath } from '@/lib/urls';

/**
 * Server actions used by the dashboard UI. The dashboard is a trusted,
 * same-origin admin surface (deploy it behind your own auth or the
 * DASHBOARD_PASSWORD proxy); the HTTP API under /api/v1 is the
 * key-authenticated surface for programmatic access.
 */

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

export async function uploadAssetAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Choose a file to upload.' };
  }
  try {
    await processUpload({
      file,
      visibility: str(formData.get('visibility')),
      altText: str(formData.get('alt_text')),
      tags: str(formData.get('tags')),
    });
  } catch (err) {
    if (err instanceof UploadError) return { ok: false, error: err.message };
    throw err;
  }
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function deleteAssetAction(id: string): Promise<ActionResult> {
  const result = deleteAsset(id);
  if (!result) return { ok: false, error: 'Asset not found.' };
  if (result.orphanedHash) {
    purgeTransformCache(result.orphanedHash);
    deleteBlob(result.orphanedHash);
  }
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function updateAssetAction(
  id: string,
  patch: { visibility?: 'public' | 'private'; altText?: string | null; tags?: string[] },
): Promise<ActionResult> {
  const asset = updateAsset(id, { visibility: patch.visibility, altText: patch.altText });
  if (!asset) return { ok: false, error: 'Asset not found.' };
  if (patch.tags) setTags(id, patch.tags, 'user');
  revalidatePath(`/dashboard/assets/${id}`);
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function purgeAssetAction(id: string): Promise<ActionResult<{ purged: number }>> {
  const asset = getAsset(id);
  if (!asset) return { ok: false, error: 'Asset not found.' };
  const purged = purgeTransformCache(asset.contentHash);
  return { ok: true, data: { purged } };
}

export async function signUrlAction(
  id: string,
  ttlSeconds: number,
  transform: Record<string, string>,
): Promise<ActionResult<{ url: string }>> {
  const asset = getAsset(id);
  if (!asset) return { ok: false, error: 'Asset not found.' };
  const ttl = Math.min(Math.max(Math.trunc(ttlSeconds) || 3600, 1), 7 * 24 * 3600);
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(transform)) {
    if (['w', 'h', 'format', 'q', 'fit'].includes(k) && v) params[k] = v;
  }
  return { ok: true, data: { url: buildSignedUrl(deliveryPath(asset), params, ttl) } };
}

export async function aiTagAction(
  id: string,
): Promise<ActionResult<{ tags: string[]; altText: string }>> {
  const asset = getAsset(id);
  if (!asset) return { ok: false, error: 'Asset not found.' };
  const blob = readBlob(asset.contentHash);
  if (!blob) return { ok: false, error: 'Asset blob is missing from storage.' };

  try {
    const suggestion = await suggestImageMetadata(blob, asset.contentType, asset.filename);
    setTags(id, suggestion.tags, 'ai');
    if (!asset.altText && suggestion.altText) {
      updateAsset(id, { altText: suggestion.altText });
    }
    revalidatePath(`/dashboard/assets/${id}`);
    return { ok: true, data: { tags: suggestion.tags, altText: suggestion.altText } };
  } catch (err) {
    if (err instanceof AiError) return { ok: false, error: err.message };
    throw err;
  }
}

export async function createApiKeyAction(
  _prev: ActionResult<{ secret: string; name: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ secret: string; name: string }>> {
  const name = (str(formData.get('name')) ?? '').trim();
  if (!name) return { ok: false, error: 'Give the key a name.' };
  const scopes = (['read', 'write', 'admin'] as Scope[]).filter(
    (s) => formData.get(`scope_${s}`) === 'on',
  );
  if (scopes.length === 0) return { ok: false, error: 'Select at least one scope.' };
  const { secret } = createApiKey(name, scopes);
  revalidatePath('/dashboard/keys');
  return { ok: true, data: { secret, name } };
}

export async function revokeApiKeyAction(id: string): Promise<ActionResult> {
  if (!revokeApiKey(id)) return { ok: false, error: 'Key not found or already revoked.' };
  revalidatePath('/dashboard/keys');
  return { ok: true };
}

function str(v: FormDataEntryValue | null): string | null {
  return typeof v === 'string' ? v : null;
}
