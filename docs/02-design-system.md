# 02 – Design system

Tokens, components and rules for **Home therapy equipment**. Everything here is enforced in
[`src/styles/global.css`](../src/styles/global.css) via Tailwind v4's `@theme`, whose default
namespaces are reset to `initial`: the tokens below are the **only** colours, sizes, weights,
radii, shadows and breakpoints that exist. If you find yourself writing a hex code or a raw px
for colour, type or radius in a component, the system is missing something: leave a
`CONTRACT-NOTE` and ask, do not invent a value.

Live reference: **`/dev/styleguide`** (noindex, excluded from the sitemap, deleted before
launch). The interface other agents code against is [contracts.md](contracts.md) §1–§2; this
document explains it.

Direction (plan §6): *calm care, Czech pharmacy-grade trust.* Older adults and expectant mothers,
mostly on phones. Clarity over flair. The palette comes from the logo; the signature is the logo's
ECG line; corners are 12–16 px like the logo's rounded square.

---

## 1. Palette

Sampled from `client-source/logo/pujcovna_logo.png` (pixel histogram: plate `#E9F9FB`, cyan
`#5BD9E3`, red `#E31E24`), then extended with the text and state colours, all on the logo's cyan
hue (≈ 185°).

| Token | Hex | From | Role |
|---|---|---|---|
| `papir` | `#FFFCF8` | – | page ground, warm off-white |
| `led` | `#E9F9FB` | logo plate | alternating bands, photo tiles |
| `azur` | `#5BD9E3` | logo house | fills: icon discs, illustration, accents. **Never text** |
| `mor` | `#0B6E77` | logo hue, darkened | primary buttons, links, focus ring |
| `mor-tmava` | `#05535B` | – | hover/active for `mor`, emphasis text (eyebrows) |
| `inkoust` | `#0F3A40` | – | body text, dark ground (footer, dark band) |
| `inkoust-jemny` | `#45656A` | – | secondary text, form-field borders |
| `srdce` | `#E31E24` | logo roof/heart | heart/ECG motif and the ECG divider **only** |
| `chyba` | `#B3261E` | – | form errors, always with icon + words |
| `uspech` | `#1D6F38` | – | "Skladem", always with a glyph |
| `linka` | `rgb(15 58 64 / 0.16)` | `inkoust` at 16 % | hairlines, table rules (tints with its ground) |
| `bila` | `#FFFFFF` | – | cards, white tiles inside a `led` band |

Also present: `transparent`, `current`, `inherit` (utility plumbing, not colours).

### 1.1 Measured contrast

Computed with the WCAG 2.x relative-luminance formula, not estimated. Floor: **4.5:1 for all
text**, 3:1 for non-text UI (focus ring, field borders, meaningful icons).

