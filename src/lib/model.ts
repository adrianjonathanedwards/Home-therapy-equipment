/**
 * The content model's enums and plain shapes, shared by src/content.config.ts
 * (zod schemas) and the pure helpers in src/lib (price, seo, jsonld).
 *
 * No Astro imports here, on purpose: price.ts / seo.ts / jsonld.ts take these
 * structural types so they can be run and tested with plain Node. A
 * `CollectionEntry<'products'>` satisfies them, and so does its `.data`.
 */

/** Price unit of a variant. contracts §3. */
export const UNITS = ['den', 'mesic', 'tehotenstvi'] as const;
export type Unit = (typeof UNITS)[number];

/** Availability of a device. contracts §3. */
export const AVAILABILITY = ['skladem', 'vypujceno', 'na-dotaz'] as const;
export type Availability = (typeof AVAILABILITY)[number];

/** Topics of the global FAQ (src/content/faq.yaml). contracts §3. */
export const FAQ_TOPICS = ['pronajem', 'kauce', 'vyzvednuti', 'zarizeni'] as const;
export type FaqTopic = (typeof FAQ_TOPICS)[number];

export interface FaqItem {
  q: string;
  a: string;
}

export interface VariantData {
  id: string;
  name: string;
  /** Kč, integer. null = "Cena na dotaz" (TODO(klient) in the content file). */
  price: number | null;
  unit: Unit;
  note?: string | null;
}

/** The subset of product data the pure helpers read. */
export interface ProductData {
  name: string;
  h1: string;
  model?: string | null;
  manufacturer?: string | null;
  summary: string;
  metaTitle?: string | null;
  metaDescription: string;
  images?: readonly { src: { src: string } | string; alt: string }[];
  variants: readonly VariantData[];
  deposit: number | null;
  availability: Availability;
  availableFrom?: Date | null;
  intendedUse?: string;
}

/** The subset of category data the pure helpers read. */
export interface CategoryData {
  name: string;
  h1: string;
  metaTitle?: string | null;
}

/**
 * A collection entry (`{ id, data }`) or bare data. Helpers that need only
 * data accept either, so pages can pass the entry straight through.
 */
export type Entry<T> = T | { id?: string; data: T };

export function dataOf<T extends object>(x: Entry<T>): T {
  return 'data' in x && typeof x.data === 'object' && x.data !== null ? (x.data as T) : (x as T);
}
