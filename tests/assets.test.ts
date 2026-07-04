import { describe, expect, it } from 'vitest';
import {
  createAsset,
  deleteAsset,
  getAsset,
  listAssets,
  setTags,
  updateAsset,
} from '@/lib/assets';
import { putBlob } from '@/lib/storage';
import { withTempDataDir } from './helpers';

withTempDataDir();

function makeAsset(name = 'photo.jpg', content = `content-${Math.random()}`) {
  const hash = putBlob(Buffer.from(content));
  return createAsset({
    filename: name,
    contentHash: hash,
    contentType: 'image/jpeg',
    sizeBytes: content.length,
    width: 100,
    height: 80,
  });
}

describe('asset repository', () => {
  it('creates and fetches assets', () => {
    const asset = makeAsset('hero.jpg');
    const fetched = getAsset(asset.id)!;
    expect(fetched.filename).toBe('hero.jpg');
    expect(fetched.visibility).toBe('public');
    expect(fetched.width).toBe(100);
  });

  it('lists with pagination and search by filename and tag', () => {
    const a = makeAsset('sunset-beach.jpg');
    makeAsset('invoice.pdf');
    setTags(a.id, ['vacation'], 'user');

    expect(listAssets({ search: 'sunset' }).assets.map((x) => x.id)).toContain(a.id);
    expect(listAssets({ search: 'vacation' }).assets.map((x) => x.id)).toContain(a.id);
    expect(listAssets({ search: 'nonexistent-xyz' }).total).toBe(0);

    const { assets, total } = listAssets({ limit: 1, offset: 0 });
    expect(assets.length).toBe(1);
    expect(total).toBeGreaterThanOrEqual(2);
  });

  it('updates visibility and alt text', () => {
    const asset = makeAsset();
    const updated = updateAsset(asset.id, { visibility: 'private', altText: 'a red square' })!;
    expect(updated.visibility).toBe('private');
    expect(updated.altText).toBe('a red square');
    // Explicit null clears alt text; undefined leaves it alone.
    expect(updateAsset(asset.id, { altText: null })!.altText).toBeNull();
    expect(updateAsset(asset.id, {})!.visibility).toBe('private');
  });

  it('keeps user and AI tags separate on replace', () => {
    const asset = makeAsset();
    setTags(asset.id, ['USER-Tag '], 'user');
    setTags(asset.id, ['machine'], 'ai');
    let tags = getAsset(asset.id)!.tags;
    expect(tags).toContainEqual({ tag: 'user-tag', source: 'user' });
    expect(tags).toContainEqual({ tag: 'machine', source: 'ai' });

    setTags(asset.id, ['replaced'], 'ai');
    tags = getAsset(asset.id)!.tags;
    expect(tags.filter((t) => t.source === 'ai')).toEqual([{ tag: 'replaced', source: 'ai' }]);
    expect(tags.filter((t) => t.source === 'user')).toEqual([{ tag: 'user-tag', source: 'user' }]);
  });

  it('soft-deletes and reports orphaned blobs only when unshared', () => {
    const shared = putBlob(Buffer.from('shared-bytes'));
    const a = createAsset({ filename: 'a.bin', contentHash: shared, contentType: 'application/octet-stream', sizeBytes: 12 });
    const b = createAsset({ filename: 'b.bin', contentHash: shared, contentType: 'application/octet-stream', sizeBytes: 12 });

    // First delete: blob still referenced by b.
    expect(deleteAsset(a.id)).toEqual({ orphanedHash: null });
    expect(getAsset(a.id)).toBeNull();
    // Second delete: blob now orphaned.
    expect(deleteAsset(b.id)).toEqual({ orphanedHash: shared });
    // Deleting a missing asset returns null.
    expect(deleteAsset('nonexistent00')).toBeNull();
  });
});
