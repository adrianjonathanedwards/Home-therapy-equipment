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
| 1 | **Pickup address** in Brno (výdejní místo) + map link | `PICKUP` in `src/data/site.ts`; header/footer, `/kontakt`, product pages, JSON-LD LocalBusiness | "Brno – přesnou adresu sdělíme při potvrzení objednávky" |
| 2 | **Pickup / opening hours** | `PICKUP.hours`; `/kontakt`, CallBox | "po domluvě" |
| 3 | **Phone number** | header, CallBox, `/kontakt`, "Zavolat" button | phone hidden, link to `/kontakt` |
| 4 | **E-mail address** for customers | footer, `/kontakt` | hidden |
| 5 | **Web3Forms access key** (orders inbox) | `WEB3FORMS_ACCESS_KEY` | form renders; dev build shows "schránka zatím není nastavena" |
| 6 | **Delivery or pickup only?** The client tagline says *„doručíme po celé ČR, nebo k vyzvednutí na výdejním místě v Brně“*; the plan assumed **pickup in Brno only**. Which is true? If delivery exists: price, carrier, how the deposit works. | hero, HowItWorks, `/jak-to-funguje`, FAQ, VOP | site says pickup in Brno only; tagline shortened to drop the delivery promise |
| 7 | **Review of rewritten product claims** (see "Copy review" below) | product pages | neutral drafts, flagged in each product's `reviewNotes` |

## Prices and terms

| # | Item | Fallback |
|---|---|---|
| 8 | Price of **Infračervená lampa TDP CQ-36** (per day?) | "Cena na dotaz" |
| 9 | **Deposit (kauce)** per device | "Výši kauce sdělíme při potvrzení objednávky" |
| 10 | **Minimum rental period** per device (if any) | not shown |
| 11 | Price for a **longer rental** (weekly/monthly rates for per-day devices?) | only the listed unit price |
| 12 | Confirm prices are final (not a VAT payer) | assumed final |

## Device facts

| # | Item | Fallback |
|---|---|---|
| 13 | Exact **model** of the plasma generator (RPZ 14/15/16?) and the PC application | generic name |
| 14 | Exact **Bioptron model** (Pro 1, MedAll, Compact III…) for each variant; what the filter set contains | "Biolampa Bioptron" |
| 15 | Magnus label reads **Magnus Pro X1 Clinic MP** – which name to use? | "PEMF Magnus Pro X1" |
| 16 | **What's in the box** for every device | section hidden |
| 17 | **Technical specs** (only from the manufacturer; we invent nothing) | section hidden |
| 18 | **Manuals / návody (PDF)** for each device | "Návod dostanete při převzetí" |
| 19 | **Photo of the Univerzální zapper** (no photo supplied) | neutral placeholder tile |
| 20 | Better / additional photos of the devices (current set mixes renders and phone shots) | current photos on uniform tiles |
| 21 | The ~6 further devices planned ("~15 later") | – |
| 22 | **PEMF Magnus photo** shows the box label „THE POWER TO HEAL“ (a health claim on our page). OK to use, or supply another photo / allow a crop? | photo used cropped or replaced if possible; label never quoted |
| 23 | **Plasma generator photo** looks like a manufacturer render labelled **RPZ 16**. Is that the model we rent? (ties to #13) | photo used; model not named |
| 24 | **TDP CQ-36 cut-out** has stray blue specks around the arm and base. Better photo or cleaned cut-out? | current image |
| 25 | **Logo for dark backgrounds**: `pujcovna_logo_bila.png` is the same colour mark on an opaque white square, not a white/transparent version. Do they have one? | we use our SVG redraw of the mark on dark grounds |

## Copy review (health claims)

Client source text contains claims we may not publish as our own (zappers and RPZ are not medical
devices; health claims need evidence). Drafts are rewritten neutrally; the client and Jarek confirm:

- Plasma generator s PC: *„výběr konkrétního patogenu“* → removed/neutral.
- Univerzální zapper: *„univerzální frekvence publikovaná dle Dr. Klark“* → spelled **Dr. Clark**, described as the manufacturer's setting, no effect claimed.
- TDP CQ-36: *„ke stimulaci a regeneraci těla… zlepšuje zásobování tkání… urychlení regenerace“* → described as an infrared lamp with a mineral plate; purpose as the manufacturer states it.
- BabyPlus: *„zvyšující Apgar skóre… náskok ve vývoji“* → described as a prenatal audio programme the manufacturer recommends from week 18; no outcome claims.
- Bioptron: *„špičkové zařízení“* → plain description; no "no side effects".

## Launch checklist (client/user actions, not part of the build)

- [ ] Domain: confirm `www.hometherapyequipment.cz` as the canonical host (apex redirects to www).
- [ ] Cloudflare Pages project; **Block AI bots = OFF**, managed robots.txt = OFF.
- [ ] GTM container ID (`GTM_ID`) + GA4 inside it – optional; consent banner appears only when set.
- [ ] Google Search Console, Seznam Webmaster, Bing Webmaster (+ IndexNow) – submit `/sitemap-index.xml`.
