---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt: "PEMF Magnus Pro X1 MP – Přístroj k aplikaci
#       magnetoterapie na bázi pokročilé technologie pulzního elektro-magnetického pole vč.
#       příslušenství a časovače. 700/den"
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [F] the client's photo of their unit: label "Magnus Pro X1 Clinic MP", front "Pulsed Electro
#       Magnetic Field Therapy", buttons Intensity ▲▼ (5 indicator lights), "5 min." and "10 min.",
#       one applicator socket; applicator label with a CAUTION line about pacemakers
#   [M] https://www.magnusmagnetica.com/product/magnus-pro-x1-mp-clinic/ (checked 2026-12-03):
#       "Clinic version for medical offices; powers one accessory at a time", industry "Human
#       Wellness & Medical". The current version lists a 5-10-30 min timer and intensity 1–9,
#       which does NOT match the client's 2016 unit (5/10 min), so those are not used.
#   [S] https://www.magnusmagnetica.com/support-resources/specifications/ (Magnus Pro devices:
#       "Voltage - Auto Sense 120-230 VAC 50-60 HZ")
name: PEMF Magnus Pro X1
h1: Pronájem magnetoterapie Magnus Pro X1
# [F] label. TODO(klient): jaký název používat – štítek „Magnus Pro X1 Clinic MP“, výrobce „Magnus Pro X1 MP Clinic“, váš seznam „Magnus Pro X1 MP“ (todo #15)
model: Magnus Pro X1 Clinic MP
manufacturer: Magnus Magnetica # [M], [F]
category: magnetoterapie
order: 60
summary: Přístroj pro pulzní magnetoterapii (PEMF) s řídicí jednotkou, aplikátory, nastavitelnou intenzitou a časovačem na 5 nebo 10 minut.
metaTitle: null
metaDescription: >-
  Pronájem Magnus Pro X1 pro pulzní magnetoterapii (PEMF) v Brně: řídicí jednotka
  s aplikátory, nastavitelná intenzita a časovač. Osobní vyzvednutí v Brně.
images:
  # [F] the box label includes a slogan we never quote (todo #22)
  - src: ../../assets/products/pemf-magnus-pro-x1.jpg
    alt: Řídicí jednotka Magnus Pro X1 Clinic MP v modrém krytu s tlačítky intenzity a časovače 5 a 10 minut, vedle stočené kabely aplikátorů
variants:
  # [P] "700/den"
  - id: den
    name: Denní pronájem
    price: 700
    unit: den
    note: null
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
availability: skladem
availableFrom: null
# TODO(klient): přesný seznam příslušenství – které aplikátory, pásky, obal (todo #16, #42)
inBox:
  - Řídicí jednotka Magnus Pro X1 Clinic MP s časovačem # [P] "vč. … časovače", [F]
  - Aplikátory a další příslušenství # [P] "vč. příslušenství", [F]
  - Návod k použití # [V] 21.3
# [F] "Pulsed Electro Magnetic Field Therapy"; [M] clinic version, one accessory at a time, human use
intendedUse: >-
  Výrobce Magnus Magnetica přístroj označuje jako zařízení pro terapii pulzním elektromagnetickým
  polem (PEMF). Verze Clinic je podle výrobce určena pro použití u lidí a pro ordinace; k jednotce
  se připojuje vždy jeden aplikátor.
specs:
  - label: Typ pole
    value: pulzní elektromagnetické pole (PEMF) # [F]
  - label: Časovač
    value: 5 nebo 10 minut # [F] buttons "5 min." and "10 min."
  - label: Intenzita
    value: nastavitelná tlačítky na jednotce # [F]
  - label: Aplikátory
    value: připojuje se vždy jeden # [M], [F] one socket
  - label: Napájení
    value: 120–230 V, 50–60 Hz (automatické přepnutí) # [S] Magnus Pro line; TODO(klient): ověřte na štítku vaší jednotky (todo #42)
