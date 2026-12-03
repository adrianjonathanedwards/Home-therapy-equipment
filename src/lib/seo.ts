/**
 * Page titles. Pattern (docs/00-plan.md §1): nobody in the Czech rental market
 * puts the city or the price in the title, so ours do:
 *
 *   Pronájem biolampy Bioptron v Brně – od 130 Kč/den | Home therapy equipment
 *
 * The price is generated from the content data, so a title can never quote a
 * stale price. Titles returned here EXCLUDE the brand suffix; BaseLayout
 * appends SITE_SUFFIX (contracts §5).
 *
 * Pure functions, no Astro imports: run under plain Node for tests.
 */
import { SITE } from '../data/site.ts';
import { dataOf, type CategoryData, type Entry, type ProductData } from './model.ts';
import { formatCzk, fromPrice, leadVariant } from './price.ts';
import { nbsp } from './typo.ts';

/** Appended to every <title> by BaseLayout. */
export const SITE_SUFFIX = ` | ${SITE.name}`;

/**
 * Budget for the part BEFORE the suffix. Google shows ~580 px; 60 characters
 * of the page's own title plus the suffix gets truncated on mobile at worst
 * in the brand, never in the device or the price.
 */
export const TITLE_MAX = 60;

/** Length in characters as a reader counts them (code points, not UTF-16 units). */
const len = (s: string) => [...s].length;

/** First candidate within the budget; the last one if none fits. */
function firstFitting(candidates: (string | null | undefined)[]): string {
  const list = [...new Set(candidates.filter((c): c is string => !!c))];
  return list.find((c) => len(c) <= TITLE_MAX) ?? list[list.length - 1];
}

/**
 * The title's subject: the product's h1 when it starts with "Pronájem" (the
 * h1 is grammatical Czech, e.g. "Pronájem biolampy Bioptron", where
 * "Pronájem Biolampa Bioptron" would not be), else "Pronájem {name}".
 */
function rentalSubject(d: Pick<ProductData, 'name' | 'h1'>): string {
  return /^Pronájem\s/.test(d.h1) ? d.h1 : `Pronájem ${d.name}`;
}

/**
 * `<title>` for a product page, without the suffix. `metaTitle` wins when
 * set. Otherwise the first of these that fits in TITLE_MAX characters:
 *
 *   {x} v Brně – od 130 Kč/den        {x} = rental subject (h1, see above)
 *   {x} v Brně – 1 500 Kč/těhotenství (compact pregnancy form)
 *   {x} – od 130 Kč/den
 *   Pronájem {name} v Brně – od 130 Kč/den   (h1 too long: the short name
 *   Pronájem {name} – od 130 Kč/den           keeps the price in the title)
 *   {x} v Brně
 *   {x}
 *   Pronájem {name}
 *
 * The price is what sets these titles apart, so a shorter subject with the
 * price beats a longer one without it. "Pronájem {name}" reads well for brand
 * names ("Pronájem Super Ravo Zapper"); where it would not, set `metaTitle`.
 * With no price at all the price forms are skipped ("Cena na dotaz" in a
 * title only costs characters).
 */
export function productTitle(product: Entry<ProductData>): string {
  const d = dataOf(product);
  if (d.metaTitle) return nbsp(d.metaTitle);

  const subject = rentalSubject(d);
  const short = `Pronájem ${d.name}`;
  const lead = leadVariant(d);
  const prices = lead
    ? [
        fromPrice(d),
        lead.price !== null && lead.unit === 'tehotenstvi'
          ? `${formatCzk(lead.price)}/těhotenství`
          : null,
      ].filter((p): p is string => !!p)
    : [];

  const withPrice = (s: string) => [
    ...prices.map((p) => `${s} v Brně – ${p}`),
    ...prices.map((p) => `${s} – ${p}`),
  ];

  return nbsp(
    firstFitting([
      ...withPrice(subject),
      ...withPrice(short),
      `${subject} v Brně`,
      subject,
      `${short} v Brně`,
      short,
      d.name,
    ]),
  );
}

/**
 * `<title>` for a category page, without the suffix: `metaTitle`, else
 * "{h1} v Brně" ("Pronájem přístrojů pro světelnou terapii v Brně"), else the
 * h1, else the name.
 */
export function categoryTitle(category: Entry<CategoryData>): string {
  const d = dataOf(category);
  if (d.metaTitle) return nbsp(d.metaTitle);
  return nbsp(firstFitting([`${d.h1} v Brně`, d.h1, d.name]));
}

/**
 * The full <title>: appends SITE_SUFFIX unless the title already names the
 * brand (or is empty, which gives the brand alone). BaseLayout's rule, here so
 * og:title and anything else that needs it agree.
 */
export function withSiteSuffix(title: string | null | undefined): string {
  if (!title) return SITE.name;
  return title.includes(SITE.name) ? title : `${title}${SITE_SUFFIX}`;
}
