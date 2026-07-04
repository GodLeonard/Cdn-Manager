import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, evictIdleBuckets, resetRateLimiter } from '@/lib/rateLimit';

const OPTS = { capacity: 3, refillPerSecond: 1 };

beforeEach(() => resetRateLimiter());

describe('token bucket', () => {
  it('allows up to capacity, then denies', () => {
    const t = 1_000_000;
    expect(checkRateLimit('k', OPTS, t).allowed).toBe(true);
    expect(checkRateLimit('k', OPTS, t).allowed).toBe(true);
    expect(checkRateLimit('k', OPTS, t).allowed).toBe(true);
    const denied = checkRateLimit('k', OPTS, t);
    expect(denied.allowed).toBe(false);
    expect(denied.retryAfter).toBeGreaterThan(0);
  });

  it('refills over time up to capacity', () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) checkRateLimit('k', OPTS, t);
    expect(checkRateLimit('k', OPTS, t).allowed).toBe(false);
    // After 2 seconds, 2 tokens refilled.
    expect(checkRateLimit('k', OPTS, t + 2000).allowed).toBe(true);
    expect(checkRateLimit('k', OPTS, t + 2000).allowed).toBe(true);
    expect(checkRateLimit('k', OPTS, t + 2000).allowed).toBe(false);
    // Refill never exceeds capacity.
    for (let i = 0; i < 3; i++) checkRateLimit('k', OPTS, t + 100_000);
    expect(checkRateLimit('k', OPTS, t + 100_000).allowed).toBe(false);
  });

  it('tracks keys independently', () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) checkRateLimit('a', OPTS, t);
    expect(checkRateLimit('a', OPTS, t).allowed).toBe(false);
    expect(checkRateLimit('b', OPTS, t).allowed).toBe(true);
  });

  it('evicts idle buckets', () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) checkRateLimit('idle', OPTS, t);
    evictIdleBuckets(t + 11 * 60 * 1000);
    // Bucket was dropped, so the key starts fresh at full capacity.
    expect(checkRateLimit('idle', OPTS, t + 11 * 60 * 1000).remaining).toBe(2);
  });
});