manuals: []
# TODO(klient): úplná varování a kontraindikace z návodu (todo #33)
safety:
  - Výrobce na aplikátoru upozorňuje na opatrnost u osob s kardiostimulátorem (pacemakerem). Přesné znění varování najdete v návodu. # [F]
  - Před prvním použitím si přečtěte návod k použití a varování výrobce. # [V] 9.4, 10.2
  - Používejte jen aplikátory a příslušenství, které jste od nás dostali. # [V] 9.2b, 13.2
  - Poškozený přístroj ani poškozené kabely nepoužívejte. Jednotku neotevírejte a závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Co je pulzní magnetoterapie (PEMF)?
    # [F] "Pulsed Electro Magnetic Field Therapy", buttons
    a: >-
      PEMF je zkratka anglického Pulsed Electro Magnetic Field, tedy pulzní elektromagnetické
      pole. Řídicí jednotka vytváří v aplikátoru magnetické pole v pulzech. Intenzitu a délku
      použití (5 nebo 10 minut) nastavíte tlačítky na jednotce.
  - q: Mohu přístroj používat, když mám kardiostimulátor?
    # [F] applicator CAUTION label; [V] 10.1, 10.2
    a: >-
      Výrobce na aplikátoru uvádí upozornění pro osoby s kardiostimulátorem. Přečtěte si
      varování v návodu a poraďte se s lékařem dřív, než si přístroj objednáte. O použití
      přístroje rozhodujete sami ([obchodní podmínky, článek 10](/obchodni-podminky#clanek-10)).
  - q: Proč se přístroj jmenuje Clinic MP?
    # [M] "Clinic version for medical offices; powers one accessory at a time"
    a: >-
      Magnus Pro X1 vyrábí Magnus Magnetica v několika verzích. Verze Clinic je podle výrobce
      určena pro ordinace a napájí vždy jeden aplikátor. Půjčujeme ji pro domácí použití podle
      návodu.
related: []
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  "Přístroj k aplikaci magnetoterapie na bázi pokročilé technologie pulzního
  elektro-magnetického pole vč. příslušenství a časovače" → "Přístroj pro pulzní
  magnetoterapii (PEMF) s řídicí jednotkou, aplikátory … a časovačem" ("pokročilé technologie"
  removed). The box label "THE POWER TO HEAL" is never quoted (todo #22).
  NAME: page name "PEMF Magnus Pro X1", model field = the label on your unit (todo #15).
  SPECS: from your photo (5/10 min timer, intensity buttons, one socket) because the maker's
  current page describes a newer version (5/10/30 min, intensity 1–9). Power 120–230 V is the
  maker's spec for the Magnus Pro line; please check the label. Which applicators do you lend?
---

PEMF Magnus Pro X1 je přístroj pro pulzní magnetoterapii od amerického výrobce Magnus Magnetica. Půjčujeme verzi Magnus Pro X1 Clinic MP. Skládá se z řídicí jednotky a aplikátorů, ve kterých jednotka vytváří pulzní elektromagnetické pole (anglicky Pulsed Electro Magnetic Field, odtud zkratka PEMF).

## Jak se ovládá

Na jednotce nastavíte tlačítky intenzitu a délku jednoho použití: 5 nebo 10 minut. K jednotce se připojuje vždy jeden aplikátor, který si přiložíte podle návodu výrobce. Které aplikátory a příslušenství dostanete, uvedeme v předávacím protokolu.

## Co je dobré vědět

Výrobce verzi Clinic určuje pro použití u lidí a pro ordinace. Na aplikátoru upozorňuje na opatrnost u osob s kardiostimulátorem. Popisujeme jen, jak přístroj funguje. Žádné účinky vám neslibujeme a přístroj nenahrazuje lékařskou péči.

## Pronájem v Brně

Magnus Pro X1 půjčujeme na dny. Vyzvednete si ho osobně v Brně, kde spolu sepíšeme předávací protokol, zkontrolujete příslušenství a dostanete návod. Po vrácení přístroj zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
