/**
 * The character set every self-hosted face on this site is subset to.
 *
 * Read docs/02-design-system.md §3.3 before changing anything here. The short
 * version: Google's `latin-ext` subset does NOT contain the whole Czech alphabet.
 * á é í ó ú ý live in `latin`; č ď ě ň ř š ť ů ž live in `latin-ext`. Subsetting to
 * one or the other renders "Pronájem přístrojů" in two different fonts. This file
 * spans both deliberately, as one unified range.
 *
 * Scope: Czech, plus Slovak (customers from Slovakia write and read Slovak names
 * in the order form echo, and the five extra letters cost almost nothing). German
 * and Polish, which Hermanka carried for a /de/ locale and one place name, are gone.
 *
 * ⚠ Change the charset → rename nothing, but re-run `npm run build:fonts` and
 * `npm run verify:fonts`, and check the per-face budget in tools/build-fonts.mjs.
 */

/** Contiguous ranges, inclusive. */
const RANGES = [
  [0x0020, 0x007e], // basic Latin
  [0x00a0, 0x00a0], // no-break space: Czech binds v/k/s/z/o/u/a/i + number–unit
  [0x00ad, 0x00ad], // soft hyphen
];

/** Everything else, grouped by why it is here. */
const GROUPS = {
  czechLower: 'áčďéěíňóřšťúůýž',
  czechUpper: 'ÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ',
  slovak: 'äĺľŕôÄĹĽŔÔ',
  // Czech quotes are „low“ high, single ‚low‘ high. En dash with spaces is the
  // site's dash; the em dash is in the set only so that a stray one in client
  // copy does not fall back to a system face mid-sentence.
  punctuation: '–—‘’‚“„…•·§',
  // Spaces that Intl (cs-CZ) and hand-set copy can emit: narrow no-break and thin.
  spaces: '  ',
  // Prices and specs: "≈ 60 Kč/den", "30 × 20 cm", "±5 %", "cm²", "μT", "°C".
  // Kč needs nothing special: it is K + č. Both micro signs, because client spec
  // sheets use either.
  symbols: '©°×€≈±²³µμ',
};

/** The 30 Czech accented characters. Used by the coverage verifier. */
export const CZECH_REQUIRED = GROUPS.czechLower + GROUPS.czechUpper;

export const CHARSET = (() => {
  const set = new Set();
  for (const [a, b] of RANGES) for (let c = a; c <= b; c++) set.add(String.fromCodePoint(c));
  for (const group of Object.values(GROUPS)) for (const ch of group) set.add(ch);
  return [...set].join('');
})();
