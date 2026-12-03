---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt: "Terapeutická lampa TDP CQ-36 produkuje infračervené
#       záření 2 až 25 mikrometrů … minerální deska … při teplotě kolem 280°C …" (no price)
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [G] https://accessgudid.nlm.nih.gov/devices/16970469760023 (FDA GUDID: "TDP CQ-36 Heat Lamp",
#       labeler Chongqing Xinfeng Medical Instruments Co., Ltd.; floor model, heated plate with a
#       mineral coating, adjustable head height and angle, timer)
#   [K] https://fda.innolitics.com/submissions/PM/subpart-f-physical-medicine-therapeutic-devices/ILY/K043558
#       (Xinfeng 510(k) K043558 for CQ-27/CQ-36/CQ-55A: "provide topical heating for the purpose of
#       elevating tissue temperature"; distance 8–12 in; 5 casters; warm-up time). US 110 V version.
#   [L] Lhasa OMS CQ-36 instruction manual (via search excerpt): "use carefully and only as
#       directed, or may cause burns"
#   [F] the client's photo (floor stand on 5 castors, control box with digital display, grilled head)
name: Infračervená lampa TDP CQ-36
h1: Pronájem infračervené lampy TDP CQ-36
model: TDP CQ-36 # [P]
# [G]. TODO(klient): potvrďte výrobce podle štítku lampy (todo #39)
manufacturer: Chongqing Xinfeng Medical Instruments Co., Ltd.
category: svetelna-terapie
order: 50
summary: Stojanová infračervená lampa s minerální deskou, nastavitelnou hlavou a digitálním časovačem, na pojízdném podstavci.
metaTitle: null
metaDescription: >-
  Pronájem infračervené lampy TDP CQ-36 v Brně: stojanová lampa s minerální deskou,
  infračervené záření 2–25 μm, nastavitelná hlava a časovač. Vyzvednutí v Brně.
images:
  # [F] cut-out with stray specks (todo #24)
  - src: ../../assets/products/infracervena-lampa-tdp-cq-36.png
    alt: Infračervená lampa TDP CQ-36 na stojanu s pěti kolečky, s ovládací skříňkou s displejem a sklopnou hlavou s ochrannou mřížkou
variants:
  - id: den
    name: Denní pronájem
    # TODO(klient): cena pronájmu lampy TDP CQ-36 a jednotka (za den?) (todo #8)
    price: null
    unit: den
    note: null
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
# TODO(klient): je lampa k dispozici hned? (bez ceny ji zatím vedeme jako skladem; todo #8)
availability: skladem
availableFrom: null
# TODO(klient): potvrďte obsah balení (todo #16)
inBox:
  - Infračervená lampa TDP CQ-36 na pojízdném stojanu # [P], [F]
  - Návod k použití # [V] 21.3
# [K] "provide topical heating for the purpose of elevating tissue temperature"; [G] mineral plate.
# The 510(k)'s pain/blood-flow indications are health claims and are not used.
intendedUse: >-
  Výrobce Chongqing Xinfeng uvádí lampu TDP CQ-36 jako infračervenou lampu pro místní prohřátí
  pokožky a tkáně pod ní. Zdrojem záření je zahřátá deska s minerálním povlakem.
# TODO(klient): napájení, příkon, rozsah časovače, rozměry a hmotnost ze štítku nebo návodu evropské verze (todo #35, #39)
specs:
  - label: Zdroj záření
    value: deska s minerálním povlakem # [P] "minerální deska", [G]
  - label: Spektrum
    value: infračervené záření 2–25 μm # [P]; TODO(klient): podklady výrobce pro USA uvádějí 5–25 μm, ověřte na štítku (todo #39)
  - label: Teplota desky
    value: kolem 280 °C # [P]
  - label: Provedení
    value: stojanová lampa na pojízdném podstavci s pěti kolečky # [F], [K] "5 casters"
  - label: Hlava lampy
    value: nastavitelná výška a úhel # [G]
  - label: Časovač
    value: digitální # [F], [G]
