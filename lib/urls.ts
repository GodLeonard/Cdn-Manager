import type { Asset } from './assets';

/** Delivery pathname for an asset (no origin). */
export function deliveryPath(asset: Pick<Asset, 'id' | 'filename'>): string {
  return `/cdn/${asset.id}/${encodeURIComponent(asset.filename)}`;
}
