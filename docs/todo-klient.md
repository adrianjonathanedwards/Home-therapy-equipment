# Co potřebujeme od klienta (TODO klient)

Open facts the site needs from Inrespect s.r.o. (Jan) or the SEO consultant (Jarek). Until supplied,
the site shows a neutral fallback, never an invented value. In code, every gap is marked
`TODO(klient):` and the data field is `null`; `tools/todo-report.mjs` lists the unresolved ones at
build time. **Keep this file and the code markers in sync** (`grep -r "TODO(klient)" src`).

Agents: only the owner (contracts §7) edits this file. Everyone else lists each new `TODO(klient)`
in their final report and the orchestrator adds the row. Never delete a row; mark it ✅ when resolved.

## Blocking launch

| # | Item | Where it is used | Fallback until then |
|---|---|---|---|
| 1 | ✅ 8. 12.: Hády 2, 614 00 Brno. **Pickup address** in Brno (výdejní místo) + map link | `PICKUP` in `src/data/site.ts`; header/footer, `/kontakt`, product pages, JSON-LD LocalBusiness | "Brno – přesnou adresu sdělíme při potvrzení objednávky" |
| 2 | ✅ 8. 12.: po domluvě. **Pickup / opening hours** | `PICKUP.hours`; `/kontakt`, CallBox | "po domluvě" |
| 3 | ✅ 8. 12.: 725 748 026, po–pá 8–16. **Phone number** | header, CallBox, `/kontakt`, "Zavolat" button | phone hidden, link to `/kontakt` |
| 4 | ✅ 8. 12.: info@hometherapyequipment.cz. **E-mail address** for customers | footer, `/kontakt` | hidden |
| 5 | **Web3Forms access key** (orders inbox) | `WEB3FORMS_ACCESS_KEY` | form renders; dev build shows "schránka zatím není nastavena" |
| 6 | ✅ 8. 12.: doručení do 48 hodin, cena s nabídkou. **Delivery or pickup only?** The client tagline says *„doručíme po celé ČR, nebo k vyzvednutí na výdejním místě v Brně“*; the plan assumed **pickup in Brno only**. Which is true? If delivery exists: price, carrier, how the deposit works. Note: **VOP 8.1 b) already permits courier delivery** („doručením (kurýr / přepravce)“), so the VOP and the site differ until you decide. | hero, HowItWorks, `/jak-to-funguje`, FAQ, VOP | site says pickup in Brno only and never mentions delivery; tagline shortened to drop the delivery promise |
| 7 | **Review of rewritten product claims** (see "Copy review" below) | product pages | neutral drafts, flagged in each product's `reviewNotes` |
| 26 | ✅ 8. 12.: 14 dní, na webu; PDF viz #51. **VOP 15.1** still contains the template placeholder „nejpozději do **[např. 14]** dnů“: the deposit refund deadline is undefined. Fix the VOP text and its PDF. | `/obchodni-podminky`, FAQ „Kdy a jak mi vyúčtujete kauci?“ | FAQ says „Lhůtu vám napíšeme v potvrzení objednávky“ |
| 27 | ✅ 8. 12.: čl. 14 a 15, na webu; PDF viz #51. **VOP 6.4 / 6.5** cross-reference the wrong articles („dle čl. 10“, „dle čl. 11“); almost certainly meant čl. 14 (damage, settlement) and čl. 15 (deposit refund). Fix the VOP and its PDF. | `/obchodni-podminky` | transcribed as written |
| 28 | ✅ 8. 12.: opraveno na webu; PDF viz #51. The handover form (VOP page 5) names the provider **„Home heeling equipment“** (typo, and not the brand name). Fix the form. | VOP PDF, handover protocol | – |
| 29 | ✅ 8. 12.: na webu; PDF viz #51. **VOP čl. 1** has empty „e-mail:“ and „telefon:“ lines. Fill them in (ties to #3, #4). | `/obchodni-podminky`, VOP PDF | – |
| 30 | **Legal check by a lawyer:** the VOP does not mention out-of-court consumer dispute resolution (ČOI / ADR), nor the 14-day withdrawal right for contracts concluded at a distance (our web order form). It also does not say what happens if an order is cancelled **before** pickup (16.2 covers only returns within 2 days of pickup). | VOP, `/obchodni-podminky`, FAQ „Mohu objednávku zrušit?“ | FAQ quotes 16.2 and says „Chcete-li objednávku zrušit ještě před vyzvednutím, dejte nám co nejdřív vědět.“ |
| 31 | **How payment works in practice:** is the deposit paid up front and the rental price deducted from it after return (VOP 6.4, čl. 7), or is the rental paid separately? Payment method and timing (VOP 5.3 defers to the contract), and the **„ceník“** that čl. 7 refers to. | FAQ „Kolik zaplatím celkem?“, `/jak-to-funguje`, order form | „Výši kauce a způsob platby vám napíšeme v potvrzení objednávky.“ |
| 32 | **Response time** after an order is sent (how fast you confirm). | thank-you page, FAQ, `/jak-to-funguje` | not stated anywhere |
| 43 | ✅ 8. 12.: nejdéle 5 let; ověřit s právníkem. **Privacy policy: retention periods.** How long are orders and customer data kept (during the rental, after it ends, accounting records)? | `/ochrana-osobnich-udaju` | neutral „po dobu nezbytnou pro plnění smlouvy a podle zákona“ |
| 44 | **Privacy policy: effective date** („platné od“). Set to 1. 8. 2026 (the VOP date) as a placeholder. | `/ochrana-osobnich-udaju` | 1. 8. 2026 |
| 45 | ✅ 8. 12.: info@. **Privacy requests contact:** an e-mail for GDPR requests (ties to #4). | `/ochrana-osobnich-udaju` | order form + registered address |

## Prices and terms

| # | Item | Fallback |
|---|---|---|
| 8 | ✅ 8. 12.: 100 Kč/den. Price of **Infračervená lampa TDP CQ-36** (per day?) | "Cena na dotaz" |
| 9 | **Deposit (kauce)** per device | "Výši kauce sdělíme při potvrzení objednávky" |
| 10 | **Minimum rental period** per device (if any). The VOP sets none (12.1: the period is in the contract). | not shown; FAQ says the VOP sets no minimum |
| 11 | Price for a **longer rental** (weekly/monthly rates for per-day devices?) | only the listed unit price |
| 12 | ✅ Confirm prices are final (not a VAT payer). Resolved from **VOP 5.2**: „Poskytovatel není plátcem DPH.“ FAQ says no VAT is added. | – |
| 46 | **VOP 5.2 wording:** it also says prices are „bez DPH (není-li ve Smlouvě výslovně uvedeno jinak)“, which reads oddly next to „není plátcem DPH“ (the site says prices are final). Consider rewording the VOP. | site says „Nejsme plátci DPH, uvedené ceny jsou konečné.“ |

| 50 | ✅ 8. 12.: opraveno na webu; PDF viz #51. **VOP, handover protocol: „Poskytovatel: Home heeling equipment“** – misspelt brand („heeling“) and not the legal entity. Please correct it in the VOP (PDF and text); the website reproduces the VOP word for word, so it shows the typo too. Suggested: „Inrespect s.r.o. (Home therapy equipment)“. | `/obchodni-podminky#predavaci-protokol`, `public/docs/vop-v1.0.pdf` | typo reproduced as in the PDF |

## Device facts

| # | Item | Fallback |
|---|---|---|
| 13 | Exact **model** of the plasma generator (RPZ 14/15/16?) and the PC application. The photo without PC is an RPZ 16, the photo with PC an RPZ 14 (with a netbook). Your text says **100** preset programs; Z-technology lists **350** for the RPZ 16, so we publish 100 and no RPZ 16 specs. Also confirm the maker (`manufacturer: null`). | generic name; FAQ says the exact model is in the order confirmation |
| 14 | Exact **Bioptron model** (Pro 1, MedAll, Compact III…) for each variant; what the filter set contains. The filter photo shows 7 filters in a case. | "Biolampa Bioptron"; light specs are the maker's, valid for all its models |
| 15 | ✅ 8. 12.: Magnus Pro X1 Clinic MP. Magnus label reads **Magnus Pro X1 Clinic MP** (maker's site: „Magnus Pro X1 MP Clinic“, your list: „Magnus Pro X1 MP“) – which name to use? | page name "PEMF Magnus Pro X1", `model` = the label |
| 16 | **What's in the box** for every device. Drafted from your text, photos and VOP 21.3 (návod); each product file has a `TODO(klient)` with what to confirm (cables, electrodes, cases, batteries, stand). | drafted lists shown |
| 17 | **Technical specs** (only from the manufacturer; we invent nothing). Drafted per device with the source in a comment; still missing: power, size and weight for most devices, BabyPlus version. | drafted specs shown; gaps omitted |
| 18 | **Manuals / návody (PDF)** for each device | "Návod dostanete při převzetí" |
| 19 | **Photo of the Univerzální zapper** (no photo supplied) | neutral placeholder tile |
| 20 | Better / additional photos of the devices (current set mixes renders and phone shots) | current photos on uniform tiles |
| 21 | The ~6 further devices planned ("~15 later") | – |
| 22 | **PEMF Magnus photo** shows the box label „THE POWER TO HEAL“ (a health claim on our page). OK to use, or supply another photo / allow a crop? | photo used cropped or replaced if possible; label never quoted |
| 23 | **Plasma generator photo** looks like a manufacturer render labelled **RPZ 16**. Is that the model we rent? (ties to #13) | photo used; model not named |
| 24 | **TDP CQ-36 cut-out** has stray blue specks around the arm and base. Better photo or cleaned cut-out? | current image |
| 25 | **Logo for dark backgrounds**: `pujcovna_logo_bila.png` is the same colour mark on an opaque white square, not a white/transparent version. Do they have one? | we use our SVG redraw of the mark on dark grounds |
| 33 | **Manufacturer's warnings and contraindications** for every device (from the manuals, ties to #18). The „Bezpečnost“ lists now hold only VOP rules (9.2–9.4, 11.2–11.3) plus what we could source: Bioptron „consult a doctor first“ (maker's FAQ), Magnus pacemaker caution (label on the applicator in your photo), CQ-36 burn warning (CQ-36 manual). | VOP-based safety lines; FAQ „Kdy přístroj nepoužívat?“ points to the manual |
| 34 | **Univerzální zapper:** maker, model, manual; are electrodes and a 9 V battery included? (no photo either, #19) | `model`/`manufacturer` null, specs only „9 V“ and the universal frequency |
| 35 | **Size and weight** of the larger devices for personal pickup (plasma generator – Z-technology gives 25 kg for the RPZ 16; TDP CQ-36 floor lamp). Does it fit in a car, do you help carry it? | not stated |
| 36 | **Are the manuals in Czech?** The `TrustBadges` component says „Návod v češtině“ for every device, but Magnus, BabyPlus and the CQ-36 are foreign products. If not all are Czech, the badge must change (Product UI owner). | badge as built (unverified) |
| 37 | ✅ 8. 12.: obal pásu se pere, kontaktní místa se dezinfikují. **Cleaning / disinfection between rentals.** The VOP does not mention it (3.3: preparation and check; 11.1: the customer keeps it clean), yet `TrustBadges` says „Zkontrolováno a vyčištěno“. Especially the BabyPlus pouch worn on the belly. What do you do? | copy says only „připravíme a zkontrolujeme“; no FAQ on cleaning |
| 38 | ✅ 8. 12.: do 14 dnů po porodu, bez baterií. **BabyPlus:** by when must it be returned (how many days after birth?); are batteries included (maker: new batteries every 7–10 days)? | „Kdy přístroj vrátit / zda jsou baterie součástí, vám napíšeme v potvrzení objednávky“ |
| 39 | **TDP CQ-36:** confirm the maker on the label (US device database: Chongqing Xinfeng Medical Instruments); your text says 2–25 μm, the maker's US filing 5–25 μm; power, voltage, timer range; check the 20–30 cm distance and the burn warning (US documents) against your manual. Price: #8. | your 2–25 μm published; distance quoted as „podklady výrobce“ |
| 40 | **For Jarek:** Zepter states Bioptron devices are approved as medical devices (93/42/EEC). Say so on the Bioptron page or not? (We left it out: next to „světelná terapie“ it reads like a health claim.) | not mentioned |
| 41 | **Super Ravo Zapper:** which version do you lend (your photo shows an older unit; the maker now sells „Model 2026“), and which electrodes? We publish only specs the maker's page and your unit agree on (1 Hz – 900 kHz, two bands, step, display). | output voltage, memory and USB not published |
| 42 | **Magnus:** confirm power (maker's Magnus Pro spec: 120–230 V, 50–60 Hz) on your unit's label, and list the applicators and accessories you lend. Your unit has a 5/10 min timer; the maker's current page describes a newer 5/10/30 min version, so we use your unit. | specs from your photo |
| 47 | **New photo of the Magnus Pro X1.** The supplied photo shows the slogan „THE POWER TO HEAL“ on the top label and on an applicator disc, which is a health claim on our page. We cropped the photo to the control unit and blurred the label (Wave 5). Please send a photo with no slogan visible, ideally on a plain light background. | PEMF product page, catalogue and category cards, share image | cropped photo with a blurred label |
| 48 | **Plain-background photos** where you have them. The set does not read as one: the plasma generator is a grey-blue studio render, the Magnus a dim desk photo, the Bioptron a maker render with a glowing beam. Plain light backgrounds would suit the light-blue tiles. | every product photo | current photos |
| 49 | **„RPZ“ in the plasma generator's title and description.** People search for „plazmový generátor RPZ“. We add it to the page title and search description as soon as you confirm the model (#13); until then the page says only that the photos show RPZ-series devices. | `/pronajem/plazmovy-generator` title and meta description | title without „RPZ“ |

## Copy review (health claims)

Client source text contains claims we may not publish as our own (zappers and RPZ are not medical
devices; health claims need evidence). Drafts are rewritten neutrally; the client and Jarek confirm.
Each product file repeats its own rewrites in `reviewNotes` (never rendered). Original → published:

- **Plazmový generátor:** *„k provedení bezkontaktní rezonanční terapie pomocí přednastavených programů (100)“* → „vysílá řízené frekvenční pole přes plazmovou výbojku podle přednastavených programů, bez kontaktu s tělem“. The maker's own line is quoted instead: „experimentální přístroj, který není zdravotnickým prostředkem a není určen k léčení ani ošetřování nemocí“.
- **Plazmový generátor s PC:** *„umožňující mimo přednastavené programy i výběr konkrétního patogenu“* → „kromě přednastavených programů umožňuje výběr dalších programů“.
- **Super Ravo Zapper:** *„… k provádění rezonančních terapií pomocí různých druhů elektrod“* → „multifunkční frekvenční generátor s jemným a plynulým nastavením frekvence; signál se přivádí elektrodami“.
- **Univerzální zapper:** *„univerzální frekvenci publikovanou dle Dr. Klark“* → „pracuje s jedinou, takzvanou univerzální frekvencí“; no effect claimed. Wave 5: Dr. Hulda Clarková is named **once**, in the FAQ answer that explains the search term „zapper Dr. Clark“ (and in the search description). Her name stands for pathogen-zapping claims, so it is kept out of the summary, the „K čemu je výrobcem určeno“ box and the specs.
- **Site tagline** (footer, home page lead): your *„Půjčujeme specializované podpůrné terapeutické pomůcky, bez papírování a bez předpisu“* → „Půjčujeme specializované terapeutické přístroje pro domácí použití, bez složitého vyřizování.“ Reasons: the site calls them „přístroje“ everywhere; there *is* paperwork (VOP, handover protocol); „bez předpisu“ suggests a medical context. Please confirm.
- **Bioptron:** *„Špičkové zařízení k provádění světelné terapie“* → „ruční biolampa … přístroj pro světelnou terapii“; *„umožňující konkrétní řešení pomocí soupravy barevných filtrů“* → „souprava barevných filtrů, které propouštějí jen určitou barvu světla“. None of the maker's health claims or „no side effects“ used.
- **TDP CQ-36:** *„Terapeutická lampa … ke stimulaci a regeneraci těla. Unikátní minerální deska … generuje elektromagnetické vlny … proniká do hlubokých vrstev pokožky, podporuje dilataci cév a zvyšuje průtok krve. Zlepšuje tak zásobování tkání kyslíkem a živinami, čímž dochází k urychlení regenerace.“* → „infračervená lampa pro místní prohřátí pokožky“ (the maker's wording), mineral plate, ~280 °C, 2–25 μm. Everything else removed.
- **PEMF Magnus:** *„na bázi pokročilé technologie pulzního elektro-magnetického pole“* → „přístroj pro pulzní magnetoterapii (PEMF)“; the box label „THE POWER TO HEAL“ is never quoted (#22).
- **BabyPlus:** *„Prenatální výukový systém pro nenarozené děti, zvyšující Apgar skóre u novorozenců a šance na normální a bezproblémový vývoj mozku, včetně získání „náskoku“ ve vývoji motoriky a komunikace“* → „prenatální vzdělávací systém, který přes bříško přehrává zvukové lekce připomínající tlukot srdce matky“; the maker's own disclaimer (educational product only, no health benefits claimed) is quoted.
- **Prices** are not repeated in body text or meta descriptions (they would go stale); the price table and page titles are generated from the variants.

## Launch checklist (client/user actions, not part of the build)

- [ ] Domain: confirm `www.hometherapyequipment.cz` as the canonical host (apex redirects to www).
- [ ] Cloudflare Pages project; **Block AI bots = OFF**, managed robots.txt = OFF.
- [ ] GTM container ID (`GTM_ID`) + GA4 inside it – optional; consent banner appears only when set. If set: GA4 measurement ID (`SOUHLAS.ga4Id`), GA4 data-retention setting and the list of tags in the container (the privacy page and the cookie banner must name them).
- [ ] Google Search Console, Seznam Webmaster, Bing Webmaster (+ IndexNow) – submit `/sitemap-index.xml`.
- [ ] **While #3 and #4 (phone, e-mail) are missing, the site hides every „napište nám / zavolejte“ line and Kontakt button** (`HAS_CONTACT` in `src/data/site.ts`), and `/kontakt` says the phone and e-mail are not published yet. Filling in `SITE.telefon` / `SITE.email` brings them all back; no other change is needed.
- [ ] After the first deploy, check the cache headers: `curl -I https://www.hometherapyequipment.cz/fonts/atkinson-hyperlegible-next-400.woff2` and one `/_a/…` file must show ONE `Cache-Control: public, max-age=31536000, immutable`, and a page `public, max-age=0, must-revalidate`. (`_headers` detaches the default with `! Cache-Control`, because Cloudflare joins repeated headers.)
- [ ] After the first deploy, run **PageSpeed Insights (mobile)** on `/` and one product page; target ≥ 95 in all four categories. Local Lighthouse gave 100 for accessibility, best practices and SEO, LCP ≈ 1 s and CLS 0, but its performance score (70–77) was dominated by stalls of the busy 2-core build laptop (TBT 1.0–5.7 s across identical runs; the site ships ≈ 3 kB of JavaScript).
- [ ] With the real Web3Forms key: send one test order from a product page, with JavaScript on and off.
- [ ] On a Czech-locale phone, check that the pickup-date field shows dd.mm.rrrr.

## Otevřené po odpovědích z 8. 12.

| # | Item | Fallback |
|---|---|---|
| 52 | **VOP additions** (withdrawal, ADR/ČOI, cancellation before pickup): draft in `docs/vop-doplneni-navrh.md`, needs Jan and a lawyer. | not on the site |
| 53 | **Delivery:** which area (whole ČR?), 48 hours counted from what, how return works for delivered devices. | site says „do 48 hodin“, no area |
| 54 | **Super Ravo extended electrode set:** same price as the standard one? | both listed, one price |
