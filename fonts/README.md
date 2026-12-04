# public/fonts

One file, generated. **Do not edit it, do not download a replacement by hand,
and do not add a second face without a reason written down here.**

```
hanken-grotesk-var.woff2   14.4 kB   everything   Hanken Grotesk, wght 400–700 axis
```

14 kB for the whole type system. It is committed, so a normal `npm run build`
and a Cloudflare Pages deploy need no network access. BaseLayout preloads it.

## Regenerating

```bash
npm run build:fonts
```

That downloads the upstream variable font from `google/fonts` into `.cache/fonts/`
(gitignored), subsets it to the Czech + Slovak charset in
[`tools/charset.mjs`](../../tools/charset.mjs), writes the woff2 here, enforces the
28 kB budget, and then verifies glyph coverage. It fails rather than writing a
font that is over budget or missing a Czech character.

To check the committed file without regenerating:

```bash
npm run verify:fonts
```

⚠ `/fonts/*` is served `Cache-Control: immutable` for a year under a stable name
(`tools/headers.mjs`). After launch, a changed subset must ship under a **new file
name** (and the `@font-face` in `src/styles/global.css`, the preload in BaseLayout
and the `verify:fonts` script follow), or returning visitors keep the old file.

## Why this one

**Hanken Grotesk** for headings, text, labels and the logo wordmark: a calm,
open grotesque with a generous x-height, legible at 18–20 px for older readers
on phones and clean at heading sizes. The hierarchy comes from weight (400 text,
500 labels, 600 buttons and h4, 700 h1–h3) and size, not from a second family.
It also has `≈ µ μ ² ± ‰`, which the price hint and the device specs use
(Instrument Sans, the other finalist, has none of them).

## How it is done

**Google's `latin-ext` subset does not contain the Czech alphabet.** `á é í ó ú ý`
are in `latin`; `č ď ě ň ř š ť ů ž` are in `latin-ext`. Serving one slice renders
`Pronájem přístrojů` in two different fonts. Our subset spans both as one unified
range. Full reasoning in [docs/02-design-system.md](../../docs/02-design-system.md) §3.

**The `wght` axis stays live (400–700).** One variable file instead of four
statics, one request.

**No layout closure.** The subsetter is told not to pull in glyphs reachable only
through OpenType features (fractions, superiors, ligatures). Kerning is kept.

**Known gaps (upstream, not ours):** no U+202F narrow no-break space and no
U+2009 thin space; both fall back to the system font, where they are invisible
anyway. Czech number formatting uses U+00A0, which the face has.

## Licence

SIL Open Font License 1.1: Hanken Grotesk © The Hanken Grotesk Project Authors.
The OFL requires the licence to travel with the font, including with subsets:
keep [`OFL.txt`](OFL.txt) here and do not rename the family.
