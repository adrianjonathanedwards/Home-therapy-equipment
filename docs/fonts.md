# public/fonts

Three files, all generated. **Do not edit them, do not download replacements by
hand, and do not add another face.**

```
source-serif-4-var.woff2               13.1 kB   display   Source Serif 4, wght 600, opsz 32 (both pinned)
atkinson-hyperlegible-next-400.woff2    8.1 kB   body      Atkinson Hyperlegible Next, static 400, plain zero
atkinson-hyperlegible-next-600.woff2    8.6 kB   body      Atkinson Hyperlegible Next, static 600, plain zero
```

29.8 kB for the whole type system. All three are committed, so a normal
`npm run build` and a Cloudflare Pages deploy need no network access. BaseLayout
preloads all three.

## Regenerating

```bash
npm run build:fonts
```

That downloads the upstream variable fonts from `google/fonts` into `.cache/fonts/`
(gitignored), subsets them to the Czech + Slovak charset in
[`tools/charset.mjs`](../tools/charset.mjs), redraws Atkinson's zero
([`tools/plain-zero.mjs`](../tools/plain-zero.mjs)), writes the woff2 files to
`public/fonts/`, enforces the 20 kB per-face budget, and then verifies glyph
coverage. It fails rather than writing a font that is over budget or missing a
Czech character.

To check the committed files without regenerating:

```bash
npm run verify:fonts
```

⚠ `/fonts/*` is served `Cache-Control: immutable` for a year under a stable name
(`tools/headers.mjs`). After launch, a changed subset must ship under a **new file
name** (and the `@font-face` in `src/styles/global.css`, the preload in BaseLayout
and the `verify:fonts` script follow), or returning visitors keep the old file.

## Why it is done this way

**Google's `latin-ext` subset does not contain the Czech alphabet.** `á é í ó ú ý`
are in `latin`; `č ď ě ň ř š ť ů ž` are in `latin-ext`. Serving one slice renders
`Pronájem přístrojů` in two different fonts. Our subset spans both as one unified
range. Full reasoning in [02-design-system.md](02-design-system.md) §3.

**Source Serif 4 is one weight.** Headings are 600 and nothing else is set in the
serif, so `wght` and `opsz` are both pinned: the file is a single static instance
cut from the variable master.

**Atkinson Hyperlegible Next is two static instances with a plain zero.** The
client wants unslashed zeros (2026-12-04). Atkinson draws its zero slashed and has
no plain alternate, so `tools/plain-zero.mjs` keeps the zero's outer contour and
gives it the counter of the letter O, scaled to the zero's own counter box. That
glyph edit needs static outlines, so the former variable file (13.9 kB, wght
400–600) became two statics (8.1 + 8.6 kB) and one extra request. Only 400 and 600
are used; any other weight in CSS snaps to one of them.

**No layout closure.** The subsetter is told not to pull in glyphs reachable only
through OpenType features (fractions, superiors, ligatures, figure alternates).
That halves Source Serif (29.1 → 13.1 kB). Kerning is kept.

**Known gaps (upstream, not ours):** Atkinson Hyperlegible Next has no soft hyphen,
no U+202F narrow no-break space and no U+00B5 micro sign. Write microtesla as `μT`
with the Greek mu (U+03BC), which both faces have; Czech number formatting uses
U+00A0, which both faces have.

## Licence

Both faces are SIL Open Font License 1.1. Source Serif 4 © The Source Serif 4
Project Authors (Adobe); Atkinson Hyperlegible Next © The Atkinson Hyperlegible
Next Project Authors (Braille Institute of America). The OFL requires the licence
to travel with the font, including with subsets and modified versions: keep
[`OFL.txt`](../public/fonts/OFL.txt) next to the fonts and do not rename the
families. Neither face declares a Reserved Font Name, so the edited Atkinson may
keep its name.
