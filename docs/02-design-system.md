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

Direction (plan §6, revised 2026-12-03 in the visual refresh): *trustworthy, but with a pulse.*
Older adults and expectant mothers, mostly on phones. Clarity first, then character: a
grotesque display face set big and tight, mono uppercase labels as a technical accent, a pastel
accent per category with its own line-art figure, a blueprint grid behind page tops, dark rounded
"sheets" for the process, and a handful of motions that each run once (§6). The palette comes
from the logo; the signature is still the logo's ECG line; corners are generous (cards 24 px,
sheets 36 px, buttons pill-shaped).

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
| `noc` | `#06282D` | – | dark ground: `.section--inkoust` sheets, footer, top bar |
| `noc-svetla` | `#0D363C` | – | a raised surface on `noc` |
| `mlha` | `#A9C7CA` | – | secondary text on `noc` (8.7:1) / `noc-svetla` (7.6:1) |
| `linka-tma` | `rgb(233 249 251 / 0.14)` | `led` at 14 % | hairlines and the grid on dark (decorative) |
| `slunce` / `slunce-tmava` | `#FFE9B5` / `#8A4B00` | – | accent fill / ink: světelná terapie |
| `fialka` / `fialka-tmava` | `#E8E4FF` / `#4B3BC4` | – | accent fill / ink: magnetoterapie |
| `ruze` / `ruze-tmava` | `#FFE4E0` / `#A8324A` | – | accent fill / ink: pro těhotné |

Also present: `transparent`, `current`, `inherit` (utility plumbing, not colours).

**Category accents** (`src/lib/category-theme.ts`): each category has a pastel *fill* and an
*ink* (frekvenční `led`/`mor`, světelná `slunce`/`slunce-tmava`, magnetoterapie
`fialka`/`fialka-tmava`, pro těhotné `ruze`/`ruze-tmava`) and a line-art motif for
`<CategoryArt>`. `themeStyle(theme)` sets `--cat-fill` / `--cat-ink` on an element; components
read those, never the raw tokens. Text on a fill is `inkoust` (≥ 11:1); the ink on its own fill
measures 5.4–6.2:1, so it may carry labels and small accents. A new category without an entry
falls back to `led`/`mor`/waves.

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
| `papir` | `noc` | 15.3 | text on the dark sheets and footer | AAA |
| `azur` | `noc` | 9.2 | eyebrows, mono labels, focus ring, primary-button fill on dark | AAA |
| `mlha` | `noc` / `noc-svetla` | 8.7 / 7.6 | secondary text on dark | AAA |
| `inkoust` | `slunce` / `fialka` / `ruze` | ≥ 11 | text on the category fills | AAA |
| `slunce-tmava` / `fialka-tmava` / `ruze-tmava` | own fill | 5.7 / 6.2 / 5.4 | labels and line art on a category fill | AA |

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
| Dark band, footer | `.section--inkoust` (`noc` ground) | re-points text, links, focus and buttons (§5.1) |
| Sheet | `.section--sheet` with `.section--inkoust` or `.section--led` | inset from the screen edge, `rounded-2xl` |
| Card | `.card` (`bila`) | on any ground |
| Photo tile | `.tile` (`bila` with a faint dot grid) | |
| Category tile | `--cat-fill` (via `themeStyle`) | bento tiles, catalogue shelves, category hero |

**On the dark band:** body text is inherited `papir`; secondary text is `mlha`
(`text-inkoust-jemny` is re-pointed to it there), **never** a light-ground grey. Links are
`papir`. Focus ring, eyebrows and mono labels are `azur`.

---

## 2. Layout

| Token | Value | Use |
|---|---|---|
| `max-w-site` / `.wrap` | 80rem (1280 px) | outer container; `.wrap` adds gutters 1.25rem → 2rem at `md` |
| `max-w-prose` | 65ch | hard maximum measure for copy (`p` and `.prose` already apply it) |
| `sm` | 40rem (640) | large phone |
| `md` | 48rem (768) | tablet |
| `lg` | 64rem (1024) | laptop; body and lead step up |
| `xl` | 80rem (1280) | wide |

`.section` vertical rhythm: 64 / 88 / 112 px at base / `md` / `lg` (`.page-head` starts closer
to the header: 32 / 48 px). Design mobile-first; check 360 px. Tailwind's spacing scale (`p-4`, `gap-6`, `mt-8` …) is kept as is.

---

## 3. Typography