| Foreground | Background | Ratio | Use | Verdict |
|---|---|---:|---|---|
| `inkoust` | `papir` | 12.08 | body text | AAA |
| `inkoust` | `led` | 11.42 | body text on band | AAA |
| `inkoust` | `bila` | 12.36 | body text on card | AAA |
| `inkoust-jemny` | `papir` | 6.18 | secondary text | AA |
| `inkoust-jemny` | `led` | 5.84 | secondary text on band | AA |
| `inkoust-jemny` | `bila` | 6.32 | secondary text on card | AA |
| `mor` | `papir` | 5.85 | links, focus ring | AA |
| `mor` | `led` | 5.53 | links, focus ring on band | AA |
| `mor` | `bila` | 5.98 | links, focus ring on card | AA |
| `bila` | `mor` | **5.98** | **primary button text** | AA |
| `bila` | `mor-tmava` | 8.77 | primary button text, hover | AAA |
| `mor-tmava` | `papir` | 8.57 | eyebrow, secondary-button text | AAA |
| `mor-tmava` | `led` | 8.10 | same on band | AAA |
| `mor-tmava` | `bila` | 8.77 | same on card | AAA |
| `uspech` | `papir` | 6.07 | "Skladem" text + glyph | AA |
| `uspech` | `led` | 5.74 | same on band | AA |
| `uspech` | `bila` | 6.21 | same on card | AA |
| `chyba` | `papir` | 6.39 | error text + border | AA |
| `chyba` | `led` | 6.04 | same on band | AA |
| `chyba` | `bila` | 6.54 | same in a form card | AA |
| `papir` | `inkoust` | 12.08 | text on dark band | AAA |
| `led` | `inkoust` | 11.42 | secondary text on dark; primary-button fill on dark | AAA |
| `bila` | `inkoust` | 12.36 | text on dark band | AAA |
| `inkoust` | `led` | 11.42 | primary-button text on dark band | AAA |
| `azur` | `inkoust` | 7.34 | focus ring on dark band (non-text) | ≥ 3:1 |
| `inkoust` | `azur` | 7.34 | icon stroke on an `azur` disc | AAA |
| `inkoust-jemny` | `bila` / `papir` | 6.32 / 6.18 | form-field border (non-text) | ≥ 3:1 |
| `srdce` | `papir` / `led` | 4.59 / 4.33 | ECG line (decorative) | ≥ 3:1 |
| `srdce` | `inkoust` | 2.63 | ECG line on dark | ✗ don't |
| `azur` | `papir` / `led` | **1.65 / 1.56** | `azur` as text or a lone icon | ✗ **never** |
| `linka` | `papir` / `led` / `bila` | 1.34 | hairline (decorative) | decorative only |
| `papir` | `led` | 1.06 | band edge | (bands are tint, not borders) |

### 1.2 Rules for the two logo colours

**`azur` is a fill, never a carrier of meaning.** At 1.56–1.68:1 on every light ground it fails
for text *and* for meaningful graphics.
- ✓ May: the disc behind an icon whose stroke is `inkoust` (7.34:1) or `mor`; the house in the
  logo; a blockquote's left rule; `::selection`; the focus ring **on the dark band** only.
- ✗ May not: text, links, a lone icon stroke on a light ground, borders that delimit a control,
  status colour.

**`srdce` is the heart and nothing else.** It is the logo red; using it for UI turns every red
element into an alarm or a sale.
- ✓ May: the logo; `<EcgDivider />`; the `srdce-ekg` / `ekg` glyphs inside brand moments (not in
  status badges).
- ✗ May not: buttons, prices, badges, headings, text blocks, error states (errors are `chyba`,
  a different, darker red, always with icon + words), background fills, anything on the dark band.

### 1.3 Surfaces

| Role | Token / class | Notes |
|---|---|---|
| Page | `papir` | default `body` |
| Band | `.section--led` | never two `led` bands in a row |
| Dark band, footer | `.section--inkoust` | re-points text, links, focus and buttons (§5.1) |
| Card | `.card` (`bila`) | on any ground |
| Photo tile | `.tile` (`led`; `bila` inside a `led` band, automatically) | |

**On the dark band:** body text is inherited `papir`; secondary text is `text-led`, **never**
`text-inkoust-jemny` (1.78:1). Links are `papir`, underlined. Focus ring is `azur`.

---

## 2. Layout

| Token | Value | Use |
|---|---|---|
| `max-w-site` / `.wrap` | 75rem (1200 px) | outer container; `.wrap` adds gutters 1.25rem → 2rem at `md` |
| `max-w-prose` | 65ch | hard maximum measure for copy (`p` and `.prose` already apply it) |
| `sm` | 40rem (640) | large phone |
| `md` | 48rem (768) | tablet |
| `lg` | 64rem (1024) | laptop; body and lead step up |
| `xl` | 80rem (1280) | wide |

`.section` vertical rhythm: 56 / 80 / 96 px at base / `md` / `lg`. Design mobile-first; check
360 px. Tailwind's spacing scale (`p-4`, `gap-6`, `mt-8` …) is kept as is.

---

## 3. Typography

**Headings h1–h3: Source Serif 4, 600. Everything else: Atkinson Hyperlegible Next, 400 / 600.**
Both self-hosted, subset, preloaded.

### 3.1 Scale

