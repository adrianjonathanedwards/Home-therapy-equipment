---
# Copy agent, Wave 2. Sources:
#   [P] client-source/produkty/položky.txt (client's own text and prices)
#   [V] client-source/produkty/VŠEOBECNÉ OBCHODNÍ PODMÍNKY V1.0.pdf (VOP)
#   [Z] https://www.zapper.cz/index.php/plazmovy-generator-rpz-15 (Z-technology, maker of the
#       RPZ plasma generators shown on both client photos; checked 2026-12-03)
#   [F] the client's photos in src/assets/products/
name: Plazmový generátor
h1: Pronájem plazmového generátoru
# TODO(klient): přesný model plazmového generátoru (RPZ 14, 15 nebo 16?) a název PC aplikace (todo #13, #23)
model: null
# TODO(klient): výrobce plazmového generátoru; obě fotografie ukazují generátory RPZ od Z-technology (zapper.cz), u přístroje to nemáme ověřené (todo #13)
manufacturer: null
category: frekvencni-terapie
order: 10
summary: Frekvenční generátor, který vysílá řízené frekvenční pole přes skleněnou plazmovou výbojku. Ve variantě s PC dostanete i počítač s ovládací aplikací.
metaTitle: null
metaDescription: >-
  Pronájem plazmového generátoru v Brně: frekvenční generátor s plazmovou výbojkou
  a 100 přednastavenými programy, volitelně s PC a aplikací. Osobní vyzvednutí.
images:
  # [F] RPZ 16 render, label "PLASMA GENERATOR RPZ 16" (todo #23)
  - src: ../../assets/products/plazmovy-generator.jpg
    alt: Plazmový generátor RPZ 16 ve stříbrné skříni s displejem, dvěma ručkovými měřidly a skleněnou plazmovou výbojkou nahoře
  # [F] RPZ 14 with a small laptop connected by USB cable
  - src: ../../assets/products/plazmovy-generator-s-pc.jpg
    alt: Plazmový generátor RPZ 14 se svítící plazmovou výbojkou, připojený kabelem k malému notebooku
variants:
  # [P] "PLAZMOVÝ GENERÁTOR … přednastavených programů (100). 700/den"
  - id: bez-pc
    name: Bez PC
    price: 700
    unit: den
    note: 100 přednastavených programů
  # [P] "PLAZMOVÝ GENERÁTOR s PC … dodávka včetně PC s aplikací … 750/den"
  - id: s-pc
    name: S PC
    price: 750
    unit: den
    note: včetně počítače s ovládací aplikací
# TODO(klient): výše kauce (todo #9)
deposit: null
minPeriod: null
availability: skladem
availableFrom: null
# TODO(klient): úplný obsah balení – napájecí kabel, obal nebo kufr, co přesně je u PC (todo #16)
inBox:
  - Plazmový generátor se skleněnou plazmovou výbojkou # [P] "přenášeným přes plazmovou výbojku"
  - Počítač s ovládací aplikací (jen varianta s PC) # [P] "dodávka včetně PC s aplikací"
  - Návod k použití # [V] 21.3 "obdržel návod"
# [P] description of the device; [Z] "RPZ 16 je experimentální přístroj a není rozhodně zamýšlen
# k léčení či ošetřování nemocí." + "RPZ 16 není zdravotnický prostředek."
intendedUse: >-
  Přístroj vysílá řízené frekvenční pole přes plazmovou výbojku podle přednastavených programů,
  bez kontaktu s tělem. Výrobce plazmových generátorů řady RPZ uvádí, že jde o experimentální
  přístroj, který není zdravotnickým prostředkem a není určen k léčení ani ošetřování nemocí.
# TODO(klient): další parametry jen z návodu nebo štítku vašeho přístroje – napájení, příkon, rozměry, hmotnost (todo #17, #35)
specs:
  - label: Přednastavené programy
    value: 100 # [P]
  - label: Přenos frekvenčního pole
    value: přes plazmovou výbojku, bez kontaktu s tělem # [P] "bezkontaktní"
  - label: Ovládání (varianta s PC)
    value: aplikace v dodaném počítači, kromě přednastavených programů umožňuje výběr dalších programů # [P], rewritten (see reviewNotes)
manuals: []
# TODO(klient): varování a kontraindikace výrobce z návodu (todo #33)
safety:
  - Před prvním použitím si přečtěte návod k použití a varování výrobce. # [V] 9.4, 10.2
  - Přístroj postavte na stabilní podložku v suchém a větraném prostoru. # [V] 9.3
  - Plazmová výbojka je skleněná. Při přenášení a převozu s přístrojem zacházejte opatrně. # [P][F] glass tube
  - Poškozený nebo nefunkční přístroj nepoužívejte, neotevírejte ho a neopravujte. Závadu nám hned nahlaste. # [V] 9.2, 11.2, 11.3
