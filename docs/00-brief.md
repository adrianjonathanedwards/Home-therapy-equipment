# Brief for build agents (read this, then contracts.md)

Condensed from [00-plan.md](00-plan.md). Interfaces between agents: [contracts.md](contracts.md).
Open client facts: [todo-klient.md](todo-klient.md). If this brief and the contracts disagree,
**contracts win**.

## What we are building

A Czech, SEO-first static site for **Home therapy equipment** (Inrespect s.r.o., IČO 27693384,
Brno), which rents ~9 home-therapy devices (7 product pages now, ~15 later). Not an e-shop:
customers pick a device, send an order form (native POST → Web3Forms), and **pick it up in Brno**.
No backend, no Workers, no cart or checkout language.

Stack: Astro 7 static, Tailwind v4 tokens in `@theme`, content collections (Markdown/YAML + zod),
Cloudflare Pages. Domain `https://www.hometherapyequipment.cz`. Node ≥ 22.12.

Hermanka (a previous site by the same team) is the base. Its originals are in
`reference/hermanka/src/**`: **read and adapt, never import from `reference/`**. Client files
(logo, product photos, `položky.txt` product list, VOP PDF) are in `client-source/`.

## Pages

`/` · `/pronajem` (catalogue) · 4 categories `/frekvencni-terapie`, `/svetelna-terapie`,
`/magnetoterapie`, `/pro-tehotne` · products `/pronajem/{slug}` · `/objednavka` +
`/objednavka/dekujeme` (noindex) · `/jak-to-funguje` · `/caste-dotazy` · `/kontakt` ·
`/obchodni-podminky` · `/ochrana-osobnich-udaju` · `/404`.

Products (slug → variants, price): `plazmovy-generator` (bez PC 700/den, s PC 750/den) ·
`super-ravo-zapper` (1 800/měsíc) · `univerzalni-zapper` (1 000/měsíc) · `bioptron` (univerzální
130/den, s filtrací 150/den) · `infracervena-lampa-tdp-cq-36` (price unknown) ·
`pemf-magnus-pro-x1` (700/den) · `babyplus` (1 500 za celé těhotenství).

Product page order: breadcrumb → hero (gallery | H1, summary, availability, price table, kauce,
"Vyzvednutí v Brně", Objednat/Zavolat) → Co je v balení → Jak pronájem probíhá → Popis + K čemu je
výrobcem určeno → Technické parametry → Návody → Bezpečnost → FAQ → inline order form (preselected
server-side) → related devices. Mobile sticky bar "od 130 Kč/den · Objednat".

## Non-negotiables

- **No health claims.** Describe the device, what's in the box, how rental works, and what the
  *manufacturer states* it is intended for. Never promise treatment, cure, effects; no disease or
  pathogen claims; no "bez vedlejších účinků". Every product page carries the disclaimer
  ("nenahrazuje lékařskou péči", consistent with VOP 9.5/10.4). No `Medical*` schema types.
- **Never invent facts.** Unknown price/spec/address → `null` + fallback text + `TODO(klient):`
  comment + a row in `docs/todo-klient.md`.
- **Works without JavaScript.** JS only where contracts §6 allows.
- **Czech typography:** nbsp after one-letter words (v k s z o u a i) and between number and unit;
  „quotes“; en dash with spaces, never em dash.
- **Tokens only** in components: no raw hex/px for colour, type, radius.
- **Accessibility for older adults and phones:** body 18 px+, 48 px touch targets, underlined links,
  status never by colour alone, visible focus.
- **Stay in your files** (contracts §7). Need something outside them? Leave
  `// CONTRACT-NOTE:` and report it; don't build a parallel version.
- Before finishing: `npm run check` and `npm run build` pass; fix errors in your own files, report
  others'.

## Visual direction: calm care, pharmacy-grade trust

Palette from the logo (red roof + heart/ECG on cyan house, pale-cyan rounded square): warm
off-white `papir` ground, pale cyan `led` bands and photo tiles, `azur` cyan for fills/icons only
(never text), deep teal `mor` for buttons/links/focus, `inkoust` dark teal-ink text, logo red `srdce`
only for the heart/ECG motif and one thin accent. Headings Source Serif 4 (600), body Atkinson
Hyperlegible Next (400/600). Signature: thin ECG-line divider; 12–16 px rounded corners; device photos
`object-fit: contain` on uniform `led` tiles. Lucide stroke icons. No stock lifestyle photos,
crossed-out prices, "BEST" badges, countdowns, autoplay, glowing sci-fi renders.

## Tone

Plain, calm, helpful Czech; vykání. Short sentences. Prices and conditions stated up front.
