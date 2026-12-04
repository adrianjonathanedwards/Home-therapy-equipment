# Home therapy equipment — website plan + build orchestration

## Context

Friend/client **Inrespect s.r.o.** (IČO 27693384, Brno) rents ~15 home-therapy devices under the brand
**Home therapy equipment**. Their SEO consultant (Jarek, Byznys konektor) wants an SEO-first site:
SSG, clean URLs, one optimised page per device, Schema.org (Product/Offer/Breadcrumb), AI-crawler
readiness, editable content, Core Web Vitals. Orders are **not** an e-shop: a form emails the order;
customers **pick devices up in Brno**. We build **visuals + site logic only** — the form posts to
Web3Forms with an access key the client sets later; no Workers/backend. GTM + analytics are assumed,
consent-gated. Content lives in files (user edits on the client's request; a git CMS can be bolted on
later without refactoring).

Base: `C:\Users\Karim\Hermanka` (Astro 7 static, Tailwind v4 `@theme`, Web3Forms no-JS form,
consent-gated GTM, generated CSP/_headers, Czech font subsetting, sitemap, GH Pages noindex preview).
Client files: `C:\Users\Karim\pujcovna-client-files\` (`produkty\` 8 photos + `položky.txt` + VOP PDF,
`logo\` 2 PNGs 1024², both coloured — no light-on-dark version).

New project: **`C:\Users\Karim\home-therapy-equipment\`** (fresh git repo; files copied/adapted from
Hermanka, not forked).

## Locked decisions

| | |
|---|---|
| Name | Home therapy equipment (Czech-language site) |
| Fulfilment | Pickup in Brno only (address/hours = placeholder until client confirms) |
| Ordering | Native `<form method=POST>` → Web3Forms; `WEB3FORMS_ACCESS_KEY` placeholder; redirect to `/objednavka/dekujeme` |
| Analytics | GTM consent-gated (Hermanka mechanism); `GTM_ID` placeholder `null` until supplied |
| Content | Astro content collections (Markdown + YAML frontmatter, zod-validated) |
| Hosting | Cloudflare Pages (later, client/user action) — **AI-crawler block must be OFF** |
| Variants | Plasma generator (bez PC / s PC) and Bioptron (univerzální / s filtrací) = one page each with variants |
| Visual direction | **Calm care** (Source Serif 4 headings + Atkinson Hyperlegible Next body) — chosen 2026-12-03; **revised the same day** to a livelier refresh (Bricolage Grotesque + Figtree + Geist Mono labels, category accents, motion that runs once) at the user's request; **calmed down 2026-12-04** (Hermanka-like: no boxes, almost no motion, one family Hanken Grotesk, a static map of Brno): see docs/02-design-system.md |
| Product copy | **Agents draft Czech copy** (neutral, no health claims, flagged for client/Jarek review) — chosen 2026-12-03 |

Domain: **hometherapyequipment.cz** (exists, "Web ve výstavbě", owned by Inrespect) → `SITE` in astro.config.

## 1. Market facts that shape the site (competitor research)

- Rental competitors: zdravy-nakup.cz (Bioptron Pro 1 169 Kč/den, min 14 dní, kauce 200 €, SK-based),
  zapper-centrum.cz (Super Ravo Zapper 2 500/měsíc, kauce 3 000), biorezona-eshop.cz (RPZ 15, phone only),
  finest.cz (Biomag 90 days), hafyzio.com (magnetoterapie 100/den). **None in Brno. Nobody in CZ rents
  BabyPlus, TDP CQ-36 or Magnus PEMF** → those pages are uncontested; Brno is an unclaimed local angle.
- Best title pattern seen: `Biolampa Bioptron Pro 1 | Pronájem | ZdravýNákup.cz`. Nobody puts city or
  price in titles → ours: `Pronájem {zařízení} v Brně – od {cena} | Home therapy equipment`
  (price generated from data so it never goes stale).
- Searched model names: "Bioptron Pro 1 / MedAll / 2 / Compact III", "Super Ravo Zapper", "zapper Dr. Clark",
  "Plazmový generátor RPZ 14/15/16", "TDP lampa CQ-36", "Magnus Pro X1 MP" (client unit label reads
  **Magnus Pro X1 Clinic MP**), "pulzní magnetoterapie", "BabyPlus" (týden 18–32).
- FAQ gaps nobody answers: kolik stojí pronájem + kauce celkem; jak dlouho půjčit; pronájem vs koupě;
  Bioptron filtry; zapper vs plazmový generátor; BabyPlus od kterého týdne; kontraindikace.
- Zappers/RPZ are explicitly **not medical devices** → copy must avoid therapeutic claims (see §5).

## 2. Site structure

| Route | Purpose / key sections |
|---|---|
| `/` | Hero (tagline from client: "Půjčujeme specializované… bez papírování a bez předpisu"), 4 category tiles, featured devices, 3-step "Jak to funguje" (vyberte → objednejte → vyzvedněte v Brně), why rent vs buy, FAQ teaser, pickup block (map link, no embed), order CTA |
| `/pronajem` | Catalogue of all devices (cards: photo, name, "od X Kč/den", availability badge) |
| `/frekvencni-terapie`, `/svetelna-terapie`, `/magnetoterapie`, `/pro-tehotne` | Category landing: H1 "Pronájem přístrojů pro …", 150–300 words intro, device cards, category FAQ |
| `/pronajem/{slug}` (×9 now, ~15 later) | **Product template** (below) |
| `/objednavka` | Generic order form (device select). `?pristroj=slug` preselect = JS enhancement only |
| `/objednavka/dekujeme` | Thank-you, `noindex`, excluded from sitemap |
| `/jak-to-funguje` | Process, kauce explained, pickup + return, cancellation (from VOP) |
| `/caste-dotazy` | Global FAQ (FAQPage JSON-LD) |
| `/kontakt` | Inrespect s.r.o., IČO, pickup address/hours (placeholder), phone/email (placeholder), map link |
| `/obchodni-podminky` | VOP as HTML (indexable, linkable from form) + PDF download |
| `/ochrana-osobnich-udaju` | GDPR + cookies (adapted from Hermanka) |
| `/404` | Adapted from Hermanka |

Product slugs (current 9 items → 7 pages): `plazmovy-generator` (variants bez PC 700/den, s PC 750/den),
`super-ravo-zapper` (1 800/měsíc), `univerzalni-zapper` (1 000/měsíc), `bioptron` (univerzální 130/den,
s filtrací 150/den), `infracervena-lampa-tdp-cq-36` (price TODO), `pemf-magnus-pro-x1` (700/den),
`babyplus` (1 500/celé těhotenství). Product URLs are flat under `/pronajem/` so a device can change
category without a URL change; breadcrumb still shows the category.

**Product page template** (section order):
1. Breadcrumb (Domů › Kategorie › Zařízení)
2. Hero split: gallery left; right = H1 `Pronájem {name}`, 1-line summary, availability badge,
   **period price table** (variant rows × unit), kauce, "Vyzvednutí v Brně", primary CTA "Objednat"
   (anchors to inline form), secondary "Zavolat"
3. Co je v balení (checklist)
4. Jak pronájem probíhá (3 steps, shared component)
5. Popis zařízení (client text, neutral wording) + "K čemu je výrobcem určeno"
6. Technické parametry (`<table>`)
7. Návod a dokumenty (PDF manuals — placeholder until Jan sends them)
8. Bezpečnost a kontraindikace (manufacturer's, + "nenahrazuje lékařskou péči")
9. FAQ (device-specific + 2–3 shared)
10. Inline order form with device preselected server-side (works without JS)
11. Related devices (same category)
Mobile: sticky bottom bar "od 130 Kč/den · Objednat".

## 3. Content model (`src/content.config.ts`, zod)

- `categories` (yaml): slug, name, h1, metaTitle, metaDescription, intro (md), order, icon.
- `products` (md + frontmatter): slug, name, model, manufacturer, category, summary, metaTitle?,
  metaDescription, images[] {src, alt}, variants[] {name, price, unit: den|měsíc|těhotenství,
  minPeriod?}, deposit (kauce, nullable → "dle dohody"), availability: skladem|vypujceno|na-dotaz,
  availableFrom?, inBox[], specs[] {label, value}, manuals[] {title, file}, contraindications[],
  faq[] {q, a}, related[], draft (bool). Body = description.
- `faq` (yaml): global questions grouped by topic.
- `src/data/site.ts`: company (Inrespect s.r.o., IČO, sídlo), pickup {address, hours, mapUrl} TODO,
  phone/email TODO, `WEB3FORMS_ACCESS_KEY` TODO, `GTM_ID` null, `SOUHLAS`, `NAV`.
- Every missing client fact is a visible `TODO(klient)` constant, listed in `docs/todo-klient.md`;
  the build prints a warning listing unresolved TODOs (never silently ships "undefined").

## 4. SEO / structured data / AI readiness

- `src/lib/jsonld.ts` builders, emitted per page from content data:
  `Organization`+`LocalBusiness` (Inrespect, Brno pickup) sitewide `@id`; `WebSite`;
  `BreadcrumbList` on all deep pages; `Product` + `Offer` with
  `businessFunction: http://purl.org/goodrelations/v1#LeaseOut`, `priceSpecification:
  UnitPriceSpecification {price, priceCurrency CZK, unitCode DAY|MON, referenceQuantity}`, one Offer
  per variant, `availability` mapped from content; `FAQPage` on product/category/FAQ pages.
  No `MedicalDevice`/`MedicalTherapy` types, no health claims in JSON-LD.
- Per-page title/description/canonical/OG from content (BaseLayout props), auto sitemap (filter
  dekujeme), `robots.txt` allowing Googlebot, SeznamBot, Bingbot, OAI-SearchBot, GPTBot, ChatGPT-User,
  PerplexityBot, ClaudeBot, Google-Extended, Applebot; `/llms.txt` with a plain-text catalogue
  (cheap, generated from content).
- Semantic HTML: one H1, real `<table>` for prices/specs, FAQ as visible `<details>`, Czech alt text,
  Czech typography (nbsp after single-letter prepositions — Hermanka rule).
- Launch checklist (user/client actions, not built): Cloudflare "Block AI bots" OFF + managed robots
  off, Google Search Console, Seznam Webmaster, Bing Webmaster + IndexNow.

## 5. Copy rules (all content agents)

Czech, plain, calm. Describe what a device is, what's in the box, how rental works, and what the
**manufacturer states** it is intended for — no promises of healing, no pathogen/disease claims
("výběr konkrétního patogenu", "zvyšuje Apgar skóre" are rewritten neutrally and flagged for the
client). Each product page carries a short disclaimer consistent with VOP 9.5/10.4. Specs only from
client text or manufacturer pages (cite in a code comment); unknown → `TODO(klient)`, never invented.

## 6. Visual design

**Direction: "calm care, Czech pharmacy-grade trust."** Audience = older adults + expectant mothers
on phones. Clarity over flair; no hype, no discount theatre, no parallax.

**Palette (from the logo; final hexes + contrast table computed in Wave 1):**
| Token | ≈ Hex | Role |
|---|---|---|
| `--color-papir` | #FFFCF8 | page ground (warm off-white) |
| `--color-led` | #E6F7F9 | alternating bands, product photo tiles (logo background) |
| `--color-azur` | #5BD9E1 | brand fill: icons, illustration, tile accents — **never text** (≈1.7:1) |
| `--color-mor` | #0E7C86 | buttons, links, focus ring (≥4.5:1 on papir/led — verify) |
| `--color-inkoust` | #0F3A40 | text, dark footer ground |
| `--color-srdce` | #E31F26 | logo + heart/ECG motif + one thin accent line only — never buttons/prices |
| `--color-chyba` | ≈#B3261E | form errors (always with icon + text) |
| `--color-linka` | inkoust @ 12% | hairlines, table rules |

**Type** (revised 2026-12-04): one family, **Hanken Grotesk** (400–700), self-subset with
Hermanka's font pipeline + Czech coverage check. Body 18 px mobile / 20 px desktop, line-height 1.6, fluid
headings, underlined links in running text. Details: docs/02-design-system.md §3.

**Signature motifs:** the logo's **ECG line** as a thin section divider (inline SVG, Hermanka
"RoofDivider" pattern); **12–16 px rounded corners** echoing the logo's rounded square; device photos
always shown `object-fit: contain` on uniform `led` tiles so mixed client photos (renders, manufacturer
shots, phone photos) look like one set. No stock lifestyle imagery at launch; the hero is typographic +
a 3-tile device collage. Lucide icons (stroke, `mor`/`azur`).

**Key components:** duration price block (per-variant rows, "≈ X Kč/den" helper under month/pregnancy
prices, separate "Vratná kauce" row, CTA "Objednat zapůjčení"); catalogue card ("od 130 Kč/den" +
availability badge with glyph + text); 4-step strip (Vyberte → Objednejte → Vyzvedněte v Brně →
Vraťte, kauce zpět); trust badge row (Osobní předání v Brně · Vratná kauce · Dezinfikováno · Návod
v češtině); call box ("Nevíte si rady? Zavolejte" + hours); sticky mobile order bar (48 px targets).

**References (all verified live, 2 Dec 2026) — what we borrow:**
| Reference | Borrow |
|---|---|
| Grover — grover.com/de-en/products/gopro-hero-13-black | duration cards with price inside, "od … měsíčně" headline, one terms line under the selector |
| Breastfeeding Center — breastfeedingcenter.org/breast-pump-rentals | plain stacked period price list incl. extension price; (fix: kauce gets its own row) |
| Medela UK Symphony rental — shop.medela.co.uk/products/breast-pumps/symphony-rental-breast-pump/ | "≈ X Kč/den" reframing; "Co je v balení" block |
| Hygglo — hygglo.com | "od X Kč/den" on cards; two short trust lines |
| Repom.cz — repom.cz/pujcovna-koncentratoru-kysliku-… | Czech rental conventions: price format, practical FAQ, pickup hours, call box |
| Owlet — owletcare.com/products/dream-sock-with-smart-thermometer | sticky mobile CTA; FAQ explaining certification; "nenahrazuje lékařskou péči" |
| Oura Ring 4 — ouraring.com/product/rings/oura-ring-4 | "Technické parametry" jump link from hero; grouped specs, "What's included" first |
| BabyPlus FAQ — babyplus.com/pages/faq | "Kdy začít" table (od 18. týdne) justifying per-pregnancy price |
| Joovv — joovv.com | trust badge row; cautious footer disclaimer |
| Bioptron — bioptron.com | separate "Jak to funguje"; question form. **Avoid** its "no side effects" claims |
| Maven Clinic — mavenclinic.com | brand colour + warm neutral as large surfaces, accent only in details; serif headings |
| Clue — helloclue.com | proof that a **red** brand reads calm on cream when used sparingly |
| NHS design system — service-manual.nhs.uk/design-system/styles/typography | body size, bold sparingly, underlined links |
| Booqable "Care" demo — care.booqableshop.com/pages/how-it-works | phone+hours top bar; "zkontrolováno a dezinfikováno" step |

**Avoid:** crossed-out prices, badges like "BEST", countdowns (Mito Red Light), cart/checkout language,
autoplay video, unsourced health claims, glowing sci-fi device renders.

## 7. Reuse map from Hermanka (`C:\Users\Karim\Hermanka\…`)

| Verdict | Files | Changes |
|---|---|---|
| COPY | `tools/charset.mjs` (drop german/polish), `tools/verify-font-coverage.mjs`, `src/components/Lightbox.astro` (+ per-gallery grouping), `wrangler.jsonc` (`drop-trailing-slash`), `tsconfig.json`, `.nvmrc`, `.gitignore` | name/paths only |
| ADAPT | `astro.config.mjs` (site hometherapyequipment.cz, drop i18n + ghPages + dev proxy, sitemap filter `/objednavka/dekujeme`), `tools/headers.mjs` (TAG_VENDORS gtm+google only, drop availability/YouTube/Meta/Smartlook, keep `form-action api.web3forms.com`), `tools/build-fonts.mjs` (new families), `tools/build-icons.mjs` (logo → apple-touch + og-default), `src/layouts/BaseLayout.astro` (no i18n, `lang=cs`, `jsonld` prop/slot, rename `hkMereni`→`hteMereni`), `src/components/CookieBanner.astro` (vendors GA4 only; marketing category kept but empty until client adds tags), `src/components/PoptavkaForm.astro` → `OrderForm.astro` (strip picker/script/availability CSS, new fields), `SiteHeader.astro`, `SiteFooter.astro`, `Icon.astro`, `IconLucide.astro`, `src/scripts/motion.ts` (keep reveals, mobile nav, lightbox only), `src/styles/global.css` (keep reset trick, base layer, `.btn/.card/.wrap/.section`, focus, reduced-motion; replace palette/fonts/decor), `src/pages/ochrana-osobnich-udaju.astro`, `kontakt/dekujeme.astro`→`objednavka/dekujeme.astro`, `404.astro`, `docs/02-design-system.md` method (contrast table, two weights, §7 checklist) | see agent briefs |
| DROP | `worker/`, availability scripts/css/tests, `.github/workflows/preview.yml`, `tools/gh-pages.mjs`, `check-base.mjs`, `preview-build.mjs`, `src/i18n/`, `components/decor/`, `pages/{okoli,ubytovani,galerie,terminy}`, `VideoLightbox`, `public/_redirects` (new domain — only trailing-slash rules) | — |

Gotchas carried over: hashed CSP → `_headers` generated, never in `public/`; longhand `animation-*`
in header CSS; `{' '}` before inline `<a>`; rename font files when subset changes; Czech charset
must span latin + latin-ext; `sharp` comes via astro.

## 8. Build orchestration (me = orchestrator on Opus; subagents via Agent tool, `model` per task)

Principles: **disjoint file ownership per agent per wave**; every brief points to this plan +
`docs/contracts.md` (token names, component props, content schema, file-ownership map) which I write
first; I run `npm run check && npm run build` and review diffs between every wave; agents never edit
files outside their list. Max ~5 agents in flight.

**Wave 0 — environment + scaffold (me, sequential)**
1. Install Node LTS: `winget install OpenJS.NodeJS.LTS` (needs your OK at run time); verify ≥22.12.
2. `C:\Users\Karim\home-therapy-equipment\`: `git init`, copy COPY/ADAPT files, strip DROP list,
   `npm install`, get an empty `npm run build` + `npm run check` green.
3. Write `docs/contracts.md`, `docs/00-brief.md` (this plan, condensed), `docs/todo-klient.md`.

**Wave 1 — foundations (parallel)**
| Agent | Model | Owns | Task |
|---|---|---|---|
| Design system | opus | `src/styles/global.css`, `tools/build-fonts.mjs`, `public/fonts/*`, `docs/02-design-system.md` | Palette from logo + contrast table, type scale, fonts subset + verify, component base styles |
| Data + SEO lib | opus | `src/content.config.ts`, `src/data/site.ts`, `src/lib/{jsonld,price,seo,typo}.ts` | Zod schemas, JSON-LD builders (LeaseOut offers), price/unit formatting (`od 130 Kč/den`, nbsp), title builder, Czech nbsp helper |
| Assets | haiku | `src/assets/products/*`, `src/assets/brand/*`, `public/{favicon.png,apple-touch-icon.png,og-default.jpg}` | Copy + rename photos to slugs, downscale the 7165² PNG and 4000² JPG to ≤2000 px via sharp script in scratchpad, favicon/touch icon/OG from logo |

**Wave 2 — components + content (parallel, after Wave 1 merges)**
| Agent | Model | Owns | Task |
|---|---|---|---|
| Chrome | sonnet | `BaseLayout.astro`, `SiteHeader.astro`, `SiteFooter.astro`, `Breadcrumbs.astro`, `CookieBanner.astro`, `scripts/motion.ts` | Header (logo, nav, phone, mobile menu), footer (company, IČO, pickup, legal links, cookie settings), JSON-LD emission |
| Product UI | sonnet | `components/product/*` (ProductCard, PriceTable, AvailabilityBadge, SpecsTable, Gallery, StickyOrderBar, HowItWorks, FaqList, CategoryCard) | Per contracts; zero JS except Gallery (Lightbox) |
| Order form | sonnet | `components/OrderForm.astro`, `pages/objednavka/*` | Fields: zařízení+varianta (select, preselect prop), datum vyzvednutí, délka zapůjčení, jméno*, e-mail*, telefon*, poznámka, souhlas s VOP* (link), kopie; honeypot; hidden `odkud`; Web3Forms placeholder key; dekujeme page |
| Product copy | opus | `src/content/products/*.md`, `src/content/categories/*.yaml`, `src/content/faq.yaml` | Czech copy per §5 rules from `položky.txt`, VOP and competitor FAQ gaps; specs only from sources; TODOs explicit |
| Legal pages | haiku | `pages/obchodni-podminky.astro`, `public/docs/vop-v1.0.pdf` | Transcribe VOP PDF to semantic HTML (numbered sections, anchors), PDF download link |

**Wave 3 — pages (parallel)**
| Agent | Model | Owns |
|---|---|---|
| Home + catalogue | sonnet | `pages/index.astro`, `pages/pronajem/index.astro`, `components/home/*` |
| Product + category routes | opus | `pages/pronajem/[slug].astro`, `pages/[kategorie].astro` (getStaticPaths from collections), meta/JSON-LD wiring |
| Info pages | sonnet | `pages/{jak-to-funguje,caste-dotazy,kontakt,ochrana-osobnich-udaju,404}.astro`, `public/robots.txt`, `pages/llms.txt.ts` |

**Wave 4 — QA (parallel, read-only reports → I assign fixes)**
| Agent | Model | Checks |
|---|---|---|
| Visual review | opus | Headless Chrome screenshots of every route at 390×844 and 1440×900 (`chrome --headless --screenshot`), compared against §6 references and design-system checklist |
| SEO audit | sonnet | Built HTML: unique titles/descriptions (lengths), one H1, canonicals, JSON-LD parses + matches schema.org shapes, sitemap/robots/noindex consistency, internal links |
| A11y + Czech typography | sonnet | Labels, focus, contrast tokens, alt text, nbsp after v/k/s/z/o/u/a/i, „quotes“, no-JS form path |
| Links + budget | haiku | Broken internal links/anchors, asset sizes vs budget, JS per page = 0 except gallery/consent/motion |

**Wave 5 — fixes + handoff (me + 1–2 sonnet fixers)**, then Lighthouse mobile (`npx lighthouse`) on
`npm run preview`, final `docs/todo-klient.md`, and a commit on `main` (local; GitHub/Cloudflare are
your call).

## 9. Verification

- `npm run check` (0 errors), `npm run build` (all routes emitted), `npm run verify:fonts`.
- `npm run preview` + headless Chrome screenshots at 390/1440 for every route; manual look at `/`,
  one product, `/objednavka`.
- No-JS test: Chrome with JS disabled → product page form submits (to Web3Forms test key or a
  `?dry` endpoint) and all content visible.
- JSON-LD: extract each page's `ld+json`, `JSON.parse`, assert required fields; paste one product
  page into Google Rich Results Test / validator.schema.org (manual, after deploy or via HTML paste).
- Lighthouse mobile ≥ 95 perf/SEO/a11y on `/` and a product page (GTM off in preview).
- `grep -r "TODO(klient)" src` → matches `docs/todo-klient.md`.