manuals: []
# TODO(klient): úplná varování a kontraindikace z návodu (todo #33)
safety:
  - Hlava lampy je při provozu velmi horká, deska má kolem 280 °C. Nedotýkejte se jí a nezakrývejte ji. # [P] temperature
  - Návod k lampě upozorňuje, že při nesprávném použití může způsobit popáleniny. Dodržujte vzdálenost od pokožky a dobu použití podle návodu. # [L]
  - Lampu postavte na rovnou a stabilní podlahu v suchém a větraném prostoru. # [V] 9.3
  - Před prvním použitím si přečtěte návod k použití a varování výrobce. # [V] 9.4, 10.2
  - Poškozenou nebo nefunkční lampu nepoužívejte a neotevírejte. Závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Kolik stojí pronájem lampy CQ-36?
    # TODO(klient): cena (todo #8); [V] 4.2: the contract arises when we confirm the order
    a: >-
      Cenu pronájmu lampy právě upřesňujeme. Napište nám přes [kontakt](/kontakt) nebo
      v objednávce, na jak dlouho lampu potřebujete. Cenu vám sdělíme dřív, než objednávku
      potvrdíme.
  - q: Jak daleko od těla má lampa být?
    # [K] 8–12 in from the heating unit to the treated surface
    a: >-
      Podklady výrobce uvádějí vzdálenost hlavy lampy od pokožky přibližně 20–30 cm. Řiďte se
      vždy návodem, který dostanete s lampou.
  - q: Co je minerální deska a proč se lampa zahřívá?
    # [P] plate ~280 °C, 2–25 μm; [K] warm-up time
    a: >-
      Zdrojem záření není klasická žárovka, ale deska s povlakem z minerálů. Při provozu se
      zahřeje přibližně na 280 °C a vyzařuje infračervené (tepelné) záření. Proto lampa po
      zapnutí potřebuje chvíli, než se zahřeje.
  - q: Jaký je rozdíl oproti biolampě Bioptron?
    # [P] + bioptron.md sources
    a: >-
      Lampa TDP CQ-36 stojí na pojízdném stojanu a vyzařuje teplo z minerální desky.
      [Biolampa Bioptron](/pronajem/bioptron) je menší ruční lampa s polarizovaným světlem,
      kterou držíte asi 10 cm od pokožky.
related:
  - bioptron
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  "Terapeutická lampa … ke stimulaci a regeneraci těla" → "infračervená lampa pro místní
  prohřátí pokožky" (the maker's wording in its US filing). Removed: "Unikátní minerální deska
  obsahuje mnoho přírodních minerálů", "generuje elektromagnetické vlny", "proniká do hlubokých
  vrstev pokožky, podporuje dilataci cév a zvyšuje průtok krve. Zlepšuje tak zásobování tkání
  kyslíkem a živinami, čímž dochází k urychlení regenerace."
  OPEN: price (shown as "Cena na dotaz"). Maker = Chongqing Xinfeng per the US device database;
  please confirm from the lamp's label. Its US filing gives 5–25 μm, yours says 2–25 μm; we
  publish yours. The 20–30 cm distance and the burn warning come from US-market documents;
  check them against your manual. Weight and size for pickup: todo #35.
---

Infračervená lampa TDP CQ-36 je stojanová lampa na pojízdném podstavci s pěti kolečky. Zdrojem záření je deska s povlakem z minerálů, která se při provozu zahřeje přibližně na 280 °C a vyzařuje infračervené záření o vlnové délce 2–25 μm.

## Jak lampa vypadá a ovládá se

Hlava lampy je chráněná mřížkou a nastavíte ji do potřebné výšky a úhlu. Na stojanu je ovládací skříňka s digitálním časovačem. Výrobce, čínská firma Chongqing Xinfeng, lampu uvádí jako infračervenou lampu pro místní prohřátí pokožky. Podle jeho podkladů má být hlava lampy přibližně 20–30 cm od pokožky.

## Co je dobré vědět

Deska je při provozu velmi horká, a proto se hlavy lampy nedotýkejte a dodržujte vzdálenost a dobu použití podle návodu. Popisujeme jen, jak lampa funguje. Žádné účinky vám neslibujeme a lampa nenahrazuje lékařskou péči.

## Pronájem v Brně

Lampu si vyzvednete osobně v Brně, kde spolu sepíšeme předávací protokol a dostanete návod. Cenu pronájmu vám sdělíme na dotaz. Po vrácení lampu zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
