/**
 * Content queries. The ONLY place pages and components read the collections
 * from, so draft filtering and ordering are decided once (contracts §4).
 *
 * Drafts (`draft: true`, e.g. products/_sample.md) never appear: not in
 * lists, not via getProduct(), not in related devices. Everything here works
 * on an empty collection and returns [] / undefined rather than throwing.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { FaqTopic } from './model.ts';

export { productUrl, categoryUrl, orderUrl, absoluteUrl } from './urls.ts';

export type Product = CollectionEntry<'products'>;
export type Category = CollectionEntry<'categories'>;
export type GlobalFaq = CollectionEntry<'faq'>['data'];

const byOrder = <T extends { data: { order: number; name: string } }>(a: T, b: T) =>
  a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'cs');

/** All published products, by `order` (then name). */
export async function getProducts(): Promise<Product[]> {
  const all = await getCollection('products', ({ data }) => !data.draft);
  return all.sort(byOrder);
}

/** One published product by slug, or undefined (unknown slug or draft). */
export async function getProduct(slug: string): Promise<Product | undefined> {
  const entry = await getEntry('products', slug);
  return entry && !entry.data.draft ? entry : undefined;
}

/** All categories, by `order`. */
export async function getCategories(): Promise<Category[]> {
  const all = await getCollection('categories');
  return all.sort(byOrder);
}

/** One category by slug, or undefined. */
export async function getCategory(slug: string): Promise<Category | undefined> {
  return getEntry('categories', slug);
}

/** The category a product belongs to (its `category` reference, resolved). */
export async function getProductCategory(product: Product): Promise<Category | undefined> {
  return getEntry('categories', product.data.category.id);
}

/** Published products of one category, by `order`. */
export async function productsInCategory(catSlug: string): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.data.category.id === catSlug);
}

/**
 * Devices to show under "Podobné přístroje": the product's `related` slugs
 * (published ones, in the order given), topped up with other devices from the
 * same category, never the product itself, at most `limit`.
 */
export async function getRelated(product: Product, limit = 3): Promise<Product[]> {
  const all = await getProducts();
  const bySlug = new Map(all.map((p) => [p.id, p]));
  const picked: Product[] = [];
  const add = (p: Product | undefined) => {
    if (p && p.id !== product.id && !picked.includes(p) && picked.length < limit) picked.push(p);
  };
  product.data.related.forEach((slug) => add(bySlug.get(slug)));
  all.filter((p) => p.data.category.id === product.data.category.id).forEach(add);
  return picked;
}

/**
 * The global FAQ (src/content/faq.yaml), in file order, optionally one topic.
 * Items are `{ id, topic, q, a }`, which FaqList and faqPage() take as is.
 */
export async function getGlobalFaq(topic?: FaqTopic): Promise<GlobalFaq[]> {
  const all = await getCollection('faq');
  return all.map((e) => e.data).filter((f) => !topic || f.topic === topic);
}
