---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt (client's own text; "1500/na celé těhotenství")
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [B] https://www.babyplus.com/pages/faq (manufacturer's FAQ + disclaimer; checked 2026-12-03):
#       "You may begin using the BabyPlus lessons any time after 18 weeks of pregnancy.";
#       lesson length chart (9 days per lesson when starting in weeks 18–20 … 2 days at week 35);
#       "played for just one hour a day"; sounds "closely resemble the maternal heartbeat" and
#       "increase in speed and tonal complexity by increments"; volume "controlled … cannot be
#       made too loud", 45–60 dB at the child; new batteries every 7–10 days, no rechargeables,
#       low batteries can reset to Lesson 1; Comfort Pouch belt; disclaimer: "solely an
#       educational product … makes no claims whatsoever for medical or health care benefits …
#       nor is the system intended as either a medical or therapeutic device."
#   [F] the client's photo (white oval player, terry pouch with belt and buckle)
name: BabyPlus
h1: Pronájem přístroje BabyPlus
# TODO(klient): verze přístroje podle štítku (todo #17)
model: null
manufacturer: BabyPlus # [B]
category: pro-tehotne
order: 70
summary: Prenatální vzdělávací systém. Malý přehrávač v pouzdře s pásem přehrává přes bříško zvukové lekce. Výrobce jej uvádí od 18. týdne těhotenství.
metaTitle: null
metaDescription: >-
  Pronájem BabyPlus v Brně za jednu cenu na celé těhotenství: prenatální přehrávač zvukových
  lekcí, výrobce jej uvádí od 18. týdne. Vyzvednutí v Brně i doručení.
images:
  - src: ../../assets/products/babyplus.webp
    alt: Bílý oválný přehrávač BabyPlus a měkké bílé pouzdro s nastavitelným pásem a sponou
variants:
  # [P] "1500/na celé těhotenství"
  - id: tehotenstvi
    name: Celé těhotenství
    price: 1500
    unit: tehotenstvi
    note: null
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
availability: skladem
availableFrom: null
# Batteries are NOT included (client, 8 Dec 2026).
inBox:
  - Přehrávač BabyPlus # [P], [F]
  - Látkové pouzdro s nastavitelným pásem # [F], [B] "Comfort Pouch"
  - Návod k použití # [V] 21.3, [B] instruction manual
# [B] description + disclaimer
intendedUse: >-
  Výrobce BabyPlus popisuje přístroj jako prenatální vzdělávací systém, který přes bříško
  přehrává zvukové lekce připomínající tlukot srdce matky. Výslovně uvádí, že jde výhradně
  o vzdělávací produkt, ne o zdravotnický ani terapeutický přístroj, a že nedeklaruje žádné
  zdravotní přínosy.
specs:
  - label: Začátek používání
    value: kdykoli po 18. týdnu těhotenství # [B]
  - label: Doporučené používání
    value: 1 hodina denně # [B]
  - label: Lekce
    value: zvuky se postupně zrychlují a jsou složitější # [B]
  - label: Délka jedné lekce
    value: 2–9 dní podle týdne, ve kterém začnete # [B] chart
  - label: Hlasitost
    value: pevně řízená, k dítěti dolehne 45–60 dB # [B]
  - label: Napájení
    value: baterie (nejsou součástí zápůjčky), výrobce doporučuje výměnu každých 7–10 dní # [B]
  - label: Vrácení
    value: do 14 dnů po porodu
manuals: []
# TODO(klient): varování výrobce z návodu (todo #33)
safety:
  - Před prvním použitím si přečtěte návod k použití a pokyny výrobce. # [V] 9.4, 10.2
  - Výrobce doporučuje kvalitní značkové baterie a nedoporučuje nabíjecí. Slabé baterie mohou přehrávač vrátit na první lekci. # [B]
  - Poškozený nebo nefunkční přístroj nepoužívejte a neotevírejte. Závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Od kterého týdne těhotenství lze BabyPlus používat?
    # [B]
    a: >-
      Výrobce uvádí, že s lekcemi můžete začít kdykoli po 18. týdnu těhotenství. Podle týdne,
      ve kterém začnete, se řídí, kolik dní přehráváte každou lekci: při začátku v 18. až 20.
      týdnu je to 9 dní na lekci, při začátku ve 35. týdnu 2 dny. Přesnou tabulku najdete
      v návodu.
  - q: Jak dlouho denně se BabyPlus používá?
    # [B]
    a: >-
      Výrobce doporučuje přehrávat lekce jednu hodinu denně, nejlépe každý den ve stejnou dobu.
      Hlasitost je pevně řízená a podle výrobce ji nelze nastavit příliš hlasitě.
  - q: Jak funguje cena za celé těhotenství?
    # [P] one flat price; return deadline: client 8 Dec 2026
    a: >-
      Platíte jednu cenu za celé těhotenství, ať začnete v kterémkoli týdnu. Přístroj vraťte
      do 14 dnů po porodu. Po vrácení přístroj zkontrolujeme
      a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
  - q: Jaké baterie BabyPlus potřebuje?
    # [B]; client 8 Dec 2026
    a: >-
      Výrobce doporučuje měnit baterie každých 7–10 dní a používat kvalitní značkové baterie,
      ne nabíjecí. Slabé baterie mohou přehrávač vrátit na první lekci. Baterie nejsou součástí
      zápůjčky.
  - q: Jak se BabyPlus mezi zapůjčeními čistí?
    a: >-
      Látkový obal pásu vypereme a kontaktní místa vydezinfikujeme.
  - q: Je BabyPlus zdravotnický prostředek?
    # [B] disclaimer
    a: >-
      Ne. Výrobce uvádí, že jde výhradně o vzdělávací produkt, ne o zdravotnický ani
      terapeutický přístroj, a že nedeklaruje žádné zdravotní přínosy.
related: []
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  "Prenatální výukový systém pro nenarozené děti, zvyšující Apgar skóre u novorozenců a šance
  na normální a bezproblémový vývoj mozku, včetně získání „náskoku“ ve vývoji motoriky
  a komunikace" → "prenatální vzdělávací systém, který přes bříško přehrává zvukové lekce
  připomínající tlukot srdce matky". All outcome claims removed; the maker itself says it
  claims no health benefits.
  OPEN: whether the manual is in Czech (todo #36).
---

BabyPlus je prenatální vzdělávací systém. Tvoří ho malý oválný přehrávač, který vložíte do měkkého pouzdra a pásem připevníte na bříško. Přehrávač přehrává zvukové lekce, které podle výrobce připomínají tlukot srdce matky a postupně se zrychlují a jsou složitější.

## Kdy a jak se používá

Výrobce uvádí, že s lekcemi můžete začít kdykoli po 18. týdnu těhotenství. Doporučuje přehrávat je jednu hodinu denně, nejlépe každý den ve stejnou dobu. Podle týdne, ve kterém začnete, se řídí, kolik dní přehráváte každou lekci. Hlasitost je pevně řízená a podle výrobce ji nelze nastavit příliš hlasitě. Přehrávač běží na baterie, které výrobce doporučuje měnit každých 7–10 dní.

## Co je dobré vědět

Výrobce uvádí, že BabyPlus je výhradně vzdělávací produkt, ne zdravotnický ani terapeutický přístroj, a že nedeklaruje žádné zdravotní přínosy. Žádné výsledky vám proto neslibujeme. Máte-li v těhotenství jakékoli obavy, poraďte se se svým lékařem.

## Pronájem na celé těhotenství

BabyPlus půjčujeme za jednu cenu na celé těhotenství, takže nemusíte kupovat přístroj, který budete používat jen několik měsíců. Vyzvednete si ho v Brně, nebo vám ho doručíme, kde spolu sepíšeme předávací protokol a dostanete návod. Přístroj vraťte do 14 dnů po porodu, baterie nejsou součástí zápůjčky. Látkový obal pásu před dalším zapůjčením vypereme a kontaktní místa vydezinfikujeme. Po vrácení jej zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
