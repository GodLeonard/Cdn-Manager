import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  blobSize,
  deleteBlob,
  getBlobPath,
  hashBuffer,
  purgeTransformCache,
  putBlob,
  readBlob,
  readTransformCache,
  writeTransformCache,
} from '@/lib/storage';
import { withTempDataDir } from './helpers';

withTempDataDir();

describe('blob store', () => {
  it('stores and reads content by hash', () => {
    const data = Buffer.from('hello cdn');
    const hash = putBlob(data);
    expect(hash).toBe(hashBuffer(data));
    expect(readBlob(hash)?.toString()).toBe('hello cdn');
    expect(blobSize(hash)).toBe(data.byteLength);
  });

  it('deduplicates identical content', () => {
    const data = Buffer.from('same bytes');
    const h1 = putBlob(data);
    const h2 = putBlob(Buffer.from('same bytes'));
    expect(h1).toBe(h2);
    const p = getBlobPath(h1)!;
    expect(fs.existsSync(p)).toBe(true);
  });

  it('rejects malformed hashes to prevent path traversal', () => {
    expect(() => getBlobPath('../../etc/passwd')).toThrow();
    expect(() => purgeTransformCache('not-a-hash')).toThrow();
  });

  it('deletes blobs', () => {
    const hash = putBlob(Buffer.from('to delete'));
    deleteBlob(hash);
    expect(readBlob(hash)).toBeNull();
  });
});

describe('transform cache', () => {
  it('round-trips variants and purges them', () => {
    const hash = putBlob(Buffer.from('an image'));
    expect(readTransformCache(hash, 'w100.cover.webp')).toBeNull();
    writeTransformCache(hash, 'w100.cover.webp', Buffer.from('variant-1'));
    writeTransformCache(hash, 'w200.cover.webp', Buffer.from('variant-2'));
    expect(readTransformCache(hash, 'w100.cover.webp')?.toString()).toBe('variant-1');

    expect(purgeTransformCache(hash)).toBe(2);
    expect(readTransformCache(hash, 'w100.cover.webp')).toBeNull();
    expect(purgeTransformCache(hash)).toBe(0);
  });

  it('rejects unsafe variant keys', () => {
    const hash = hashBuffer(Buffer.from('x'));
    expect(() => writeTransformCache(hash, '../escape', Buffer.from('x'))).toThrow();
  });
});