1.25 ratio. On a laptop the run is exact: 20 → 25 → 31 → 39 → 49. Below `lg`, body and lead step
down to 18 / 22 (the `--text-body` / `--text-lead` variables are redefined on `:root`, so the
`text-body` and `text-lead` utilities follow automatically).

| Utility | < 64rem | ≥ 64rem | Line height | Use |
|---|---:|---:|---:|---|
| `text-caption` | 16 | 16 | 1.45 | helper text, captions, badges. **Nothing is smaller** |
| `text-body` | **18** | **20** | 1.6 | body default |
| `text-lead` | 22 | 25 | 1.5 | intro paragraphs; also h4 (body face, 600) |
| `text-title-s` | 25 | 25 | 1.25 | card headings; h3 below 640 px |
| `text-title-m` | 31 | 31 | 1.2 | h3; h2 below 640 px |
| `text-title-l` | 39 | 39 | 1.15 | h2; h1 below 640 px |
| `text-display` | 49 | 49 | 1.1 | h1 |

Headings are sized in the base layer, so a bare `<h2>` is already right; use the utilities only
when the visual level differs from the semantic one (a card title that is an `h3` at
`text-title-s`). Caption is deliberately off the ratio (a true step would be 12.8 px). Headings
take `text-wrap: balance`, paragraphs `pretty`.

### 3.2 Weights

`font-normal` (400) and `font-semibold` (600). Nothing else exists; `font-synthesis: none` is
set so a missing weight looks wrong instead of rendering a smeared fake. `strong`, `b` and `th`
are mapped to 600. The serif ships **only** 600: never set serif text at 400.

### 3.3 Fonts: pipeline and budget

`npm run build:fonts` ([`tools/build-fonts.mjs`](../tools/build-fonts.mjs)) downloads the
upstream variable TTFs from `google/fonts`, subsets them to
[`tools/charset.mjs`](../tools/charset.mjs), enforces the budget, and runs
`npm run verify:fonts`, which parses each woff2's `cmap` and fails if a Czech letter or Czech
punctuation mark is missing.

| File | Axes | Size | Budget |
|---|---|---:|---:|
| `source-serif-4-var.woff2` | `wght` 600, `opsz` 32 (both pinned) | **13.1 kB** | 20 kB |
| `atkinson-hyperlegible-next-400.woff2` | static, `wght` 400, plain zero | **8.1 kB** | 20 kB |
| `atkinson-hyperlegible-next-600.woff2` | static, `wght` 600, plain zero | **8.6 kB** | 20 kB |
| **Total, all three preloaded** | | **29.8 kB** | |

Decisions, all measured:
- **Source Serif 4 is pinned to one instance.** Keeping `wght` 400–600 cost 46 kB; keeping `opsz`
  live ~5×. `opsz` 32 is a touch sturdier than `font-optical-sizing: auto` would choose for an
  h2: at the 60 "Display" end the hairlines and the carons on ě š č ř ž thin out. Every opsz value
  measured 12.7–13.2 kB, so the choice is about looks, not bytes.
- **Atkinson ships as two static instances, 400 and 600, with a plain zero** (client decision,
  2026-12-04: no slashed zeros, also not in prices). Atkinson draws its zero slashed and has no
  plain alternate, so [`tools/plain-zero.mjs`](../tools/plain-zero.mjs) redraws the counter:
  the zero keeps its outer contour and gets the counter of the letter O, scaled to the zero's own
  counter box. The zero stays narrower and taller than O, so the two remain distinct. The edit
  needs static outlines (no `gvar`), which is why the former variable file (13.9 kB) became two
  statics: 16.7 kB and one extra request, still under budget.
- **`noLayoutClosure`.** The subsetter no longer pulls in glyphs reachable only through OpenType
  features (fractions, superiors, ligatures). Source Serif: 29.1 → 13.1 kB. Kerning is kept.
  Lost: automatic fi/fl ligatures and `frac`, neither used.
- **Budget 20 kB per face**: ~45 % headroom over today for a charset addition; the type system
  stays under 40 kB of the first-load budget.
- **Fallbacks** (Georgia, Arial) measure within 1 % of the real faces' average width, so no
  metric-override faces are needed for a quiet swap (`font-display: swap`).

