/**
 * Which devices the homepage features, decided from the data rather than
 * written by hand, plus the Czech count words its labels need.
 *
 * Photos come in kinds (lib/photos.ts has the list): a clean cut-out floats
 * on the grey panel, a scene photo fills it.
 */
import type { Product } from '@/lib/content';
import { isScenePhoto } from '@/lib/photos';
import { leadVariant } from '@/lib/price';

export type PhotoKind = 'cutout' | 'scene' | 'none';

export function photoKind(p: Product): PhotoKind {
  if (!p.data.images.length) return 'none';
  return isScenePhoto(p.id) ? 'scene' : 'cutout';
}

const RANK: Record<PhotoKind, number> = { cutout: 2, scene: 1, none: 0 };
const priced = (p: Product): number => (leadVariant(p) ? 1 : 0);
const photoWidth = (p: Product): number =>
  (p.data.images[0]?.src as { width?: number } | undefined)?.width ?? 0;

/** A published price first, then a cut-out, then the sharper photo. */
const byFeature = (a: Product, b: Product): number =>
  priced(b) - priced(a) || RANK[photoKind(b)] - RANK[photoKind(a)] || photoWidth(b) - photoWidth(a);

/** For a large picture: a cut-out first, then a published price, then the sharper photo. */
const byPhoto = (a: Product, b: Product): number =>
  RANK[photoKind(b)] - RANK[photoKind(a)] || priced(b) - priced(a) || photoWidth(b) - photoWidth(a);

/**
 * The two devices "Z naší nabídky" shows as a pair of tall pictures: the best
 * photos from two different fields, never one the hero already shows (`exclude`).
 * Returned in catalogue order.
 */
export function featuredPair(products: Product[], exclude: Product[] = []): Product[] {
  const skip = new Set(exclude.map((p) => p.id));
  const pair: Product[] = [];
  for (const p of [...products].filter((p) => !skip.has(p.id)).sort(byPhoto)) {
    if (pair.length === 2) break;
    if (!pair.some((q) => q.data.category.id === p.data.category.id)) pair.push(p);
  }
  return products.filter((p) => pair.includes(p));
}

/** The device the hero shows large: the best-photographed priced cut-out. */
export function heroProduct(products: Product[]): Product | undefined {
  return [...products].sort(byFeature)[0];
}

/** "přístroj" / "přístroje" / "přístrojů" for a count. */
export function devicesWord(n: number): string {
  if (n === 1) return 'přístroj';
  if (n >= 2 && n <= 4) return 'přístroje';
  return 'přístrojů';
}

/** "Všech 7 přístrojů", "Všechny 3 přístroje", "Přístroj v nabídce". */
export function allDevicesLabel(n: number): string {
  if (n === 1) return 'Přístroj v nabídce';
  if (n >= 2 && n <= 4) return `Všechny ${n} přístroje`;
  return `Všech ${n} přístrojů`;
}
