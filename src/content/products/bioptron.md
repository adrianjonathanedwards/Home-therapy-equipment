---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt (client's own text and prices)
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [B] https://ca.bioptron.com/faq-4.aspx (manufacturer's FAQ; checked 2026-12-03): 480–3400 nm,
#       ~95 % polarisation, incoherent, no UV, ~10 cm at 90°, 4–10 min once or twice a day,
#       "consult a doctor", models "differ in size and design, but emit light with the same
#       physical and technical characteristics"
#   [S] https://shop.zepter.com/beauty-wellness/Color-light-wellness/Bioptron-Color-filter-set-5cm
#       (Zepter: 7 colour filters, producer Bioptron AG, Switzerland)
#   [F] the client's photos (Bioptron logo "By Zepter Group"; open case with 7 colour filters)
name: Biolampa Bioptron
h1: Pronájem biolampy Bioptron
# TODO(klient): přesný model Bioptronu pro každou variantu (Pro 1, MedAll, Compact III…) a obsah sady filtrů (todo #14)
model: null
manufacturer: Bioptron AG (Zepter Group) # [S], [F]
category: svetelna-terapie
order: 40
summary: Ruční biolampa Bioptron vyzařuje polarizované polychromatické světlo bez UV záření. Varianta s filtrací má navíc soupravu barevných filtrů.
metaTitle: null
metaDescription: >-
  Pronájem biolampy Bioptron v Brně: ruční lampa s polarizovaným světlem bez UV,
  univerzální nebo se soupravou barevných filtrů. Osobní vyzvednutí v Brně.
images:
  - src: ../../assets/products/bioptron-univerzalni.jpg
    alt: Bílá ruční biolampa Bioptron se zapnutým žlutým světlem
  - src: ../../assets/products/bioptron-s-filtraci.jpg
    alt: Biolampa Bioptron a otevřený bílý kufřík se sedmi barevnými filtry
variants:
  # [P] "Biolampa Bioptron univerzální … 130/den"
  - id: univerzalni
    name: Univerzální
    price: 130
    unit: den
    note: null
  # [P] "Biolampa Bioptron s filtrací … soupravy barevných filtrů vč. návodu. 150/den"
  - id: s-filtraci
    name: S filtrací
    price: 150
    unit: den
    note: včetně soupravy barevných filtrů a návodu k nim
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
availability: skladem
availableFrom: null
# TODO(klient): potvrďte obsah balení – stojan, obal, napájení (todo #16)
inBox:
  - Biolampa Bioptron # [P]
  - Souprava barevných filtrů v kufříku (jen varianta s filtrací) # [P], [F]
  - Návod k použití # [V] 21.3, [P] "vč. návodu"
# [B]: "BIOPTRON Light Therapy", light characteristics; the maker's health claims are not used.
intendedUse: >-
  Výrobce Bioptron AG uvádí biolampu jako přístroj pro světelnou terapii, který vyzařuje
  polarizované, polychromatické a nekoherentní světlo s nízkou energií, bez UV záření. Jak
  a kdy přístroj používat, popisuje návod výrobce.
specs:
  - label: Vlnová délka světla
    value: 480–3 400 nm # [B]
  - label: Polarizace
    value: přibližně 95 % # [B]
  - label: Druh světla
    value: polychromatické, nekoherentní, bez UV záření # [B]
  - label: Vzdálenost od pokožky
    value: přibližně 10 cm, světlo kolmo k pokožce # [B]
  - label: Barevné filtry (varianta s filtrací)
    value: souprava barevných filtrů s návodem # [P]
manuals: []
# TODO(klient): varování a kontraindikace výrobce z návodu vašeho modelu (todo #33)
safety:
  - Výrobce doporučuje poradit se před použitím s lékařem. # [B] "it is generally recommended to consult a doctor before using BLT"
  - Před prvním použitím si přečtěte návod k použití a varování výrobce. # [V] 9.4, 10.2; [B] "read the instructions carefully"
  - Lampu držte podle pokynů výrobce kolmo k pokožce, přibližně 10 cm od ní. # [B]
  - Poškozenou nebo nefunkční lampu nepoužívejte a neotevírejte. Závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Jaký je rozdíl mezi variantou univerzální a s filtrací?
    # [P]
    a: >-
      Obě varianty jsou stejná biolampa Bioptron. Varianta s filtrací obsahuje navíc soupravu
      barevných filtrů v kufříku a návod k jejich použití. Ceny obou variant najdete v ceníku
      výše.
  - q: Co jsou barevné filtry Bioptron?
    # [S] filters correspond to different wavelengths of visible light; [F] case with 7 filters
    a: >-
      Barevné filtry se nasazují na biolampu a propouštějí jen určitou barvu světla. Výrobce
      uvádí, že jednotlivé filtry odpovídají různým vlnovým délkám viditelného světla. Souprava
      na naší fotografii má sedm barev v kufříku. Jak filtry používat, popisuje návod, který
      k soupravě dostanete.
  - q: Jaký model půjčujete – Bioptron Pro 1, MedAll, nebo Compact III?
    # [B] same light characteristics across models; [V] 3.2 protocol lists the device
    a: >-
      Půjčujeme ruční biolampu Bioptron. Přesné označení modelu uvedeme v potvrzení objednávky
      a v předávacím protokolu. Výrobce uvádí, že se jeho modely liší velikostí a provedením,
      ale vyzařují světlo se stejnými fyzikálními a technickými vlastnostmi.
  - q: Jak dlouho trvá jedno použití?
    # [B] "One session takes about 4 to 10 minutes once or twice a day."
    a: >-
      Výrobce uvádí přibližně 4 až 10 minut, jednou nebo dvakrát denně. Lampu přitom držíte
      kolmo k pokožce ve vzdálenosti asi 10 cm. Vždy se řiďte návodem k přístroji.
related:
  - infracervena-lampa-tdp-cq-36
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  "Špičkové zařízení k provádění světelné terapie" → "ruční biolampa … přístroj pro světelnou
  terapii" (no "špičkové"); "umožňující konkrétní řešení pomocí soupravy barevných filtrů" →
  "souprava barevných filtrů, které propouštějí jen určitou barvu světla". We use none of the
  maker's health claims and not its "no side effects" line.
  FOR JAREK: Zepter says Bioptron devices are approved as medical devices under 93/42/EEC. We do
  not say so on the page (it reads like a health claim next to "světelná terapie"); add it if
  you want. OPEN: the model of each variant. The plain photo looks like a Compact III or MedAll,
  the filter photo shows 7 filters (Zepter sells 7-filter 5 cm sets for MedAll). The light specs
  are the maker's, valid for all its models.
---

Biolampa Bioptron je ruční lampa švýcarského výrobce Bioptron AG ze skupiny Zepter. Vyzařuje polarizované a polychromatické světlo o vlnové délce 480–3 400 nm, tedy viditelné světlo a část infračerveného spektra. Podle výrobce světlo neobsahuje UV záření.

## Dvě varianty

**Univerzální.** Samotná biolampa s návodem.

**S filtrací.** Biolampa a k ní souprava barevných filtrů v kufříku s návodem. Filtry se nasazují na lampu a propouštějí jen určitou barvu světla.

## Jak se používá

Výrobce uvádí, že lampu držíte kolmo k pokožce ve vzdálenosti přibližně 10 cm a jedno použití trvá asi 4 až 10 minut. Modely Bioptron Pro 1, MedAll nebo Compact III se liší velikostí a provedením, světlo ale podle výrobce mají stejné. Přesný model vám uvedeme v potvrzení objednávky. Výrobce doporučuje poradit se před použitím s lékařem.

## Pronájem v Brně

Bioptron půjčujeme na dny, takže si ho můžete vyzkoušet doma, než se rozhodnete o koupi. Vyzvednete si ho osobně v Brně, kde spolu sepíšeme předávací protokol. Po vrácení lampu zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