faq:
  - q: Jaký je rozdíl mezi variantou bez PC a s PC?
    # [P] both variants
    a: >-
      Varianta bez PC se ovládá přímo na přístroji a pracuje se 100 přednastavenými programy.
      Ve variantě s PC dostanete navíc počítač s ovládací aplikací, která kromě přednastavených
      programů umožňuje vybrat i další programy. Ceny obou variant najdete v ceníku výše.
  - q: Jaký model RPZ půjčujete?
    # [V] 3.2, 8.2: the handover protocol lists the device and accessories
    a: >-
      Na fotografiích jsou plazmové generátory řady RPZ. Přesné označení přístroje, který vám
      předáme, uvedeme v potvrzení objednávky a v předávacím protokolu.
  - q: Je plazmový generátor zdravotnický prostředek?
    # [Z] + [V] 10.4
    a: >-
      Ne. Výrobce plazmových generátorů řady RPZ uvádí, že nejde o zdravotnický prostředek
      a přístroj není určen k léčení ani ošetřování nemocí. Pronájmem vám zajišťujeme zařízení
      pro domácí použití podle návodu, bez zaručených účinků
      ([obchodní podmínky, bod 10.4](/obchodni-podminky#bod-10-4)).
  - q: Jaký je rozdíl mezi plazmovým generátorem a zapperem?
    # [P] all three descriptions
    a: >-
      Plazmový generátor vysílá frekvenční pole přes skleněnou plazmovou výbojku a těla se
      nedotýká. Zappery jsou malé generátory, jejichž signál se přivádí elektrodami. Plazmový
      generátor půjčujeme na dny, [Super Ravo Zapper](/pronajem/super-ravo-zapper)
      a [univerzální zapper](/pronajem/univerzalni-zapper) na měsíce.
related:
  - super-ravo-zapper
  - univerzalni-zapper
draft: false
reviewNotes: >-
  CLAIMS REWRITTEN (client + Jarek please confirm):
  (1) "k provedení bezkontaktní rezonanční terapie pomocí přednastavených programů" →
  "vysílá řízené frekvenční pole přes plazmovou výbojku podle přednastavených programů, bez
  kontaktu s tělem" ("terapie" removed: the maker says it is not meant to treat illness).
  (2) s PC: "umožňující mimo přednastavené programy i výběr konkrétního patogenu" →
  "kromě přednastavených programů umožňuje výběr dalších programů".
  OPEN: model and maker are not confirmed. The photo without PC is a render of an RPZ 16, the
  photo with PC shows an RPZ 14 with a netbook. Z-technology lists 350 presets for the RPZ 16,
  your text says 100, so we publish 100 and no RPZ 16 specs (power, 25 kg, size). The maker's
  page also calls the RPZ 16 "experimentální přístroj"; we quote that in intendedUse. Weight
  and size matter for pickup (todo #35). Prices are not repeated in the body text so they never
  go stale; the price table and the page title come from the variants.
---

Plazmový generátor je frekvenční generátor, který vysílá řízené frekvenční pole přes skleněnou plazmovou výbojku. S tělem se nedotýká: přístroj stojí na stole a pracuje podle zvoleného programu.

## Dvě varianty

**Bez PC.** Přístroj ovládáte přímo na jeho panelu a vybíráte ze 100 přednastavených programů.

**S PC.** K přístroji dostanete i počítač s ovládací aplikací. Ta kromě přednastavených programů umožňuje vybrat další programy. Varianta s PC je vhodná, pokud chcete pracovat s větším výběrem programů než ty, které jsou uložené v přístroji.

## Co je dobré vědět

Na fotografiích jsou plazmové generátory řady RPZ (RPZ 16 a RPZ 14). Přesné označení přístroje, který vám půjčíme, uvedeme v potvrzení objednávky. Výrobce řady RPZ uvádí, že jde o experimentální přístroj, nikoli o zdravotnický prostředek. Žádné účinky vám neslibujeme a přístroj nenahrazuje lékařskou péči.

## Pronájem v Brně

Generátor si vyzvednete osobně v Brně. Při předání spolu sepíšeme předávací protokol, zkontrolujete, že je vše kompletní, a dostanete návod a pokyny k obsluze. Cena se počítá za každý den pronájmu a délku pronájmu si zvolíte v objednávce. Po vrácení přístroj zkontrolujeme a vyúčtujeme kauci – odečteme z ní cenu pronájmu.
