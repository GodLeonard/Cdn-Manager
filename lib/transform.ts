import sharp from 'sharp';
import { readTransformCache, writeTransformCache } from './storage';

/**
 * On-the-fly image transforms, keyed by a deterministic variant string so
 * each unique (blob, params) pair is computed once and then served from
 * the on-disk transform cache.
 */

export const TRANSFORMABLE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/tiff',
]);

const OUTPUT_FORMATS = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
} as const;

export type OutputFormat = keyof typeof OUTPUT_FORMATS;

export interface TransformParams {
  width?: number;
  height?: number;
  format?: OutputFormat;
  quality?: number;
  fit: 'cover' | 'contain' | 'inside';
}

const MAX_DIMENSION = 4096;

export class TransformParamError extends Error {}

/**
 * Parses `w`, `h`, `format`, `q`, `fit` query params. Returns null when no
 * transform params are present (original should be served as-is). Throws
 * TransformParamError on malformed values so callers can return 400
 * instead of silently serving the wrong bytes.
 */
export function parseTransformParams(query: URLSearchParams): TransformParams | null {
  const w = query.get('w');
  const h = query.get('h');
  const format = query.get('format');
  const q = query.get('q');
  const fit = query.get('fit');
  if (w === null && h === null && format === null && q === null && fit === null) return null;

  const params: TransformParams = { fit: 'cover' };

  const dim = (raw: string | null, name: string): number | undefined => {
    if (raw === null) return undefined;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > MAX_DIMENSION) {
      throw new TransformParamError(`${name} must be an integer between 1 and ${MAX_DIMENSION}`);
    }
    return n;
  };
  params.width = dim(w, 'w');
  params.height = dim(h, 'h');

  if (format !== null) {
    if (!(format in OUTPUT_FORMATS)) {
      throw new TransformParamError(`format must be one of: ${Object.keys(OUTPUT_FORMATS).join(', ')}`);
    }
    params.format = format as OutputFormat;
  }

  if (q !== null) {
    const n = Number(q);
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      throw new TransformParamError('q must be an integer between 1 and 100');
    }
    params.quality = n;
  }

  if (fit !== null) {
    if (fit !== 'cover' && fit !== 'contain' && fit !== 'inside') {
      throw new TransformParamError('fit must be one of: cover, contain, inside');
    }
    params.fit = fit;
  }

  return params;
}

/** Deterministic cache key, e.g. `w320.h240.q80.cover.webp`. */
export function variantKey(params: TransformParams): string {
  const parts: string[] = [];
  if (params.width) parts.push(`w${params.width}`);
  if (params.height) parts.push(`h${params.height}`);
  if (params.quality) parts.push(`q${params.quality}`);
  parts.push(params.fit);
  parts.push(params.format ?? 'orig');
  return parts.join('.');
}

export interface TransformResult {
  buffer: Buffer;
  contentType: string;
  cacheStatus: 'HIT' | 'MISS';
}

export async function transformImage(
  contentHash: string,
  source: Buffer,
  sourceType: string,
  params: TransformParams,
): Promise<TransformResult> {
  const key = variantKey(params);
  const cached = readTransformCache(contentHash, key);
  const contentType = params.format ? OUTPUT_FORMATS[params.format] : sourceType;
  if (cached) return { buffer: cached, contentType, cacheStatus: 'HIT' };

  let pipeline = sharp(source, { animated: sourceType === 'image/gif' });
  if (params.width || params.height) {
    pipeline = pipeline.resize({
      width: params.width,
      height: params.height,
      fit: params.fit,
      withoutEnlargement: true,
    });
  }
  if (params.format) {
    pipeline = pipeline.toFormat(params.format, { quality: params.quality ?? 80 });
  } else if (params.quality) {
    // Re-encode in the source format at the requested quality.
    const fmt = sourceType.replace('image/', '');
    if (fmt === 'jpeg' || fmt === 'png' || fmt === 'webp' || fmt === 'avif') {
      pipeline = pipeline.toFormat(fmt, { quality: params.quality });
    }
  }

  const buffer = await pipeline.toBuffer();
  writeTransformCache(contentHash, key, buffer);
  return { buffer, contentType, cacheStatus: 'MISS' };
}