**Charset** (160 codepoints): Basic Latin, NBSP, soft hyphen; the 30 Czech accented letters;
Slovak `ä ĺ ľ ŕ ô` + capitals; `– — ‘ ’ ‚ “ „ … • · §`; U+202F and U+2009; `© ° × € ≈ ± ² ³ µ μ`.
German and Polish (Hermanka's extras) are gone.

⚠ **Google's `latin-ext` alone is not Czech.** `á é í ó ú ý` are in `latin`, `č ď ě ň ř š ť ů ž`
in `latin-ext`. Our subset spans both as one file per face.

**Known upstream gaps:** Atkinson Hyperlegible Next has no soft hyphen, no U+202F and no U+00B5
micro sign. Write microtesla as **`μT` with Greek mu (U+03BC)**. cs-CZ number formatting uses
U+00A0, which both faces have. Atkinson's upstream zero is slashed; ours is plain (see above).
`noLayoutClosure` drops the figure alternates (`zero.tf` and friends), so `tabular-nums` (tables,
`<time>`) and the `zero` feature are no-ops on Atkinson and every zero stays plain (checked in
Chrome at 400 and 600).

⚠ **Caching.** `/fonts/*` is served `immutable` for a year under a stable name. Fine before launch;
**after launch a changed subset must ship under a new file name** (and the `@font-face`, the
BaseLayout preload and the `verify:fonts` script follow).

### 3.4 Czech typographic rules

- NBSP after one-letter words (`v k s z o u a i`) and between number and unit:
  `130&nbsp;Kč`, `s&nbsp;filtrací`. Data strings go through `nbsp()` from `src/lib/typo.ts`.
- Quotes „takto“ (‚jednoduché‘). En dash with spaces – never an em dash.
- Prices, dates, specs: tabular figures (`table`, `time`, `.tabular` already have them).
- No tracked capitals: eyebrows and buttons are sentence case. Capitals are harder to read for
  exactly the people this site is for.

---

## 4. Detail

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 8 px | inputs, small chips |
| `rounded-md` | 12 px | buttons |
| `rounded-lg` | 16 px | cards, photo tiles, panels |
| `rounded-pill` | 999px | badges, round icon buttons |
| `shadow-raised` | soft, inkoust-tinted | cards (default on `.card`) |
| `shadow-float` | deeper | sticky order bar, menus, dialogs |

Shadows are tinted with `inkoust`, never neutral black (black goes grey on a warm ground). Easing
tokens: `ease-out`, `ease-emphasized`.

---

## 5. Components

### 5.1 Global classes (`global.css`, use them, do not redefine)

| Class | What it is |
|---|---|
| `.wrap` | site container + gutters |
| `.section` | vertical rhythm (padding only) |
| `.section--led` | `led` band |
| `.section--inkoust` | dark ground; **any** dark region, footer included, carries it (no padding of its own). Inside it: text `papir`, links `papir`, focus `azur`, buttons switch to their dark variants, `.eyebrow` → `led`, `.tile` unaffected |
| `.btn` | inline-flex, **min-height 48 px**, 12 px radius, 2 px border, body face 600, colour-only hover (no lift, no glow) |
| `.btn--primary` | `mor` fill + `bila` text (5.98:1), hover `mor-tmava`. On dark: `led` fill + `inkoust` text |
| `.btn--secondary` | outline: `mor` border, `mor-tmava` text; hover fills `mor`. On dark: `papir` outline |
| `.btn--ghost` | underlined text button with a full 48 px target; `mor-tmava` (on dark `papir`) |
| `.btn--lg` | min-height 56 px, `text-lead` |
| `.link` | explicit link styling (same as a bare `<a>`); 48 px hit box on touch, **single-line links only** |
| `.card` | `bila`, 1 px `linka`, `rounded-lg`, `shadow-raised`, flex column; does not move on hover |
| `.tile` | 4:3 `led` photo tile, `rounded-lg`; the `<img>`/`<picture>` inside is absolutely positioned, `object-fit: contain`, 1 rem inset, `mix-blend-mode: multiply` (a white photo backdrop melts into the tile). A non-image child (placeholder icon) is centred. Turns `bila` inside a `led` band |
| `.badge` | pill, `bila`, `linka` edge, caption 600. Colour with a text utility: `class="badge text-uspech"`. Always glyph + words |
| `.eyebrow` | caption 600, `mor-tmava`, sentence case, above a heading |
| `.prose` | markdown bodies: margins, list markers, blockquote, `hr`, tables |
| `.sr-only` | visually hidden |
| `.js-motion` + `[data-reveal]` | reveal gate (§6) |

Base element styles worth knowing: every `<a>` is `mor` and underlined (opt out with
`no-underline` only in nav/logo links where position makes the link obvious); text inputs,
`select` and `textarea` are full width, 48 px tall, `bila`, 1 px `inkoust-jemny` border,
`rounded-sm`; checkboxes/radios are 24 px with `accent-color: mor`; `[aria-invalid="true"]` gets a
2 px `chyba` border; `summary` has a pointer cursor; `html.nav-open` locks scroll for the mobile
menu.

### 5.2 Shared components (contracts §2)

**`<Logo variant? tone? class? />`** (`src/components/Logo.astro`)
- The mark is an inline SVG redraw of the client PNG on its own 1024 grid: led rounded square,
  `srdce` roof, `azur` house, `srdce` heart with a plate-coloured outline, ECG line through it.
  The wordmark "Home therapy / equipment" is live text in Source Serif 600, stacked on two lines
  (≈ the mark's height).
- `variant`: `'full'` (default) | `'mark'`.
- `tone`: `'light'` (default; wordmark `inkoust`, for papir/led/bila) | `'dark'` (wordmark
  `papir`, for the inkoust footer). The mark never changes: it carries its own pale square,
  which is what makes it work on dark (there is no light-on-dark client logo;
  `pujcovna_logo_bila.png` is the same mark on an opaque white square).
- Sizing is in `em` off the root's font size (default `text-lead`, mark 2.25 em ≈ 50–56 px), so
  `class="text-title-s"` scales the whole lockup.
- Accessible name: `full` → the visible words (SVG `aria-hidden`); `mark` → `role="img"`
  `aria-label="Home therapy equipment"`. Wrap it in the home link yourself:
  `<a href="/" class="no-underline"><Logo /></a>`.
- Never recolour, animate, or place it on a photograph.

**`<Icon name class? size? strokeWidth? label? ...rest />`** (`src/components/Icon.astro`)
- `IconName = SiteGlyphName | LucideName`. Site glyphs drawn from the logo: `ekg`, `srdce-ekg`.
  Every Lucide name passes straight through to IconLucide, so `Icon` is the one to use.
- 24 px default, stroke 1.75, `currentColor`, round caps/joins. Decorative (`aria-hidden`) unless
  `label` is given (then `role="img"` + `aria-label`). `...rest` is spread on the root so the
  caller's scoped styles apply.

**`<IconLucide name class? size? strokeWidth? label? />`** (`src/components/IconLucide.astro`)
- `?raw` imports of `lucide-static`, wrapper stripped, zero JS. Exports `type LucideName`.
- Names: `phone phone-call mail map-pin store clock calendar calendar-days calendar-check user
  users message-square send smartphone check circle-check check-circle circle-alert circle-x
  circle-help triangle-alert alert-triangle info hourglass timer x menu chevron-down chevron-up
  chevron-left chevron-right arrow-right arrow-left external-link download printer search plus
  minus maximize-2 zoom-in package package-check shield-check badge-check spray-can hand-heart
  hand-coins banknote wallet key rotate-ccw file-text book-open clipboard-list list-checks house
  home heart sun lightbulb activity waves audio-waveform zap magnet baby ruler plug thermometer`.
- `check-circle`, `home`, `alert-triangle` (the names in contracts §2) are aliases of Lucide's
  current `circle-check`, `house`, `triangle-alert`.
- Suggested category icons: světelná `sun`, frekvenční `activity` (or `audio-waveform`),
  magnetoterapie `magnet`, pro těhotné `baby`. Trust row: `hand-heart` (osobní předání),
  `hand-coins` (vratná kauce), `spray-can` or `badge-check` (zkontrolováno a vyčištěno),
  `book-open` (návod v češtině). Availability: `circle-check` (skladem, `text-uspech`), `clock`
  (vypůjčeno), `circle-help` (na dotaz).
- Not included, on purpose: `sparkles` (hype), pills/syringes/viruses/stethoscopes (medical
  claims). Adding one: import, add to the union, add to `SOURCES`, show it in the styleguide.

**`<EcgDivider class? />`** (`src/components/decor/EcgDivider.astro`)
- 2 px `srdce` rule with the logo's ECG blip, the blip a third of the way in (as the line enters
  the heart). Inline SVG, `aria-hidden`, not an `<hr>`. The blip is fixed-size; only the rules
  stretch.
- Light grounds only (papir, led). At most once or twice per page. Spacing is the caller's
  (`class="my-12"`); put it inside `.wrap` to align with content. No animation.

---

## 6. Motion

**CSS gate, JS trigger, nothing else.**

- Reveal contract with `src/scripts/motion.ts`: an inline `<head>` script adds `js-motion` to
  `<html>` and arms a watchdog that removes it if the module has not booted; motion.ts adds
  `is-revealed` to each `[data-reveal]` element as it enters the viewport (or animates it with
  inline styles, which win). The hidden state (`opacity: 0; translateY(8px)`) exists **only**
  under `.js-motion` **and** `prefers-reduced-motion: no-preference`; no JS, failed JS or reduced
  motion all end with the content visible. One reveal, small; section entrances only.
- `prefers-reduced-motion: reduce` collapses every animation and transition to 0.01 ms globally.
- ⚠ **Longhands only** for any CSS animation (`animation-name`, `-duration`,
  `-timing-function`, `-fill-mode`, `-timeline`, `-range`). The minifier folds a neighbouring
  `animation-timeline` into an `animation:` shorthand, Chromium rejects the result, and the
  effect dies silently in the production build only.
- Hover: colour changes only (buttons, links). Touch devices never get hover-only affordances.
- Banned: parallax, counting numbers, hero entrance animation, carousels, autoplay, pulsing or
  beating hearts/ECG lines (a beating heart on a health-adjacent site reads as a claim).

---

## 7. Checklist before any component is merged

- [ ] No hex, no `rgb()`, no raw px for colour, type or radius; no arbitrary `[…]` colour/size
      values. Tokens and global classes only.
- [ ] Text contrast ≥ 4.5:1 against the table in §1.1 (including on `led` bands and the dark band)
- [ ] `azur` is never text or a lone icon on a light ground; `srdce` appears only in the logo,
      `EcgDivider` or the ECG glyphs
- [ ] On `.section--inkoust`: secondary text is `text-led`, not `text-inkoust-jemny`
- [ ] Type from the scale (§3.1); weights 400/600 only; serif only for h1–h3 (and only 600)
- [ ] Nothing below 16 px; body copy ≤ 65ch
- [ ] Links underlined; every tap target ≥ 48 px (`.btn`, menu rows, close buttons, sticky bar)
- [ ] Status never by colour alone: glyph + words (`.badge`, errors with `circle-alert` + text)
- [ ] Every `<img>` via `astro:assets` with width/height and Czech alt; device photos in `.tile`
- [ ] Decorative SVG `aria-hidden="true"`; icons never the only label of a control
- [ ] Keyboard focus visible on papir, led, bila **and** the dark band (don't override `outline`)
- [ ] Content complete with JS off and with `prefers-reduced-motion: reduce`; no `opacity: 0`
      outside the `.js-motion` gate; CSS animations written in longhands
- [ ] Czech typography: NBSP after one-letter words and in number + unit; „quotes“; en dash
- [ ] No hype: no "BEST" badges, crossed-out prices, countdowns, sparkles, glowing renders
- [ ] Renders at 360 px with no horizontal scroll; checked on `/dev/styleguide` patterns
