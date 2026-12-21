---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt (client's own text and prices)
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [Z] https://www.zapper.cz/index.php/super-ravo-zapper (manufacturer Z-technology; checked 2026-12-03)
#   [F] the client's photo src/assets/products/super-ravo-zapper.jpg, replaced by a generated photo 2026-12-20 (front label "1 Hz - 900 kHz",
#       "www.zapper.cz"; adapter, two hand electrodes)
name: Super Ravo Zapper
h1: Pronájem Super Ravo Zapperu
# The client asked for no model, version or maker to be listed (8 Dec 2026).
model: null
manufacturer: null
category: frekvencni-terapie
order: 20
summary: Multifunkční frekvenční generátor s jemným a plynulým nastavením frekvence od 1 Hz do 900 kHz. Signál se přivádí elektrodami.
metaTitle: null
metaDescription: >-
  Pronájem Super Ravo Zapperu v Brně: frekvenční generátor 1 Hz – 900 kHz s jemným
  nastavením frekvence a s elektrodami. Pronájem na měsíc, vyzvednutí v Brně.
images:
  - src: ../../assets/products/super-ravo-zapper.webp
    alt: Super Ravo Zapper s displejem a ovládacími šipkami, vedle síťový adaptér a dvě kovové válcové elektrody s červeným a černým kabelem
variants:
  # [P] "SUPER RAVO ZAPPER … 1800/měsíc"
  - id: mesic
    name: Měsíční pronájem
    price: 1800
    unit: mesic
    note: null
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
availability: skladem
availableFrom: null
# TODO(klient): které elektrody přesně jsou v sadách a stojí rozšířená sada víc? (todo #41)
inBox:
  - Frekvenční generátor Super Ravo Zapper # [P]
  - Standardní sada elektrod s kabelem # client 8 Dec 2026
  - Rozšířená sada s nerezovou nožní elektrodou # client 8 Dec 2026
  - Síťový adaptér # [F]
  - Návod k použití # [V] 21.3
# [Z] "…frekvenčního generátoru, který byl určen od začátku vývoje výhradně pro domácí používání."
# [Z] "Nedeklarujeme tedy, že Super Ravo Zapper je zdravotnický prostředek"
intendedUse: >-
  Výrobce popisuje Super Ravo Zapper jako frekvenční generátor, který byl od začátku
  vývoje určen výhradně pro domácí používání. Zároveň uvádí, že jej nedeklaruje jako zdravotnický
  prostředek.
specs:
  - label: Frekvenční rozsah
    value: 1 Hz – 900 kHz # [Z] "od 1 Hz do 900 000 Hz (900 kHz)", [F] front label
  - label: Nižší pásmo
    value: 1–999 Hz # [Z]
  - label: Vyšší pásmo
    value: 1–900 kHz # [Z]
  - label: Nastavení frekvence
    value: s přesností na tisíciny Hz nebo kHz # [Z]
  - label: Displej
    value: podsvícený, 2 řádky po 16 znacích # [Z] "Podsvícený displej 16 x 2 znaků."
  - label: Napájení
    value: síťový adaptér # [F]
manuals: []
# TODO(klient): varování a kontraindikace výrobce z návodu (todo #33)
safety:
  - Před prvním použitím si přečtěte návod k použití a varování výrobce. # [V] 9.4, 10.2
  - Elektrody používejte jen způsobem, který popisuje návod výrobce. # [V] 9.1, 9.2c
  - Poškozený nebo nefunkční přístroj ani poškozené kabely nepoužívejte. Přístroj neotevírejte a závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Co znamená frekvenční rozsah 1 Hz – 900 kHz?
    # [Z]
    a: >-
      Přístroj vytváří signál s frekvencí od 1 Hz do 900 kHz ve dvou pásmech: nižším (1–999 Hz)
      a vyšším (1–900 kHz). Frekvenci lze nastavit s přesností na tisíciny Hz nebo kHz.
      Jak přístroj nastavit a používat, popisuje návod výrobce, který dostanete s přístrojem.
  - q: Je Super Ravo Zapper zdravotnický prostředek?
    # [Z] + [V] 9.5
    a: >-
      Ne. Výrobce výslovně uvádí, že jej jako zdravotnický prostředek nedeklaruje. Přístroj
      nenahrazuje lékařskou péči ([obchodní podmínky, bod 9.5](/obchodni-podminky#bod-9-5)).
  - q: Čím se liší od univerzálního zapperu?
    # [P] both descriptions
    a: >-
      [Univerzální zapper](/pronajem/univerzalni-zapper) je malý přístroj napájený 9 V, který
      pracuje s takzvanou univerzální frekvencí. Super Ravo Zapper je multifunkční generátor:
      frekvenci si nastavíte sami v celém rozsahu 1 Hz – 900 kHz a používá se s různými druhy
      elektrod.
  - q: Mohu si pronájem prodloužit o další měsíc?
    # [V] 12.2, 12.3
    a: >-
      Ano, pokud vám potvrdíme, že je přístroj k dispozici. Ozvěte se nám před koncem sjednané
      doby pronájmu ([obchodní podmínky, bod 12.3](/obchodni-podminky#bod-12-3)).
related:
  - univerzalni-zapper
  - plazmovy-generator
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  "multifunkční frekvenční generátor s možností velice jemného a plynulého posunu frekvencí
  k provádění rezonančních terapií pomocí různých druhů elektrod" → "multifunkční frekvenční
  generátor s jemným a plynulým nastavením frekvence; signál se přivádí různými druhy elektrod"
  ("k provádění rezonančních terapií" removed). The maker's page quotes health claims from
  a letter by Dr. Clark; we use none of them.
  SPECS: only what the maker's page and the front of your device agree on (range, bands, step,
  display). Not published, because the current "Model 2026" may differ from your unit: output
  voltage 5–15 V p-p, memory 744 presets, USB. Confirm the version and the electrodes you lend.
---

Super Ravo Zapper je multifunkční frekvenční generátor. Frekvenci na něm nastavíte velmi jemně a plynule, v rozsahu od 1 Hz do 900 kHz. Signál se přivádí elektrodami. K dispozici je standardní sada elektrod a rozšířená sada s nerezovou nožní elektrodou.

## Jak se ovládá

Přístroj má podsvícený dvouřádkový displej a ovládá se šipkami a potvrzovacím tlačítkem. Frekvence pracuje ve dvou pásmech: nižším od 1 do 999 Hz a vyšším od 1 do 900 kHz. Hodnotu lze nastavit s přesností na tisíciny Hz nebo kHz. Napájí se ze síťového adaptéru.

## Co je dobré vědět

Výrobce uvádí, že přístroj od začátku vyvíjel pro domácí používání a že jej nedeklaruje jako zdravotnický prostředek. Popisujeme proto jen, jak přístroj funguje. Žádné účinky vám neslibujeme a přístroj nenahrazuje lékařskou péči.

## Pronájem v Brně

Super Ravo Zapper půjčujeme na měsíc. Vyzvednete si ho v Brně, nebo vám ho doručíme, při předání sepíšeme předávací protokol a dostanete návod a pokyny k obsluze. Pokud budete chtít pronájem prodloužit, ozvěte se před koncem sjednané doby. Po vrácení přístroj zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
