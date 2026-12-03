---
# SAMPLE (Data agent, Wave 1). Never published: `draft: true` keeps it out of
# getProducts(), getProduct(), related devices, the sitemap and every page.
# It exists to exercise every field of the products schema (contracts §3),
# including the empty-images path. Copy agent: use it as the template for real
# devices, then leave it here (or delete it once real products exist).
#
# Real files: the filename is the slug and the URL (/pronajem/{slug}); a fact
# the client has not given yet is `null` with a TODO marker comment next to it
# (see docs/todo-klient.md).
name: Ukázkový přístroj
h1: Pronájem ukázkového přístroje
model: null
manufacturer: Ukázkový výrobce s.r.o.
category: svetelna-terapie
order: 999
summary: Ukázkový přístroj pro test schématu. Stručná věta pro kartu a úvod stránky, nejvýše 160 znaků.
metaTitle: null
metaDescription: >-
  UKÁZKA, draft: Ukázkový přístroj k pronájmu v Brně. Popis pro vyhledávače,
  140 až 160 znaků, bez zdravotních tvrzení, s cenou a kaucí předem.
# Empty on purpose: the page shows the placeholder tile (docs/todo-klient.md #19).
# A real entry: - src: ../../assets/products/{slug}.jpg
#                 alt: Popis fotografie česky
images: []
variants:
  - id: zakladni
    name: Základní
    price: 130
    unit: den
    note: null
  - id: s-prislusenstvim
    name: S příslušenstvím
    price: null
    unit: mesic
    note: včetně příslušenství a návodu
deposit: 2000
minPeriod: 7 dní
availability: vypujceno
availableFrom: 2027-01-15
inBox:
  - Ukázkový přístroj
  - Napájecí adaptér
intendedUse: Výrobce uvádí, k čemu je přístroj určen. Popisujeme jen jeho uvedené určení, nic neslibujeme.
specs:
  - label: Napájení
    value: 230 V
  - label: Hmotnost
    value: 1.2
manuals:
  - title: Návod k použití (PDF)
    file: /docs/ukazkovy-navod.pdf
safety:
  - Před prvním použitím si přečtěte návod a varování výrobce.
faq:
  - q: Je to jen ukázka?
    a: Ano. Tento záznam se nikde nezobrazuje.
related: []
draft: true
reviewNotes: Poznámka pro klienta. Nikdy se nevykresluje.
---

Popis zařízení v markdownu. **Tučně**, [odkaz](/kontakt) a odstavce.

Druhý odstavec s cenou 1 800 Kč a předložkou v Brně.
