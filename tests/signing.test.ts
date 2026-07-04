import { describe, expect, it } from 'vitest';
import { buildSignedUrl, canonicalPath, signPath, verifySignedPath } from '@/lib/signing';
import { withTempDataDir } from './helpers';

withTempDataDir();

const NOW = 1_800_000_000;

describe('signed URLs', () => {
  it('verifies a valid token', () => {
    const token = signPath('/cdn/abc/file.jpg', NOW + 60);
    expect(verifySignedPath('/cdn/abc/file.jpg', token, NOW)).toBe('ok');
  });

  it('rejects expired tokens', () => {
    const token = signPath('/cdn/abc/file.jpg', NOW - 1);
    expect(verifySignedPath('/cdn/abc/file.jpg', token, NOW)).toBe('expired');
  });

  it('rejects tampered tokens and paths', () => {
    const token = signPath('/cdn/abc/file.jpg', NOW + 60);
    expect(verifySignedPath('/cdn/abc/other.jpg', token, NOW)).toBe('invalid');
    expect(verifySignedPath('/cdn/abc/file.jpg', `${token}ff`, NOW)).toBe('invalid');
    expect(verifySignedPath('/cdn/abc/file.jpg', 'garbage', NOW)).toBe('invalid');
    // Tampering with the embedded expiry must also fail.
    const [, mac] = token.split('.');
    expect(verifySignedPath('/cdn/abc/file.jpg', `${NOW + 9999}.${mac}`, NOW)).toBe('invalid');
  });

  it('canonicalizes params in sorted order, excluding sig', () => {
    expect(canonicalPath('/cdn/a/b.jpg', { w: '100', format: 'webp', sig: 'x' })).toBe(
      '/cdn/a/b.jpg?format=webp&w=100',
    );
    expect(canonicalPath('/cdn/a/b.jpg', {})).toBe('/cdn/a/b.jpg');
  });

  it('binds signatures to transform params', () => {
    const url = buildSignedUrl('/cdn/a/b.jpg', { w: '100' }, 60, NOW);
    const parsed = new URL(`http://x${url}`);
    const sig = parsed.searchParams.get('sig')!;
    // Valid for the signed canonical path...
    expect(verifySignedPath(canonicalPath('/cdn/a/b.jpg', { w: '100' }), sig, NOW)).toBe('ok');
    // ...but not for different params.
    expect(verifySignedPath(canonicalPath('/cdn/a/b.jpg', { w: '999' }), sig, NOW)).toBe('invalid');
  });
});
