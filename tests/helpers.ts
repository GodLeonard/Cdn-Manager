import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll } from 'vitest';
import { closeDb } from '@/lib/db';

/**
 * Points CDN_DATA_DIR at a fresh temp directory for the duration of a
 * test file, so tests never touch the real ./data directory and each
 * file is fully isolated.
 */
export function withTempDataDir(): void {
  let dir: string;
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdn-test-'));
    process.env.CDN_DATA_DIR = dir;
    delete process.env.CDN_DB_PATH;
    delete process.env.CDN_SIGNING_SECRET;
  });
  afterAll(() => {
    closeDb();
    fs.rmSync(dir, { recursive: true, force: true });
  });
}

/** A tiny valid PNG (red 8x8) for upload/transform tests. */
export async function testImage(): Promise<Buffer> {
  const sharp = (await import('sharp')).default;
  return sharp({
    create: { width: 64, height: 48, channels: 3, background: { r: 200, g: 40, b: 40 } },
  })
    .png()
    .toBuffer();
}
