/**
 * Route builders and absolute URLs. Pure (no Astro imports) so jsonld.ts and
 * seo.ts can use them under plain Node; src/lib/content.ts re-exports all of
 * them, since contracts §4 lists productUrl/categoryUrl there.
 *
 * Product URLs are flat under /pronajem/ so a device can change category
 * without changing its URL; category URLs sit at the root. No trailing slash
 * anywhere (astro.config.mjs `trailingSlash: 'never'`).
 */
import { SITE } from '../data/site.ts';

type Slug = string | { id: string };
const slugOf = (s: Slug) => (typeof s === 'string' ? s : s.id);

/** `/pronajem/{slug}`. Accepts a slug or a collection entry. */
export function productUrl(slug: Slug): string {
  return `/pronajem/${slugOf(slug)}`;
}

/** `/{slug}`. Accepts a slug or a collection entry. */
export function categoryUrl(slug: Slug): string {
  return `/${slugOf(slug)}`;
}

/** Order page, optionally with the JS-only preselect hint (`?pristroj=slug`). */
export function orderUrl(slug?: Slug): string {
  return slug ? `/objednavka?pristroj=${encodeURIComponent(slugOf(slug))}` : '/objednavka';
}

/**
 * Absolute URL on the canonical origin (SITE.url). Already-absolute URLs pass
 * through unchanged. The home page is `https://…/` (with its slash, as every
 * origin URL has one); every other path has none.
 */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url + '/').href;
}