**One family for everything: Hanken Grotesk (400–700)**, self-hosted, subset, preloaded. The
hierarchy comes from size and weight, not from a second face. (Until 2026-12-03 the site used
Source Serif 4 and Atkinson Hyperlegible Next; the visual refresh briefly used Bricolage
Grotesque + Figtree + Geist Mono, replaced on 2026-12-04 for a calmer, cleaner page.)

### 3.1 Scale

Body steps are fixed; headings are fluid (`clamp()`) between a phone and a 1440 px laptop, so
they need no media-query step-downs. Below `lg`, body and lead are 18 / 21 (the `--text-body` /
`--text-lead` variables are redefined on `:root`, so the utilities follow automatically).

| Utility | Phone | Laptop | Line height | Use |
|---|---:|---:|---:|---|
| `text-label` | 15 | 15 | 1.3 | short labels only (`.label`) |
| `text-caption` | 16 | 16 | 1.45 | helper text, captions, badges. Nothing in running text is smaller |
| `text-body` | **18** | **20** | 1.6 | body default |
| `text-lead` | 21 | 24 | 1.5 | intro paragraphs |
| `text-title-s` | 24 | 24 | 1.18 | card headings, h3 on phones |
| `text-title-m` | 28 | 36 | 1.1 | h3 |
| `text-title-l` | 30 | 44 | 1.04 | h2 |
| `text-display` | 36 | 56 | 1.02 | h1 on inner pages |
| `text-hero` | 38 | 68 | 1.02 | the home h1 |

Headings are sized in the base layer, so a bare `<h2>` is already right; use the utilities only
when the visual level differs from the semantic one. h1–h3 are bold (700) with −0.02 em
tracking. Headings take `text-wrap: balance`, paragraphs `pretty`.

### 3.2 Weights

400, 500, 600, 700 (`font-normal` … `font-bold`); the face has nothing heavier.
`font-synthesis: none` is set so a missing weight looks wrong instead of rendering a smeared
fake. Text 400, labels 500, buttons and h4 600, h1–h3 700.

**Labels** (`.label`): 15 px, 500, sentence case, normal tracking. No uppercase, no mono.
**Eyebrows** (`.eyebrow`): 16 px semibold `mor` line above a heading, used sparingly.

### 3.3 Fonts: pipeline and budget

`npm run build:fonts` ([`tools/build-fonts.mjs`](../tools/build-fonts.mjs)) downloads the
upstream variable TTFs from `google/fonts`, subsets them to
[`tools/charset.mjs`](../tools/charset.mjs), enforces the budget, and runs
`npm run verify:fonts`, which parses each woff2's `cmap` and fails if a Czech letter or Czech
punctuation mark is missing.

| File | Axes | Size | Budget |
|---|---|---:|---:|
| `hanken-grotesk-var.woff2` | `wght` 400–700 (live) | **14.4 kB** | 28 kB |

Decisions:
- **One variable file, weight axis live**: one request, one preload, 14 kB for the whole type
  system (the three-face set it replaced was 47 kB).
- **Hanken Grotesk over Instrument Sans** (the other finalist): Hanken has `≈ µ μ ² ±`, which
  the price hint and the device specs use; Instrument Sans has none of them.
- **`noLayoutClosure`.** The subsetter does not pull in glyphs reachable only through OpenType
  features (fractions, superiors, ligatures). Kerning is kept. Lost: automatic fi/fl ligatures
  and `frac`, neither used.
- **Budget 28 kB per face.**
- `font-display: swap` with system sans fallbacks.

