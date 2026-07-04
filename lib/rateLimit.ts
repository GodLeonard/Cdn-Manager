/**
 * In-memory token-bucket rate limiter.
 *
 * Buckets refill continuously at `refillPerSecond` up to `capacity`.
 * State lives in module scope, which is correct for a single-process
 * deployment; a multi-instance deployment would back this with Redis
 * behind the same interface.
 */

interface Bucket {
  tokens: number;
  lastRefill: number; // ms epoch
}

export interface RateLimitOptions {
  capacity: number;
  refillPerSecond: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  /** Seconds until one token is available (0 when allowed). */
  retryAfter: number;
}

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  { capacity, refillPerSecond }: RateLimitOptions,
  now: number = Date.now(),
): RateLimitDecision {
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { tokens: capacity, lastRefill: now };
    buckets.set(key, bucket);
  }

  const elapsed = Math.max(0, now - bucket.lastRefill) / 1000;
  bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * refillPerSecond);
  bucket.lastRefill = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return { allowed: true, remaining: Math.floor(bucket.tokens), retryAfter: 0 };
  }
  return {
    allowed: false,
    remaining: 0,
    retryAfter: Math.ceil((1 - bucket.tokens) / refillPerSecond),
  };
}

/** Clears all buckets (tests only). */
export function resetRateLimiter(): void {
  buckets.clear();
}

/** Periodically drop idle buckets so the map can't grow unbounded. */
const IDLE_MS = 10 * 60 * 1000;
export function evictIdleBuckets(now: number = Date.now()): void {
  for (const [key, bucket] of buckets) {
    if (now - bucket.lastRefill > IDLE_MS) buckets.delete(key);
  }
}
