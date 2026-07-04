import crypto from 'node:crypto';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * URL-safe random id (lowercase base36). 12 chars ≈ 62 bits of entropy,
 * generated with rejection sampling so every character is uniform.
 */
export function newId(length = 12): string {
  let out = '';
  while (out.length < length) {
    const bytes = crypto.randomBytes(length * 2);
    for (const b of bytes) {
      // Reject values that would bias the modulo (216 = 36 * 6).
      if (b < 216) out += ALPHABET[b % 36];
      if (out.length === length) break;
    }
  }
  return out;
}
