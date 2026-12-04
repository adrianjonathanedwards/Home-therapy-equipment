/**
 * Prices, in Czech format. Every string returned here is final display text:
 * U+00A0 inside thousands ("1 800"), between the number and "Kč", and after
 * "≈". Prices are final (Inrespect is not a VAT payer, VOP 5.2), so no
 * "bez DPH / s DPH" anywhere.
 *
 * Pure functions, no Astro imports: run under plain Node for tests. Every
 * function that takes a product accepts the collection entry or its `.data`.
 */
import { dataOf, type Entry, type ProductData, type Unit, type VariantData } from './model.ts';

const NB = '\u00A0';

/** Shown wherever a price is null (contracts §3; docs/todo-klient.md #8). */
export const PRICE_ON_REQUEST = 'Cena na dotaz';

/**
 * Shown while a product's `deposit` is null (docs/todo-klient.md #9).
 * contracts §3 words it "výše kauce dle zařízení – sdělíme při potvrzení";
 * this follows the todo-klient fallback, which says the same thing in one
 * clause.
 */
export const DEPOSIT_ON_REQUEST = 'Výši kauce sdělíme při potvrzení objednávky';

/** Row label for the deposit, so PriceTable and copy use one wording. */
export const DEPOSIT_LABEL = 'Vratná kauce';

/**
 * Integer with Czech thousands grouping, U+00A0 as the separator: 1800 →
 * "1 800", 12345 → "12 345", 950 → "950".
 *
 * Done by hand rather than with Intl on purpose: `Intl.NumberFormat('cs-CZ')`
 * emits U+00A0 or U+202F depending on the runtime's ICU version, and CLDR's
 * minimum-grouping rule may leave four-digit numbers ungrouped. Prices must
 * read the same in every build, so the grouping is ours. Non-integers are
 * rounded (the site never shows haléře).
 */
export function formatNumber(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
}

/** "1 800 Kč" (hard spaces). */
export function formatCzk(n: number): string {
  return `${formatNumber(n)}${NB}Kč`;
}

/** "den" / "měsíc" / "celé těhotenství". */
export function unitLabel(unit: Unit): string {
  switch (unit) {
    case 'den':
      return 'den';
    case 'mesic':
      return 'měsíc';
    case 'tehotenstvi':
      return 'celé těhotenství';
  }
}

/**
 * "130 Kč/den", "1 800 Kč/měsíc", "1 500 Kč za celé těhotenství", or
 * "Cena na dotaz" when the price is null.
 */
export function formatVariantPrice(v: Pick<VariantData, 'price' | 'unit'>): string {
  if (v.price === null) return PRICE_ON_REQUEST;
  return v.unit === 'tehotenstvi'
    ? `${formatCzk(v.price)} za ${unitLabel(v.unit)}`
    : `${formatCzk(v.price)}/${unitLabel(v.unit)}`;
}

/**
 * The variant that drives "od …": the first variant (contracts §3), or, if
 * its price is null, the first variant that has one. Null when no variant has
 * a price.
 */
export function leadVariant(product: Entry<Pick<ProductData, 'variants'>>): VariantData | null {
  const { variants } = dataOf(product);
  return variants.find((v) => v.price !== null) ?? null;
}

/**
 * Headline price for cards, the sticky bar and titles: "od 130 Kč/den",
 * "od 1 800 Kč/měsíc", "1 500 Kč za celé těhotenství", or "Cena na dotaz".
 *
 * "od" means "there are other, dearer options": it prefixes a rate (den,
 * měsíc) only when the device has more than one priced variant. A device with
 * a single price shows just that price ("od 700 Kč/den" would promise options
 * that do not exist). A per-pregnancy price is one flat fee: never "od".
 *
 * `od: 'always'` is for summaries over SEVERAL devices (a category card shows
 * the cheapest device's price as "od …" even if that device has one variant).
 */
export function fromPrice(
  product: Entry<Pick<ProductData, 'variants'>>,
  opts: { od?: 'auto' | 'always' } = {},
): string {
  const v = leadVariant(product);
  if (!v) return PRICE_ON_REQUEST;
  const price = formatVariantPrice(v);
  if (v.unit === 'tehotenstvi') return price;
  const pricedCount = dataOf(product).variants.filter((x) => x.price !== null).length;
  return opts.od === 'always' || pricedCount > 1 ? `od ${price}` : price;
}

/**
 * Round a per-day equivalent so it reads as an estimate, not an invoice line:
 * whole crowns under 100, then to 5, then to 10.
 */
function roundHint(n: number): number {
  if (n < 100) return Math.round(n);
  if (n < 1000) return Math.round(n / 5) * 5;
  return Math.round(n / 10) * 10;
}

/**
 * "≈ 60 Kč/den" under monthly prices (price / 30, rounded), for comparison
 * with the per-day devices. Null for every other unit and for null prices: a
 * per-day figure for a pregnancy-long programme would be a guess at its length.
 */
export function perDayHint(v: Pick<VariantData, 'price' | 'unit'>): string | null {
  if (v.unit !== 'mesic' || v.price === null || v.price <= 0) return null;
  return `≈${NB}${formatCzk(roundHint(v.price / 30))}/den`;
}

/**
 * The deposit as a value for the "Vratná kauce" row: "3 000 Kč", "Bez kauce"
 * for 0, or the fallback sentence while it is null (TODO(klient) lives in the
 * product file).
 */
export function depositLabel(product: Entry<Pick<ProductData, 'deposit'>>): string {
  const { deposit } = dataOf(product);
  if (deposit === null) return DEPOSIT_ON_REQUEST;
  if (deposit === 0) return 'Bez kauce';
  return formatCzk(deposit);
}
