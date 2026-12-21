# Contracts — read before touching anything

The site is built by several agents in parallel. This file is the interface between them.
**If you need something that is not here, do not invent a parallel version — use the closest
contract and leave a `// CONTRACT-NOTE:` comment explaining the gap; the orchestrator resolves it.**

Short brief: [00-brief.md](00-brief.md). Plan with all decisions: [00-plan.md](00-plan.md).
Open client facts: [todo-klient.md](todo-klient.md). Hermanka originals to adapt from:
`reference/hermanka/src/**` (read-only; never import from `reference/`).

---

## 0. Global rules

- Astro 7 static, Tailwind v4 tokens in `@theme` (default namespaces reset to `initial` — only our
  tokens exist). **No React/Vue/Svelte.** JavaScript only where listed in §6.
- Language: Czech UI and content. `<html lang="cs">`. Brand name stays English:
  **Home therapy equipment** (never translate, never abbreviate in UI).
- Every `<img>` via `astro:assets` `<Image>`/`<Picture>` with width/height and Czech alt.
- Czech typography: run user-visible strings through `nbsp()` from `src/lib/typo.ts` where they
  come from data; in hand-written markup use `&nbsp;` after one-letter words (v, k, s, z, o, u, a, i)
  and between number and unit (`130&nbsp;Kč`). Quotes „…“. No em dash in rendered text; use en dash
  `–` with spaces.
- Tokens or nothing: no raw hex, no raw px for colour/type/radius in components.
- Path alias `@/*` → `src/*`.
- Health-claims rule (copy): describe the device and the manufacturer's stated purpose; never
  promise treatment/cure/effects; no disease or pathogen claims.
- Missing client facts: data field `null` + UI fallback text; record the item in
  `docs/todo-klient.md`. In code comments mark with `TODO(klient):`.

## 1. Design tokens (`src/styles/global.css`, owner: Design agent)

Colour utilities: `bg-*`, `text-*`, `border-*` with these names only:

| Token | Role |
|---|---|
| `papir` | page ground (warm off-white) |
| `led` | alternating bands, photo tiles (logo's pale cyan) |
| `azur` | brand fill: icons, illustration, tile accents — never text |
| `mor` | primary buttons, links, focus ring |
| `mor-tmava` | hover/active for `mor`; text-on-light emphasis |
| `inkoust` | body text, dark ground (footer) |
| `inkoust-jemny` | secondary text (must still pass 4.5:1 on papir and led) |
| `srdce` | logo red: heart/ECG motif, thin accent line only — never buttons/prices/text blocks |
| `chyba` | form error text/border (always with icon + words) |
| `uspech` | availability "skladem" glyph/text (passes 4.5:1) |
| `linka` | hairlines, table rules |
| `bila` | pure white (cards on led bands) |

Fonts: `font-display` (Source Serif 4, 600) for h1–h3; `font-body` (Atkinson Hyperlegible Next,
400/600) for everything else.
Text sizes: `text-caption`, `text-body`, `text-lead`, `text-title-s`, `text-title-m`,
`text-title-l`, `text-display`. Weights: `font-normal`, `font-semibold`.
Radius: `rounded-sm` (8px), `rounded-md` (12px), `rounded-lg` (16px), `rounded-pill`.
Shadows: `shadow-raised`, `shadow-float`. Breakpoints `sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem.
Containers: `max-w-site`, `max-w-prose`.

Global classes (defined in `global.css`, use them, do not redefine):
`.wrap` (site container + gutters), `.section` (vertical rhythm), `.section--led` (led band),
`.section--inkoust` (dark band), `.btn` + `.btn--primary` / `.btn--secondary` / `.btn--ghost` /
`.btn--lg`, `.link`, `.card`, `.tile` (led photo tile, rounded-lg, object-fit contain),
`.badge`, `.eyebrow`, `.prose` (markdown bodies), `.sr-only`, `.js-motion` reveal gate
(`data-reveal` attribute on elements).

## 2. Shared components owned by the Design agent

| File | Props | Notes |
|---|---|---|
| `src/components/Logo.astro` | `{ variant?: 'full' \| 'mark'; class?: string }` | Mark + wordmark "Home therapy equipment" as live text. Uses `src/assets/brand/logo-mark.png` (Assets agent) or an inline SVG redraw of the mark |
| `src/components/Icon.astro` | `{ name: IconName; class?: string; ...rest }` | Interface icons; spread `...rest` |
| `src/components/IconLucide.astro` | `{ name: LucideName; class?; size? }` | `?raw` lucide-static import, zero JS. Export the `LucideName` union |
| `src/components/decor/EcgDivider.astro` | `{ class?: string }` | Thin ECG line from the logo, inline SVG, `aria-hidden`, colour `srdce` |

Icons needed at minimum: phone, mail, map-pin, clock, calendar, check, check-circle, x,
chevron-down, chevron-right, arrow-right, menu, package, shield-check, sparkles(no — avoid),
hand-heart, home, sun (světelná), activity/waves (frekvenční), magnet (magnetoterapie),
baby (pro těhotné), file-text, download, info, alert-triangle, user, message-square.

## 3. Content collections (`src/content.config.ts`, owner: Data agent)

```
src/content/products/{slug}.md      # one file per device; filename = slug
src/content/categories/{slug}.yaml  # one file per category; filename = slug
src/content/faq.yaml                # global FAQ, array
```

**categories** (yaml): `name` (e.g. "Světelná terapie"), `h1` ("Pronájem přístrojů pro světelnou
terapii"), `metaTitle?`, `metaDescription` (140–160 chars), `intro` (markdown string, 150–300 words),
`icon` (LucideName), `order` (number), `faq` (array of {q, a}, may be empty).

**products** (md frontmatter; body = "Popis zařízení" markdown):
```yaml
name: Biolampa Bioptron            # short display name
h1: Pronájem biolampy Bioptron     # optional; default "Pronájem {name}"
model: null                        # exact model, null = TODO(klient)
manufacturer: Bioptron AG (Zepter Group)
category: svetelna-terapie         # reference('categories')
order: 10
summary: …                         # 1 sentence ≤ 160 chars, for cards + hero
metaTitle: null                    # optional override; default from src/lib/seo.ts
metaDescription: …                 # 140–160 chars
images:                            # first = primary; paths relative to the .md file; MAY BE EMPTY (no photo yet → placeholder tile)
  - src: ../../assets/products/bioptron-univerzalni.jpg
    alt: …                         # Czech, descriptive
variants:                          # ≥1; first variant drives "od …"
  - id: univerzalni
    name: Univerzální
    price: 130                     # Kč, integer; null = "cena na dotaz"
    unit: den                      # den | mesic | tehotenstvi
    note: null                     # optional, e.g. "včetně PC s aplikací"
deposit: null                      # Kč integer; null = "výše kauce dle zařízení – sdělíme při potvrzení"
minPeriod: null                    # e.g. "7 dní"; null = not shown
availability: skladem              # skladem | vypujceno | na-dotaz
availableFrom: null                # ISO date when vypujceno
inBox: []                          # strings
intendedUse: …                     # manufacturer's stated purpose, neutral, 1–3 sentences
specs: []                          # [{label, value}]
manuals: []                        # [{title, file}] file = "/docs/…pdf" (public/)
safety: []                         # warnings/contraindications (manufacturer's)
faq: []                            # [{q, a}] device-specific
related: []                        # product slugs
draft: false
reviewNotes: null                  # NOT rendered: notes for client (rewritten claims, open facts)
```

**faq.yaml**: array of `{ id, topic: 'pronajem' | 'kauce' | 'vyzvednuti' | 'zarizeni', q, a }`.

## 4. Library (`src/lib/*`, owner: Data agent)

| Module | Exports |
|---|---|
| `content.ts` | `getProducts()` (non-draft, by `order`), `getProduct(slug)`, `getCategories()` (by order), `productsInCategory(catSlug)`, `productUrl(slug)` → `/pronajem/{slug}`, `categoryUrl(slug)` → `/{slug}`, `getGlobalFaq(topic?)` |
| `price.ts` | `formatCzk(n)` → "1 800 Kč" (cs-CZ, no-break spaces), `unitLabel(unit)` → "den" / "měsíc" / "celé těhotenství", `formatVariantPrice(v)` → "130 Kč/den" / "1 500 Kč za celé těhotenství" / "Cena na dotaz", `fromPrice(product)` → "od 130 Kč/den", `perDayHint(v)` → "≈ 60 Kč/den" (mesic only, else null), `depositLabel(product)` |
| `typo.ts` | `nbsp(text)` (one-letter words + number–unit), `stripMd(text)` for meta/JSON-LD |
| `seo.ts` | `productTitle(p)` → "Pronájem {name} v Brně – od 130 Kč/den" (≤ 60 chars before the site suffix; falls back to shorter forms), `categoryTitle(c)`, `SITE_SUFFIX` = " \| Home therapy equipment" |
| `jsonld.ts` | `organization()`, `website()`, `breadcrumbs(items: {name, url}[])`, `productNode(p, category)`, `faqPage(items)`, `graph(...nodes)` → `{ '@context', '@graph' }`. Product = `Product` + one `Offer` per variant with `businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut'`, `priceSpecification: UnitPriceSpecification {price, priceCurrency:'CZK', unitCode: DAY \| MON, referenceQuantity}`, availability mapped (skladem→InStock, vypujceno→OutOfStock, na-dotaz→PreOrder... use `BackOrder`), `seller` → organization `@id`. No Medical* types. Offers with price null are omitted. |

`src/data/site.ts` (owner: Data agent) exports `SITE`, `COMPANY`, `PICKUP`, `ORDER_ENDPOINT`,
`WEB3FORMS_ACCESS_KEY: string | null`, `GTM_ID: string | null`, `SOUHLAS`, `NAV`, `FOOTER_NAV`,
`VOP`. Unknown values are `null`. Known facts: company Inrespect s.r.o., IČO 27693384, sídlo
Preslova 393/18A, 602 00 Brno; not a VAT payer (prices final); pickup in Brno only; VOP v1.0 valid
from 1. 8. 2026.

`NAV`: Přístroje `/pronajem`, Jak to funguje `/jak-to-funguje`, Časté dotazy `/caste-dotazy`,
Kontakt `/kontakt`. Header CTA: "Objednat" → `/objednavka`.

### 2.1 Design system as built in Wave 1 (overrides §1–§2 where they differ)

Full reference: `docs/02-design-system.md` (palette + contrast table, type scale, §7 checklist).
Live demo: `/dev/styleguide`.

- **`Logo`** also takes `tone?: 'light' | 'dark'`. Use `<Logo tone="dark" />` on `.section--inkoust`
  (footer). The mark is an inline SVG; `src/assets/brand/logo-bila.png` is NOT a dark-ground logo,
  so never use it.
- **`Icon`** takes `IconName = 'ekg' | 'srdce-ekg' | LucideName`; both icon components take
  `size`, `strokeWidth`, `label` (accessible name; omit for decorative). `LucideName` is a
  70-name union exported from `IconLucide.astro`. **A category `icon` must be in that union**
  (the content schema accepts any Lucide name, the component does not).
- **`text-body` / `text-lead`** are responsive by themselves (18/22 px → 20/25 px at `lg`).
  Don't add breakpoint overrides.
- Form controls have base styles (48 px, red border on `aria-invalid="true"`): use plain
  `<input>`/`<select>`/`<textarea>`, don't restyle them.
- `html.nav-open` exists for the mobile menu (`motion.ts`).
- **Lightbox CSS is not in `global.css`.** Scope it inside `Lightbox.astro`.
- **BaseLayout must:** preload both `/fonts/*.woff2` with `crossorigin`; add the inline `<head>`
  script that sets `js-motion` on `<html>` plus a watchdog that removes it if `motion.ts` doesn't
  boot; `motion.ts` adds `.is-revealed` to `[data-reveal]` elements as they enter the viewport.
- **Fonts lack U+00B5 (µ), U+202F and soft hyphen.** Write micro as Greek `μ` (U+03BC), e.g. `μT`.
- `/fonts/*` is cached immutable under stable names: changing a subset after launch means a new
  file name (and updating the `verify:fonts` npm script).

### 4.1 Data + library as built in Wave 1 (overrides the tables above where they differ)

Read the source for full signatures; the JSDoc on every export is the reference.

- **Extra modules:** `src/lib/model.ts` (shared enums + plain types, no Astro imports) and
  `src/lib/urls.ts` (route builders). `content.ts` re-exports `productUrl`, `categoryUrl`,
  `orderUrl(slug?)`, `absoluteUrl(path)`; also `getCategory(slug)`, `getProductCategory(p)`,
  `getRelated(p, limit = 3)`, types `Product`, `Category`, `GlobalFaq`.
- **price.ts:** every product helper takes the entry *or* its `.data`. Also `formatNumber`,
  `leadVariant(p)`, constants `PRICE_ON_REQUEST`, `DEPOSIT_ON_REQUEST`
  ("Výši kauce sdělíme při potvrzení objednávky"), `DEPOSIT_LABEL` ("Vratná kauce").
  `fromPrice()` prefixes "od" only for `den`/`mesic`; a `tehotenstvi` price is one flat fee →
  "1 500 Kč za celé těhotenství". `depositLabel()` returns "Bez kauce" for 0.
- **seo.ts:** `productTitle()` builds from `h1` when it starts with "Pronájem" (correct Czech
  case: „Pronájem biolampy Bioptron v Brně – od 130 Kč/den“). Also `withSiteSuffix(title)`,
  `TITLE_MAX = 60`.
- **jsonld.ts:** `breadcrumbs()` and `faqPage()` return `null` for empty input; `graph()` drops
  nulls, flattens arrays, merges nested graphs and de-duplicates by `@id`. `ORG_ID`,
  `WEBSITE_ID` exported. `tehotenstvi` → no `unitCode`, `unitText: "celé těhotenství"`.
  `na-dotaz` → `BackOrder`. Organization is a `LocalBusiness` only once `PICKUP.address` is set.
  It uses `/apple-touch-icon.png` as the logo.
- **site.ts additions:** `NAV_CTA`, `SITE.tagline` (delivery promise removed, todo #6),
  `SITE.telHref`, `PICKUP.addressFallback` / `hoursFallback`, `COMPANY.dphNote`,
  `COMPANY.sidlo.text`, `VOP.platnostOdText`, types `NavLink`, `NavGroup`.
- **`SOUHLAS` has two halves:** cookie consent for the GTM loader, Hermanka shape
  (`klic: 'hte-souhlas'`, `verze`, `platnostMs`, `ga4Id`; **skip the `ga-disable-` switch while
  `ga4Id` is null**), and the form texts `SOUHLAS.vop` / `SOUHLAS.osobniUdaje`, each
  `{ pred, odkaz, href, za }` rendered as one sentence with a link.
- **Schema strictness:** unknown frontmatter keys fail the build; `slug` in frontmatter is
  rejected (filename is the slug); `metaDescription` 110–170 chars (aim for 140–160);
  `summary` ≤ 160; `manufacturer` nullable; `manuals[].file` must be `/docs/….pdf` or https;
  category `icon` must be a real lucide-static name.
- **`faq` collection** is empty until `src/content/faq.yaml` exists (Copy, Wave 2); until then
  `getGlobalFaq()` logs "collection faq does not exist or is empty". Harmless.
- **Build report:** `tools/todo-report.mjs` is wired into `astro.config.mjs`. It counts a
  marker only as `TODO(klient):` with the colon, outside backticks.

## 5. Layout + components (owners per §7)

**`src/layouts/BaseLayout.astro`** props:
`{ title: string; description: string; ogImage?: string; noindex?: boolean; jsonld?: object | object[]; }`
— appends `SITE_SUFFIX` unless `title` already contains the brand; canonical from URL; emits
sitewide `organization()` + `website()` graph plus page `jsonld`; GTM consent loader exactly as
Hermanka (renamed `hteMereni`), only when `GTM_ID` set; `<CookieBanner/>` only when `GTM_ID` set.
Slots: default (inside `<main id="obsah">`), `head`.

**`src/components/Breadcrumbs.astro`** `{ items: { name: string; href: string }[] }` — visual only
(last item `aria-current="page"`, not a link). Pages pass the same items to `breadcrumbs()` in
`jsonld`.

**Product UI** (`src/components/product/*`):
| Component | Props |
|---|---|
| `ProductCard.astro` | `{ product: CollectionEntry<'products'>; headingLevel?: 2 \| 3 }` |
| `PriceTable.astro` | `{ product }` — table of variants (name, price, ≈/den hint), deposit row, minPeriod, "Vyzvednutí osobně v Brně" line |
| `AvailabilityBadge.astro` | `{ availability; availableFrom?: Date \| null }` — glyph + text, never colour alone |
| `SpecsTable.astro` | `{ specs: {label, value}[] }` — `<table>`, renders nothing if empty |
| `ProductGallery.astro` | `{ images; name; slug }` — primary large tile + thumbs; triggers carry `data-lightbox data-lightbox-group={slug}` and `href` to the full image |
| `StickyOrderBar.astro` | `{ product }` — mobile only (< md), "od …" + "Objednat" → `#objednat` |
| `HowItWorks.astro` | `{ variant?: 'full' \| 'compact'; headingLevel?: 2 \| 3 }` — 4 steps: Vyberte přístroj → Odešlete objednávku → Vyzvedněte v Brně → Vraťte, kauce zpět |
| `FaqList.astro` | `{ items: {q, a}[]; heading?: string; id?: string }` — `<details>`; `a` is markdown-lite (paragraphs, links) |
| `CategoryCard.astro` | `{ category: CollectionEntry<'categories'>; count: number; from?: string }` |
| `TrustBadges.astro` | `{}` — Osobní předání v Brně · Vratná kauce · Zkontrolováno a vyčištěno · Návod v češtině |
| `CallBox.astro` | `{ heading?: string }` — "Nevíte si rady?" + phone/email from `SITE` (hides missing ones; falls back to link to `/kontakt`) |
| `Disclaimer.astro` | `{}` — short neutral notice consistent with VOP 9.5/10.4 |

**Order form** `src/components/OrderForm.astro`
`{ products: CollectionEntry<'products'>[]; preselect?: { slug: string; variantId?: string }; id?: string; heading?: string }`
Native `<form method="POST" action={ORDER_ENDPOINT}>`, works with JS off. Fields (name attr):
`pristroj` (select; option value = human-readable "Name – Variant (130 Kč/den)"; preselected
server-side from `preselect`), `vyzvednuti` (date, required), `delka` (text, required, e.g.
"14 dní"), `jmeno`*, `email`*, `telefon`*, `zprava`, `souhlas_vop`* (checkbox, links to
`/obchodni-podminky`), hidden `odkud`, `subject`, `from_name`, `redirect`
(→ `/objednavka/dekujeme`), `access_key`, honeypot `botcheck`. Privacy line links
`/ochrana-osobnich-udaju`. Optional enhancement (`/objednavka` only): `?pristroj=slug` preselects.
When `WEB3FORMS_ACCESS_KEY` is null the form still renders; a `data-unconfigured` attribute is set
and in `import.meta.env.DEV` a visible notice says the inbox is not configured yet.

### 5.1 As built in Wave 2 (overrides §5 where they differ)

Read each component's source; these are the facts pages need.

- **BaseLayout**: pass `title` *without* the brand. `jsonld` accepts `object | null | (object|null)[]`
  (so `jsonld={[breadcrumbs(...), faqPage(...)]}` is fine even when one is null). `ogImage` is a
  site-root path or absolute URL (default `/og-default.jpg`). Extra head tags:
  `<Fragment slot="head">…</Fragment>`. The layout already renders header, footer, skip link,
  `<main id="obsah">` and the Lightbox; pages render only their content.
- **Breadcrumbs** `{ items: {name, href}[]; class? }`. For JSON-LD pass the same items to
  `breadcrumbs()` as `{ name, url: absoluteUrl(href) }`. Always start with `{ name: 'Domů', href: '/' }`.
- **Product UI extras**: `PriceTable`/`SpecsTable` `caption?`; `HowItWorks` `heading?` (`''` omits),
  step titles at `headingLevel + 1`; `FaqList` `headingLevel?`, items get anchors `{id}-{n}`;
  `CategoryCard` `headingLevel?` (default 3); cards are fully clickable (one stretched link).
  `CallBox` always renders its own `<h2>`. `TrustBadges` and `Disclaimer` render no heading.
  `ProductGallery` takes `entry.data.images` as is (empty → placeholder) and makes its own
  1600 px lightbox hrefs. `StickyOrderBar` adds its own body padding below `md`.
- **`renderMarkdownLite(source): string[]`** in `src/components/product/markdown-lite.ts`:
  escaped paragraphs + safe `[text](url)` links. Use it for category `intro` and FAQ answers.
- **OrderForm** `{ products; preselect?: { slug; variantId? }; id? = 'objednat'; heading? }`: it
  wraps itself in `<div id={id}>`, so a product page that renders `<OrderForm … />` already has the
  `#objednat` target the StickyOrderBar and "Objednat" buttons link to. Pass **all** products
  (`getProducts()`) plus `preselect`, so a visitor can still switch device.
- **Content**: product prices are never written in body text (they come from `variants`); a
  product's body is rendered with `render(entry)` from `astro:content`. `getRelated(p, 3)`,
  `getProductCategory(p)`, `productsInCategory(slug)`, `getGlobalFaq(topic?)` exist.
- **Facts you may state** about the rental process are the VOP's, with links
  (`/obchodni-podminky#bod-N-M`): contract on confirmation (4.2), price and deposit stated in the
  confirmation (2.2), the rental price is **deducted from the deposit** (6.4, 7) and the rest
  refunded after inspection (6.3, 15.1–15.2; no deadline: 15.1 is still a placeholder),
  personal handover with a protocol (8.1a, 8.2), check on receipt (8.3), return with all
  accessories (13), cancellation 50 % refund if returned within 2 days (16.2), no minimum period
  (12.1). The site says **pickup in Brno only**; never mention delivery. Never say "kauce zpět".

## 6. JavaScript allowance

`src/scripts/motion.ts` (reveals, mobile nav, lightbox), the consent loader + `CookieBanner`
script, `/objednavka` preselect enhancement. Nothing else. No third-party script except GTM after
consent.

## 7. File ownership by wave

| Wave | Agent | Model | Owns (creates/edits only these) |
|---|---|---|---|
| 1 | Design | opus | `src/styles/global.css`, `tools/build-fonts.mjs`, `tools/charset.mjs`, `public/fonts/*`, `src/components/{Logo,Icon,IconLucide}.astro`, `src/components/decor/*`, `docs/02-design-system.md`, `src/pages/dev/styleguide.astro` (noindex; excluded from sitemap; removed before launch) |
| 1 | Data | opus | `src/content.config.ts`, `src/data/site.ts`, `src/lib/*`, `tools/todo-report.mjs`, one sample `src/content/products/_sample.md` (draft: true) + `src/content/categories/*.yaml` stubs |
| 1 | Assets | haiku | `src/assets/products/*`, `src/assets/brand/*`, `tools/build-icons.mjs`, `public/favicon.png`, `public/apple-touch-icon.png`, `public/og-default.jpg`, `public/docs/vop-v1.0.pdf` |
| 2 | Chrome | sonnet | `src/layouts/BaseLayout.astro`, `src/components/{SiteHeader,SiteFooter,Breadcrumbs,CookieBanner,Lightbox}.astro`, `src/scripts/motion.ts`, `src/pages/dev/layout.astro` |
| 2 | Product UI | sonnet | `src/components/product/*`, `src/pages/dev/product-ui.astro` |
| 2 | Order form | sonnet | `src/components/OrderForm.astro`, `src/pages/objednavka/*` |
| 2 | Copy | opus | `src/content/products/*.md`, `src/content/categories/*.yaml`, `src/content/faq.yaml`, `docs/todo-klient.md` |
| 2 | Legal | sonnet | `src/pages/obchodni-podminky.astro` |

Wave 2 note: `BaseLayout.astro` and `Breadcrumbs.astro` start as orchestrator **stubs** with the
contract props, so pages can build before the Chrome agent finishes. Code against the props only.
If a build breaks inside a file another agent is rewriting, wait a minute and retry; don't fix it.
`/dev/*` pages are noindex previews, excluded from the sitemap, and deleted before launch.
| 3 | Home | sonnet | `src/pages/index.astro`, `src/pages/pronajem/index.astro`, `src/components/home/*` |
| 3 | Routes | opus | `src/pages/pronajem/[slug].astro`, `src/pages/[kategorie].astro` |
| 3 | Info | sonnet | `src/pages/{jak-to-funguje,caste-dotazy,kontakt,ochrana-osobnich-udaju,404}.astro`, `public/robots.txt`, `src/pages/llms.txt.ts` |
| all | Orchestrator | — | `astro.config.mjs`, `package.json`, `tools/headers.mjs`, `docs/contracts.md`, `docs/00-plan.md`, git |

Before finishing, every agent runs `npm run check` and `npm run build` and fixes errors **in its own
files**. Errors in someone else's files: report them, do not fix.

**Running Node in an agent shell.** Node was installed after the editor started, so it may be
missing from PATH: in Bash run `export PATH="/c/Program Files/nodejs:$PATH"` first; in PowerShell
`$env:Path = "$env:ProgramFiles\nodejs;" + $env:Path`.

**Building while other agents work.** Several agents run at once and `dist/` is shared, so build
into your own folder: `npx astro build --outDir .qa/build-<your-agent-name>` (`.qa/` is
gitignored). `npm run check` is safe to run anytime. Never start or stop the dev server on
port 4321 (the user is looking at it).

### 7.1 As built in Wave 5 (QA fixes; overrides the sections above where they differ)

Reports: `.qa/reports/{visual,a11y-typo,seo,links-budget}.md` (gitignored); assignments: `.qa/reports/wave5-assignments.md`.

- **Phone type scale is token-based.** Below 640 px `--text-display` is 39 px and `--text-title-l` 31 px (global.css, `:root` in the base layer), so `text-display` / `text-title-l` on a heading steps down exactly like a plain h1/h2. Headings hyphenate (`hyphens: auto`) and every text box breaks long words as a last resort (`overflow-wrap`).
- **`HAS_CONTACT`** (`src/data/site.ts`): `Boolean(SITE.telefon || SITE.email)`. While false, nothing renders „napište nám / zavolejte“ or a Kontakt button that invites questions (CallBox, /objednavka, /dekujeme, /404, /caste-dotazy, product hero); the order form is not a question channel (VOP 4.1). New copy must follow the same rule.
- **`fromPrice(product, { od?: 'auto' | 'always' })`**: „od“ only when the device has more than one priced variant; `'always'` for summaries over several devices (home category cards). Never for `tehotenstvi`.
- **`productNode(product, category, imageUrls?)`**: pass resized URLs (the product page passes `getImage` copies ≤ 1200 px, jpg). Original image files must never be referenced from built HTML.
- **`ProductCard`** has `loading?: 'eager' | 'lazy'` (eager also sets `fetchpriority="high"`); listings pass `eager` to their FIRST card only. No photo → `PhotoPlaceholder.astro` (category icon + „Fotografii přístroje doplníme“), never the „package“ glyph.
- **Typography helper** (`nbsp()`) also binds `minut/hodin/…` to their number and the abbreviations `Dr. MUDr. Ing. Mgr. čl. odst. písm. např. tzv. tj. resp.` to the next word. `<title>` and meta/OG descriptions go through it in BaseLayout.
- **Lightbox**: the `<img class="lb-img">` is created by motion.ts on first open; its CSS is `.lb-figure :global(.lb-img)`.
- **Sticky order bar**: the room for the bar is footer padding (not body padding), plus `scroll-padding-bottom` on `html` so focus is never hidden behind it.
- **`_headers`**: every rule that changes `Cache-Control` starts with `! Cache-Control` (Cloudflare joins repeated headers).
- **Breadcrumbs**: the separator opens each item after the first. **BaseLayout**: CookieBanner renders first in `<body>`; `<main id="obsah" tabindex="-1">`.
- **Removed**: `src/pages/dev/*` (styleguide, layout and product-ui previews) and the `/dev/` lines in robots.txt and the sitemap filter. The font README moved to `docs/fonts.md`.
- **Photos**: `pemf-magnus-pro-x1.jpg` is cropped to the control unit with the „THE POWER TO HEAL“ label blurred (todo-klient #47); `infracervena-lampa-tdp-cq-36.png` is trimmed to the lamp with 4 % padding.
- **Plain zero.** Body text is Atkinson Hyperlegible Next as two static files, `atkinson-hyperlegible-next-400.woff2` and `-600.woff2`, both with an unslashed zero redrawn by `tools/plain-zero.mjs` (client decision 2026-12-04). The variable file is gone, so only weights 400 and 600 exist; never rely on an in-between weight. All three font files are preloaded. Details: `docs/fonts.md`.

### 7.2 Redesign V7 (branch `redesign-v7`; overrides the sections above where they differ)

The client picked V7 from the /dev previews on 2026-12-05: white page, Apple-grey boxes, one typeface, a soft Aurora glow in the "Jak pronájem probíhá" box. Token and class names are unchanged, so every component re-skinned in place.

- **Font.** One family, Hanken Grotesk (variable 400–700, `public/fonts/hanken-grotesk-var.woff2`, OFL), for headings and body; one preload. Its zero is plain, so the 2026-12-04 plain-zero decision holds without a redrawn file. Source Serif 4 and Atkinson Hyperlegible Next are gone. Weights: `normal` 400, `medium` 500, `semibold` 600, `heavy` 650 (h1, `text-display`, `text-title-l`).
- **Colours.** `led` is Apple grey `#f5f5f7`; `inkoust` `#1d1d1f`; `inkoust-jemny` `#6e6e73`; `linka` is `rgb(0 0 0 / .1)`. New `--color-logo` (`#e9f9fb`) is the logo mark's pale-cyan square, used in `Logo.astro` only. `azur` stays fill-only and no longer appears as icon circles.
- **Boxes.** `.section--led` and `.section--inkoust` are rounded boxes inset from the page edge (radius `xl` = 36 px). `.section--aurora` + `<AuroraGlow />` as its first child adds the glow along the top; it holds `HowItWorks` on home, category, device and /jak-to-funguje. Cards get the glow with `.aurora-host` + `<AuroraGlow size="card" />` (a shorter, lighter band): CallBox, the device price box, both /kontakt panels, the /objednavka sidebar, „Co bude dál“ on /objednavka/dekujeme, the PDF card on /obchodni-podminky and the terms card on /jak-to-funguje. Keep it to about three glows per page (each is its own WebGL context). The footer is a grey rounded card too (`.footer`), inset like the boxes; the sticky order bar makes room for it with bottom margin.
- **New classes** (global.css): `.chip` (small pill; only the 404 page now, the homepage hero dropped it so the h1 sits higher), `.lead` (grey intro paragraph), `.sec-head` (heading left, link right), `.rule-top` (hairline row), `.panel` (grey tile for a block of facts, white inside a grey box). `.link` is a teal standalone link with a CSS-drawn chevron (the font has no ›).
- **Components.** `HowItWorks`: big numbers over hairlines, no icons; new prop `more` (heading-row link, `null` hides it). `ProductCard`: no card box, photo on a grey tile, the photo lifts on hover; new prop `compact` (no summary; homepage row). `CategoryCard`: grey tile, no icon circle. `FaqList`: new prop `split` (heading left, questions right from lg). `PickupBlock`, `CallBox`, `TrustBadges`, `Breadcrumbs`, `SiteHeader`, `SiteFooter` restyled; their facts and rules (HAS_CONTACT, fallbacks) are unchanged.
- **JavaScript allowance (§6) adds** `src/scripts/aurora.ts`: a vanilla WebGL2 port of the React Bits Aurora (MIT), loaded by `AuroraGlow.astro`. Without JS or WebGL2, and before the first frame, a static CSS gradient in the same colours is the picture. `prefers-reduced-motion`: one still frame. It pauses off-screen and in a hidden tab. Still no React on the site.
- **Navy band** (`GrainPanel.astro`, class `.section--navy`): the one dark section, used once on the homepage for „Proč si přístroj půjčit, a ne koupit“ to break up the light boxes. A slowly flowing, grainy navy-to-blue gradient with white text (secondary text at 82 % white, ≥ 4.5:1 on the lightest blue). It enters inset and rounded like the grey boxes and opens to full width with square corners as it scrolls up (`--grain-p` 0 → 1 drives a `clip-path`). Use it at most once per page.
- **JavaScript allowance (§6) also adds** `src/scripts/grain.ts`: a vanilla WebGL2 port of the React Bits Grainient (MIT), loaded by `GrainPanel.astro`; it draws the gradient, stirs it gently under the pointer and drives the widening. Without JS or WebGL2 the CSS gradient is the picture and the band stays an inset box. `prefers-reduced-motion`: one still frame and no widening. It pauses off-screen and in a hidden tab. The homepage therefore runs three WebGL contexts (steps glow, CallBox glow, navy band).
- **Unused now** (kept for the moment, safe to delete): `src/components/home/HeroCollage.astro`, `src/components/decor/EcgDivider.astro`.

### 7.3 Teal redesign (branch `teal-redesign`; overrides §7.2 where they differ)

On 2026-12-20 the client chose the teal direction (the first build on `main`). It is built on the V7 redesign's font (Hanken Grotesk), motion (scroll reveals, the Aurora glow, the grain band, hover lifts) and calm, low-card layouts, so every §7.2 component and class still applies.

- **Colours.** The teal palette from §1, on a white page: `led` is the logo's pale cyan `#e9f9fb` (boxes, photo tiles, the footer card), `inkoust` `#0f3a40`, `inkoust-jemny` `#45656a`, `linka` `rgb(15 58 64 / .14)`. Primary buttons are deep teal (`mor`, hover `mor-tmava`); secondary buttons are a teal tint with `mor-tmava` text. Shadows are teal-tinted.
- **No gradients or glows.** The client did not like the SaaS-style gradients (2026-12-20). `AuroraGlow`, `aurora.ts`, `GrainPanel` and `grain.ts` are deleted, and the §7.2 notes on them no longer apply. The one dark section is `TealBand.astro` (`.section--band`): deep teal with a barely visible gradient, still opening from an inset box to full width on scroll. Do not add stronger gradients.
- **Teal signatures kept.** The homepage hero is text left with `HeroCollage` (three device photos on cyan tiles) on the right, the trust line below; the trust badges and category tiles carry their icon in a logo-cyan (`azur`) circle; the red `EcgDivider` sits once on the homepage, above „Z naší nabídky“.
