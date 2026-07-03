import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { hashBuffer, putBlob } from '@/lib/storage';
import {
  parseTransformParams,
  TransformParamError,
  transformImage,
  variantKey,
} from '@/lib/transform';
import { testImage, withTempDataDir } from './helpers';

withTempDataDir();

function params(qs: string) {
  return parseTransformParams(new URLSearchParams(qs));
}

describe('parseTransformParams', () => {
  it('returns null when no transform params present', () => {
    expect(params('')).toBeNull();
    expect(params('sig=abc&foo=bar')).toBeNull();
  });

  it('parses valid params', () => {
    expect(params('w=320&h=240&format=webp&q=75&fit=inside')).toEqual({
      width: 320,
      height: 240,
      format: 'webp',
      quality: 75,
      fit: 'inside',
    });
  });

  it('rejects invalid values', () => {
    expect(() => params('w=0')).toThrow(TransformParamError);
    expect(() => params('w=99999')).toThrow(TransformParamError);
    expect(() => params('w=abc')).toThrow(TransformParamError);
    expect(() => params('q=101')).toThrow(TransformParamError);
    expect(() => params('format=bmp')).toThrow(TransformParamError);
    expect(() => params('fit=stretch')).toThrow(TransformParamError);
  });
});

describe('variantKey', () => {
  it('is deterministic and readable', () => {
    expect(variantKey(params('w=100&format=webp&q=80')!)).toBe('w100.q80.cover.webp');
    expect(variantKey(params('h=50')!)).toBe('h50.cover.orig');
  });
});

describe('transformImage', () => {
  it('resizes, converts format, and caches', async () => {
    const source = await testImage();
    const hash = putBlob(source);
    const p = params('w=32&format=webp')!;

    const first = await transformImage(hash, source, 'image/png', p);
    expect(first.cacheStatus).toBe('MISS');
    expect(first.contentType).toBe('image/webp');
    const meta = await sharp(first.buffer).metadata();
    expect(meta.format).toBe('webp');
    expect(meta.width).toBe(32);

    const second = await transformImage(hash, source, 'image/png', p);
    expect(second.cacheStatus).toBe('HIT');
    expect(second.buffer.equals(first.buffer)).toBe(true);
  });

  it('never enlarges beyond the source', async () => {
    const source = await testImage(); // 64x48
    const hash = hashBuffer(source);
    const result = await transformImage(hash, source, 'image/png', params('w=4000')!);
    const meta = await sharp(result.buffer).metadata();
    expect(meta.width).toBe(64);
  });
});
