import path from 'node:path';
import sharp from 'sharp';
import { createAsset, setTags, type Asset } from './assets';
import { maxUploadBytes } from './config';
import { hashBuffer, putBlob } from './storage';
import { TRANSFORMABLE_TYPES } from './transform';

export class UploadError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export interface UploadInput {
  file: File;
  visibility?: string | null;
  altText?: string | null;
  tags?: string | null; // comma-separated
}

/**
 * Shared by the HTTP API and the dashboard server action. Stores the blob,
 * probes image dimensions, and creates the asset row.
 */
export async function processUpload(input: UploadInput): Promise<Asset> {
  const { file } = input;
  if (file.size === 0) throw new UploadError('file is empty', 400);
  if (file.size > maxUploadBytes()) {
    throw new UploadError(`file exceeds maximum size of ${maxUploadBytes()} bytes`, 413);
  }

  const visibility = input.visibility ?? 'public';
  if (visibility !== 'public' && visibility !== 'private') {
    throw new UploadError("visibility must be 'public' or 'private'", 400);
  }

  const filename = sanitizeFilename(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());
  const contentType = file.type || 'application/octet-stream';

  let width: number | null = null;
  let height: number | null = null;
  if (TRANSFORMABLE_TYPES.has(contentType)) {
    try {
      const meta = await sharp(buffer).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      throw new UploadError(`file is not a valid ${contentType} image`, 400);
    }
  }

  const contentHash = putBlob(buffer);
  if (contentHash !== hashBuffer(buffer)) throw new Error('blob hash mismatch'); // defensive

  const asset = createAsset({
    filename,
    contentHash,
    contentType,
    sizeBytes: buffer.byteLength,
    width,
    height,
    visibility,
    altText: input.altText || null,
  });

  const tags = (input.tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tags.length > 0) setTags(asset.id, tags, 'user');

  return { ...asset, tags: tags.map((tag) => ({ tag: tag.toLowerCase(), source: 'user' as const })) };
}

/** Keeps the basename only and restricts to a safe character set. */
export function sanitizeFilename(name: string): string {
  const base = path.basename(name || 'file');
  const clean = base.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^[.-]+/, '');
  return (clean || 'file').slice(0, 128);
}
