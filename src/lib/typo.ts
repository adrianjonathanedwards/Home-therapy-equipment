/**
 * Czech typography for strings that come from data (content collections,
 * site.ts). Hand-written markup uses `&nbsp;` directly (contracts §0).
 *
 * Pure functions, no Astro imports: run under plain Node for tests.
 */

const NB = '\u00A0';

/**
 * Horizontal whitespace only. Newlines are never joined: in markdown a blank
 * line is a paragraph break and "\n- " starts a list, so turning a newline
 * into a hard space could change the document's structure. (A single soft
 * newline after a one-letter word in markdown source is therefore left alone;
 * write the sentence on one line.)
 */
const HS = '[ \\t\\u00A0\\u202F]+';

/**
 * One-letter words that must not end a line: prepositions v k s z o u and
 * conjunctions a i, in either case. Preceded by the start of the text,
 * whitespace or opening punctuation (so "a" inside "data" never matches).
 * The lookbehind does not consume, so runs like "a v Brně" join completely.
 */
const ONE_LETTER_SRC = `(?<=^|[\\s(\\[{„‚"'«»–—/])([vkszouaiVKSZOUAI])${HS}`;
const ONE_LETTER = new RegExp(`${ONE_LETTER_SRC}(?=\\S)`, 'gu');
/** The same, also at the very end of a text run that an opening tag follows ("v <a>Brně</a>"). */
const ONE_LETTER_OPEN_END = new RegExp(`${ONE_LETTER_SRC}(?=\\S|$)`, 'gu');

/**
 * Units that must stay on the line of their number. Matched case-sensitively
 * and only as whole words. Deliberately NOT included: `A` (ampere; also the
 * capitalised conjunction) and `s` (second; also the preposition, which the
 * one-letter rule handles anyway).
 */