**Charset** (160 codepoints): Basic Latin, NBSP, soft hyphen; the 30 Czech accented letters;
Slovak `ä ĺ ľ ŕ ô` + capitals; `– — ‘ ’ ‚ “ „ … • · §`; U+202F and U+2009; `© ° × € ≈ ± ² ³ µ μ`.
German and Polish (Hermanka's extras) are gone.

⚠ **Google's `latin-ext` alone is not Czech.** `á é í ó ú ý` are in `latin`, `č ď ě ň ř š ť ů ž`
in `latin-ext`. Our subset spans both as one file per face.

**Known upstream gaps:** no U+202F narrow no-break space and no U+2009 thin space (they fall
back to the system font, where a space is a space). `≈ µ μ ² ± ‰` are all present, so the
Greek `μ` still in "2–25 μm" renders correctly; `µ` (U+00B5, the micro sign) remains the
preferred spelling. cs-CZ number formatting uses U+00A0, which the face has.

⚠ **Caching.** `/fonts/*` is served `immutable` for a year under a stable name. Fine before launch;
**after launch a changed subset must ship under a new file name** (and the `@font-face`, the
BaseLayout preload and the `verify:fonts` script follow).

### 3.4 Czech typographic rules

- NBSP after one-letter words (`v k s z o u a i`) and between number and unit:
  `130&nbsp;Kč`, `s&nbsp;filtrací`. Data strings go through `nbsp()` from `src/lib/typo.ts`.
- Quotes „takto“ (‚jednoduché‘). En dash with spaces – never an em dash.
- Prices, dates, specs: tabular figures (`table`, `time`, `.tabular` already have them).
- No tracked capitals in anything longer than a label: buttons, headings and text are sentence
  case. Capitals are harder to read for exactly the people this site is for; the mono labels
  (§3.2) are the one, short, exception.

---

## 4. Detail

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 8 px | inputs, small chips |
| `rounded-md` | 12 px | small panels, icon tiles |
| `rounded-lg` | 16 px | photo tiles inside cards |
| `rounded-xl` | 24 px | cards, bento and category tiles |
| `rounded-2xl` | 36 px | sheets, the category hero, the footer's top corners |
| `rounded-pill` | 999px | buttons, badges, chips, round icon buttons |
| `shadow-raised` | soft, inkoust-tinted | cards (default on `.card`) |
| `shadow-lift` | deeper, longer | hovered cards, the hero deck, the price card |
| `shadow-float` | deeper | sticky order bar, menus, dialogs |

Shadows are tinted with `inkoust`, never neutral black (black goes grey on a warm ground). Easing
tokens: `ease-out`, `ease-emphasized`, `ease-spring` (a small overshoot, for arrows and icons).


---

## 5. Components

### 5.1 Global classes (`global.css`, use them, do not redefine)

| Class | What it is |
|---|---|
| `.wrap` | site container + gutters |
| `.section` | vertical rhythm (padding only) |
| `.section--led` | `led` band |
| `.section--inkoust` | dark `noc` ground; **any** dark region, footer included, carries it (no padding of its own). Inside it: text `papir`, links `papir`, secondary `mlha`, focus `azur`, buttons switch to their dark variants, `.eyebrow` → `azur` |
| `.section--sheet` | with `--inkoust` or `--led`: inset from the screen edge, `rounded-2xl` |
| `.section--pisek` | warm `pisek` band; alternates with the plain ground on the homepage |
| `.page-head` | the top of an inner page (breadcrumbs + h1): starts closer to the header |
| `.btn` | inline-flex, **min-height 48 px**, pill, 2 px border, body face 600; hover lifts 1 px. Put `<Icon class="btn-arrow">` inside for an arrow that nudges on hover |
| `.btn--primary` | `mor` fill + `bila` text (5.98:1) with a soft teal glow, hover `mor-tmava`. On dark: `azur` fill + `noc` text |
| `.btn--secondary` | `inkoust` outline; hover fills. On dark: `papir` outline |
| `.btn--ghost` | underlined text button with a full 48 px target; `mor-tmava` (on dark `papir`) |
| `.btn--lg` | min-height 56 px, `text-lead` |
| `.link` | explicit link styling (same as a bare `<a>`); 48 px hit box on touch, **single-line links only** |
| `.link-arrow` | "Všechny přístroje →": semibold, underline in `linka`, the arrow nudges on hover |
| `.card` | `bila`, 1 px `linka`, `rounded-md`, no shadow, flex column. **Only for functional panels** (the order form, the price list, the call box, an aside). Content sections, product items and categories are never boxed |
| `.tile` | 4:3 photo tile: `bila` with a faint dot grid and an inset hairline, `rounded-lg`; the `<img>` inside is absolutely positioned, `object-fit: contain`, inset, `mix-blend-mode: multiply`. A non-image child is centred |
| `.badge` | pill, `bila`, `linka` edge, caption 600. Colour with a text utility: `class="badge text-uspech"`. Always glyph + words |
| `.chip` | pill-shaped jump link, 48 px tall, `led` fill; hover `mor` |
| `.label` | 15 px, 500, sentence case (§3.2) |
| `.eyebrow` | 16 px semibold `mor` line above a heading (on dark `azur`); sparingly |
| `.prose` | markdown bodies: margins, list markers, blockquote, `hr`, tables |
| `.sr-only` | visually hidden |
| `.js-motion` + `[data-reveal]` / `[data-reveal-stagger]` / `[data-draw]` | reveal gate (§6) |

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
  The wordmark "Home therapy / equipment" is live text in Hanken Grotesk 700 (−0.025 em),
  stacked on two lines (≈ the mark's height).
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

**`<EcgDivider class? draw? />`** (`src/components/decor/EcgDivider.astro`)
- 2 px `srdce` rule with the logo's ECG blip, the blip a third of the way in (as the line enters
  the heart). Inline SVG, `aria-hidden`, not an `<hr>`. The blip is fixed-size; only the rules
  stretch.
- Light grounds only (papir, led). At most once or twice per page. Spacing is the caller's
  (`class="my-12"`); put it inside `.wrap` to align with content.
- `draw`: the rules extend and the blip traces itself **once** when it scrolls into view. It
  never loops or pulses.

**`<CategoryArt motif />`** (`src/components/decor/CategoryArt.astro`)
- Line-art figure per category motif (`vlny` sine waves, `paprsky` rays, `pole` field lines
  around a magnet, `kruhy` rings), 320×200, `currentColor`, `aria-hidden`. Colour it with
  `color: var(--cat-ink)`; fade it away from text with `mask-image`, never let it cross copy.
- Inside an element with `.has-art`, it moves gently on hover (pointer devices, motion allowed).

**Page building blocks (visual refresh, calm version):** `home/Hero` (headline, lead, two
buttons; the four fields as a 2 × 2 of photos on their colours, each a link), `home/WhyRent`
(centred heading + four icon reasons), `home/PickupBlock` (pickup facts + `PickupMap`),
`PickupMap` (a real map of Brno as a static picture from `npm run build:map`, OpenStreetMap
attribution, link out to Mapy.com; no embed, no pin until the address is public),
`product/ProductCard` (no box: picture on the category colour, then category, name, summary,
price), `product/CategoryShelf` (heading row under a rule + device grid), `product/TrustBadges`
(five plain icon facts), `product/HowItWorks` (numbered nodes on a line that draws in once),
`product/FaqList`.

---

## 6. Motion

**Quiet.** Things do not move to get attention. Like Hermanka: content fades in once, hover
states answer the pointer, and that is all. The site is complete without any of it.

- Reveal contract with `src/scripts/motion.ts`: an inline `<head>` script adds `js-motion` to
  `<html>` and arms a watchdog that removes it if the module has not booted; motion.ts adds
  `is-revealed` to each `[data-reveal]`, `[data-reveal-stagger]` and `[data-draw]` element as
  it enters the viewport. Hidden states exist **only** under `.js-motion` **and**
  `prefers-reduced-motion: no-preference`; no JS, failed JS or reduced motion all end with the
  content visible.
- What exists, and all that exists:
  - `[data-reveal]`: a 1.25 rem fade-up, 700 ms, once. Section-sized blocks only.
  - `[data-reveal-stagger]`: its children follow each other (80 / 160 / 240 ms). Grids of items.
  - `[data-draw]`: the HowItWorks line extends once.
  - `html.is-scrolled`: the header gets its hairline and backdrop once the page has moved.
  - Hover (pointer devices only): pictures zoom to 1.04, item names underline, buttons and
    `.link-arrow` nudge their arrow.
- Not used, on purpose: rotating words, marquees, pinned or horizontal scroll, counters,
  cursor-following pictures, magnetic buttons, ambient loops, split-text headings, a header that
  hides itself. They were tried in the visual refresh and read as decoration, not as the site.
- `prefers-reduced-motion: reduce`: everything sits still and fully visible.
- ⚠ **Longhands only** for any CSS animation (`animation-name`, `-duration`,
  `-timing-function`, `-fill-mode`), and never all of them on one rule. The minifier folds a
  complete set into an `animation:` shorthand, which can break in the production build only.
  Check the built CSS for `animation:` after touching motion.
- ⚠ Astro renders `data-x={false}` as `data-x="false"`, which still matches `[data-x]`. Use
  `data-x={cond ? '' : undefined}` for boolean data attributes.
- Banned: autoplay video, sound, scroll-jacking, and a beating heart (on a health-adjacent site
  it reads as a claim).

---

## 7. Checklist before any component is merged

- [ ] No hex, no `rgb()`, no raw px for colour, type or radius; no arbitrary `[…]` colour/size
      values. Tokens and global classes only.
- [ ] Text contrast ≥ 4.5:1 against the table in §1.1 (including on `led` bands and the dark band)
- [ ] `azur` is never text or a lone icon on a light ground; `srdce` appears only in the logo,
      `EcgDivider` or the ECG glyphs
- [ ] On `.section--inkoust`: secondary text is `mlha` (or `text-inkoust-jemny`, re-pointed there)
- [ ] Category colours through `themeStyle()` / `--cat-fill` / `--cat-ink`, not raw tokens
- [ ] Type from the scale (§3.1); display face for headings, mono only for short `.label`s
- [ ] Nothing below 16 px except 15 px mono labels; body copy ≤ 65ch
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