const UNITS = [
  'Kč', '€', '%', '‰', '°C', '°',
  'h', 'hod', 'hodin', 'hodiny', 'hodinu', 'min', 'minut', 'minuty', 'minutu', 'sekund', 'ms',
  'den', 'dne', 'dny', 'dní', 'dnů', 'dnech',
  'týden', 'týdne', 'týdny', 'týdnů', 'týdnu',
  'měsíc', 'měsíce', 'měsíců', 'měsíci',
  'rok', 'roky', 'let', 'roků',
  'ks', 'kg', 'g', 'mg', 'l', 'ml', 'cm', 'mm', 'm', 'km', 'nm', 'µm', 'μm', 'mikrometrů',
  'W', 'kW', 'V', 'mA', 'Hz', 'kHz', 'MHz', 'mT', 'G',
]
  // Longest first, so "kHz" wins over "h…" and "měsíců" over "měsíc".
  .sort((a, b) => b.length - a.length)
  .map((u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|');

/**
 * A number (optionally grouped by thousands with any kind of space, optionally
 * with a decimal part, optionally an ordinal "18.") followed by a unit.
 * `(?<!\d)` stops a match from starting in the middle of a longer number.
 */
const NUMBER_UNIT = new RegExp(
  `(?<![\\p{N}])(\\d{1,3}(?:[ \\u00A0\\u202F]\\d{3})+|\\d+)((?:[.,]\\d+)?\\.?)${HS}(${UNITS})(?![\\p{L}\\p{N}])`,
  'gu',
);

/** Czech dates written with spaces: "1. 8. 2026" → hard spaces inside. */
const DATE = new RegExp(`(?<![\\p{N}])(\\d{1,2})\\.${HS}(\\d{1,2})\\.${HS}(\\d{4})(?![\\p{N}])`, 'gu');

/** "≈ 60", "~ 60", "§ 5", "č. 5": the sign stays with its number. */
const SIGN_NUMBER = new RegExp(`(≈|~|§|č\\.)${HS}(?=\\d)`, 'gu');

/**
 * Abbreviations that belong to the next word: "Dr. Clarková", "čl. 6",
 * "odst. 1", "písm. b)", "např. 14". Only after a word boundary, so "kč." or
 * a sentence ending in "...dr." inside a longer word never matches.
 */
const ABBR = new RegExp(`(?<![\\p{L}])(Dr|MUDr|Ing|Mgr|čl|odst|písm|např|tzv|tj|resp)\\.${HS}(?=\\S)`, 'gu');

/** A spaced en dash never starts a line: "Brno – adresa" → "Brno\u00A0– adresa". */
const DASH = new RegExp(`(?<=\\S)${HS}(–)(?=[ \\t])`, 'gu');

function fixText(text: string, openEnd = false): string {
  return text
    .replace(/\u202F/g, NB)
    .replace(DATE, `$1.${NB}$2.${NB}$3`)
    .replace(NUMBER_UNIT, (_m, num: string, frac: string, unit: string) =>
      `${num.replace(/[ \u202F]/g, NB)}${frac}${NB}${unit}`,
    )
    .replace(SIGN_NUMBER, `$1${NB}`)
    .replace(ABBR, `$1.${NB}`)
    .replace(DASH, `${NB}$1`)
    .replace(openEnd ? ONE_LETTER_OPEN_END : ONE_LETTER, `$1${NB}`);
}

/**
 * Splits HTML into tags/comments and text. A `<` only opens a tag when a
 * letter, `/` or `!` follows, so "a < b" in plain text stays text.
 */
const TAG = /(<!--[\s\S]*?-->|<[a-zA-Z/!][^>]*>)/;

/** Elements whose content is code or not prose: never touched. */
const RAW_OPEN = /^<(script|style|pre|code|textarea)\b/i;
const RAW_CLOSE = /^<\/(script|style|pre|code|textarea)\s*>/i;

/**
 * Inserts U+00A0 where Czech typography needs it:
 *  - after one-letter words v k s z o u a i (any case),
 *  - between a number and its unit ("130 Kč", "18. týden", "9 V"), and
 *    inside thousands groups of such a number ("1 800 Kč"),
 *  - inside dates ("1. 8. 2026"), after ≈ ~ § č. before a number,
 *  - before a spaced en dash.
 * U+202F (narrow no-break space, which some Intl runtimes emit) becomes U+00A0.
 *
 * Idempotent: running it twice gives the same result. Safe on HTML: tags,
 * attributes, comments and the contents of script/style/pre/code/textarea are
 * left byte-for-byte alone.
 */
export function nbsp(text: string): string;
export function nbsp(text: string | null | undefined): string | null | undefined;
export function nbsp(text: string | null | undefined): string | null | undefined {
  if (!text) return text;
  if (!text.includes('<')) return fixText(text);

  const parts = text.split(TAG);
  let raw = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (i % 2 === 1) {
      // A tag or comment.
      if (RAW_OPEN.test(part) && !part.endsWith('/>')) raw++;
      else if (RAW_CLOSE.test(part) && raw > 0) raw--;
      continue;
    }
    // A text run followed by an opening tag (not a closing one) may end in
    // "v ": the word it binds to is inside that tag.
    const next = parts[i + 1];
    const openEnd = next !== undefined && !next.startsWith('</') && !next.startsWith('<!--');
    if (raw === 0 && part) parts[i] = fixText(part, openEnd);
  }
  return parts.join('');
}

/**
 * Markdown (or markdown-lite, or a little HTML) → one line of plain text, for
 * meta descriptions, JSON-LD and llms.txt. Keeps link and image text, drops
 * URLs, emphasis, headings, list and quote markers and tags; collapses
 * whitespace. Hard spaces (U+00A0) are kept: they are intentional.
 */
export function stripMd(text: string | null | undefined): string {
  if (!text) return '';
  return (
    text
      .replace(/\r\n?/g, '\n')
      // fenced code blocks → their content
      .replace(/```[^\n]*\n([\s\S]*?)```/g, '$1')
      // images and links → their text; reference-style too
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
      // autolinks <https://…> → the URL, then any other tag → nothing
      .replace(/<((?:https?:|mailto:)[^>\s]+)>/g, '$1')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')
      // line-level markers
      .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, '')
      .replace(/^[ \t]*>[ \t]?/gm, '')
      .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/gm, '')
      .replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, '')
      // emphasis and inline code (underscores only at word edges)
      .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '$2')
      .replace(/(^|[^\p{L}\p{N}*])\*(?=\S)([^*\n]*?\S)\*(?![\p{L}\p{N}])/gu, '$1$2')
      .replace(/(^|[^\p{L}\p{N}_])_(?=\S)([^_\n]*?\S)_(?![\p{L}\p{N}])/gu, '$1$2')
      .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '$1')
      .replace(/`([^`]*)`/g, '$1')
      // backslash escapes
      .replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, '$1')
      // a few entities that show up in hand-written markdown
      .replace(/&nbsp;/g, NB)
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      // whitespace (but not U+00A0) → single spaces
      .replace(/[ \t\n\f\v\u202F]+/g, ' ')
      .trim()
  );
}
