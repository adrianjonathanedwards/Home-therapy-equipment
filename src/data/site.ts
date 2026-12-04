/**
 * Identity, contact and site-wide constants. One source of truth: nothing below
 * may be retyped into a component or a page.
 *
 * Known facts come from the client's VOP v1.0 (client-source/produkty/) and
 * docs/00-brief.md. Every fact the client has not supplied yet is `null` with a
 * `TODO(klient):` comment; docs/todo-klient.md has the matching row and the UI
 * fallback text, and tools/todo-report.mjs lists the open ones after every
 * build. NEVER replace a `null` with a plausible-looking guess.
 *
 * HARD SPACES. Strings that are rendered as-is carry U+00A0 where Czech
 * typography needs one (after one-letter words, inside "602 00", between a
 * number and its unit). They are written as the `\u00A0` escape, never as the
 * invisible character itself, so they survive copy-paste and reformatting.
 */

/** U+00A0. Used below so every hard space is visible in the source. */
const NB = '\u00A0';

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export const SITE = {
  /** The brand. English, never translated, never abbreviated in the UI. */
  name: 'Home therapy equipment',
  /** Canonical origin, no trailing slash. Must match `site` in astro.config.mjs. */
  url: 'https://www.hometherapyequipment.cz',
  lang: 'cs',
  /** Open Graph locale. */
  locale: 'cs_CZ',
  /**
   * The client's tagline, shortened: the original continues „Pomůžeme
   * s výběrem a doručíme po celé ČR, nebo k vyzvednutí na výdejním místě
   * v Brně.“ The delivery promise is dropped until the client confirms it
   * (docs/todo-klient.md #6).
   * Wave 5 QA (a11y T10): the client's „pomůcky … bez papírování a bez
   * předpisu“ became the wording below: "přístroje" is the site's word,
   * there IS paperwork (VOP, handover protocol), and "bez předpisu" implies a
   * medical context. Same sentence as the home hero lead. Flagged in todo-klient.
   */
  tagline: `Půjčujeme specializované terapeutické přístroje pro domácí použití, bez složitého vyřizování.`,

  /**
   * Customer phone, displayed in Czech convention ("+420 6xx xxx xxx", hard
   * spaces); `telHref` is the dialable form ("+4206xxxxxxxx") for `tel:` links.
   * Set both together.
   * TODO(klient): phone number (docs/todo-klient.md #3). While null, the phone
   * is hidden everywhere and "Zavolat" links go to /kontakt.
   */
  telefon: null as string | null,
  telHref: null as string | null,

  /**
   * Customer e-mail.
   * TODO(klient): e-mail address (docs/todo-klient.md #4). While null it is
   * hidden; /kontakt points to the order form instead.
   */
  email: null as string | null,
} as const;

/**
 * True once the client has supplied a phone or an e-mail. While false, no page
 * may invite people to "napište nám / zavolejte" or send them to /kontakt to
 * ask a question: /kontakt has nothing to offer yet, and the order form is not
 * a question channel (VOP 4.1: sending it is a binding expression of interest).
 * Render such lines and Kontakt buttons only when this is true.
 */
export const HAS_CONTACT = Boolean(SITE.telefon || SITE.email);

/* -------------------------------------------------------------------------- */
/* Company (the operator; also the GDPR data controller)                      */
/* -------------------------------------------------------------------------- */

export const COMPANY = {
  name: 'Inrespect s.r.o.',
  ico: '27693384',
  /** VOP 5.2: not a VAT payer, so every price on the site is final. */
  platceDph: false,
  /** Shown next to prices / in the footer when a VAT note is needed. */
  dphNote: 'Nejsme plátci DPH, uvedené ceny jsou konečné.',
  sidlo: {
    ulice: 'Preslova 393/18A',
    psc: `602${NB}00`,
    mesto: 'Brno',
    /** One line, for the footer and the privacy page. */
    text: `Preslova 393/18A, 602${NB}00 Brno`,
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Pickup (the only fulfilment method, docs/00-brief.md)                      */
/* -------------------------------------------------------------------------- */

/*
 * Field names are English here because docs/todo-klient.md refers to them
 * that way (`PICKUP.hours`).
 */
export const PICKUP = {
  /** City is known: pickup is in Brno only (docs/todo-klient.md #6). */
  city: 'Brno',
  /**
   * Street address of the výdejní místo, one line ("Ulice 12, 602 00 Brno").
   * TODO(klient): pickup address in Brno (docs/todo-klient.md #1).
   */
  address: null as string | null,
  /**
   * Opening / pickup hours, one human-readable line ("po–pá 9–17 h").
   * TODO(klient): pickup hours (docs/todo-klient.md #2).
   */
  hours: null as string | null,
  /**
   * Link that OPENS a map (mapy.com); nothing is embedded (CSP frame-src 'none').
   * TODO(klient): map link for the pickup address (docs/todo-klient.md #1).
   */
  mapUrl: null as string | null,
  /** Rendered while `address` is null. */
  addressFallback: `Brno – přesnou adresu sdělíme při potvrzení objednávky`,
  /** Rendered while `hours` is null. */
  hoursFallback: 'po domluvě',
} as const;

/* -------------------------------------------------------------------------- */
/* Order form → Web3Forms                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The order form is a native `<form method="POST">` straight to Web3Forms
 * (https://web3forms.com), which sends the e-mail and performs the redirect to
 * /objednavka/dekujeme itself, so it works without JavaScript and without a
 * backend. tools/headers.mjs allows this origin in `form-action`; repoint both
 * together if it ever changes.
 */
export const ORDER_ENDPOINT = 'https://api.web3forms.com/submit';

/**
 * Web3Forms access key: which Web3Forms inbox receives the orders. Not a
 * secret (it is designed to sit in public HTML and can only submit).
 * TODO(klient): Web3Forms access key (docs/todo-klient.md #5). While null the
 * form still renders, carries `data-unconfigured`, and `npm run dev` shows
 * that the inbox is not configured yet.
 */
export const WEB3FORMS_ACCESS_KEY: string | null = null;

/* -------------------------------------------------------------------------- */
/* Analytics + consent                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Google Tag Manager container. Optional (docs/todo-klient.md, launch
 * checklist). While null: no GTM loader, no cookie banner, and
 * tools/headers.mjs keeps the strict hash-pinned CSP.
 * TODO(klient): GTM container ID ("GTM-XXXXXXX"), if the client wants analytics.
 */
export const GTM_ID: string | null = null;

/**
 * Consent, two unrelated things under one name because both consumers expect
 * it here:
 *
 *  1. Cookie consent for the GTM loader in BaseLayout.astro (`hteMereni`) and
 *     CookieBanner.astro, the same shape as Hermanka: `klic`, `verze`,
 *     `platnostMs`, `ga4Id`. NOTHING in GTM loads until a visitor says yes.
 *     Used only when `GTM_ID` is set.
 *  2. The order form's consent texts (`vop`, `osobniUdaje`).
 *
 * CONTRACT-NOTE: contracts §4 lists SOUHLAS without a shape; the orchestrator
 * brief says "consent texts for the form", while §5 (BaseLayout "GTM consent
 * loader exactly as Hermanka") needs Hermanka's cookie fields. Both are here.
 */
export const SOUHLAS = {
  /** localStorage key for the cookie choice. The choice itself is not a cookie. */
  klic: 'hte-souhlas',
  /** Bump when the categories or the vendors in them change: everyone is asked again. */
  verze: 1,
  /** Ask again after a year. */
  platnostMs: 365 * 24 * 60 * 60 * 1000,
  /**
   * The GA4 property inside the GTM container, for Google's `ga-disable-<id>`
   * switch when analytics is refused. Only meaningful once GTM_ID is set; the
   * loader must skip the switch while this is null.
   * TODO(klient): GA4 measurement ID ("G-XXXXXXXXXX"), together with GTM_ID.
   */
  ga4Id: null as string | null,

  /**
   * Required checkbox `souhlas_vop`. `pred` + link(`odkaz` → `href`) + `za`
   * render as one sentence; the link opens the HTML terms.
   */
  vop: {
    pred: 'Souhlasím se ',
    odkaz: 'všeobecnými obchodními podmínkami',
    href: '/obchodni-podminky',
    za: '.',
  },
  /**
   * The privacy line under the form. An information notice, not a consent
   * checkbox: handling an order is "steps prior to a contract" (GDPR
   * Art. 6(1)(b)), which needs no consent. Adapted from Hermanka.
   */
  osobniUdaje: {
    pred: `Údaje z${NB}formuláře použijeme jen k${NB}vyřízení vaší objednávky. `,
    odkaz: `Jak s${NB}nimi zacházíme`,
    href: '/ochrana-osobnich-udaju',
    za: '.',
  },
} as const;

/* -------------------------------------------------------------------------- */
/* Navigation                                                                 */
/* -------------------------------------------------------------------------- */

export interface NavLink {
  href: string;
  label: string;
}

/** Primary navigation (header + mobile menu). contracts §4. */
export const NAV: readonly NavLink[] = [
  { href: '/pronajem', label: 'Přístroje' },
  { href: '/jak-to-funguje', label: 'Jak to funguje' },
  { href: '/caste-dotazy', label: 'Časté dotazy' },
  { href: '/kontakt', label: 'Kontakt' },
];

/** The header's call to action, styled as a button, after NAV. */
export const NAV_CTA: NavLink = { href: '/objednavka', label: 'Objednat' };

export interface NavGroup {
  heading: string;
  links: readonly NavLink[];
}

/**
 * Footer link columns. The category names and slugs mirror
 * src/content/categories/*.yaml (the slug IS the URL, see categoryUrl() in
 * src/lib/content.ts); change both together. The "Nastavení cookies" control
 * is a button the footer adds itself, only when GTM_ID is set.
 */
export const FOOTER_NAV: readonly NavGroup[] = [
  {
    heading: 'Přístroje',
    links: [
      { href: '/frekvencni-terapie', label: 'Frekvenční terapie' },
      { href: '/svetelna-terapie', label: 'Světelná terapie' },
      { href: '/magnetoterapie', label: 'Magnetoterapie' },
      { href: '/pro-tehotne', label: 'Pro těhotné' },
      { href: '/pronajem', label: 'Všechny přístroje' },
    ],
  },
  {
    heading: 'Pronájem',
    links: [
      { href: '/jak-to-funguje', label: 'Jak to funguje' },
      { href: '/caste-dotazy', label: 'Časté dotazy' },
      { href: '/objednavka', label: 'Objednávka' },
      { href: '/kontakt', label: 'Kontakt' },
    ],
  },
  {
    heading: 'Informace',
    links: [
      { href: '/obchodni-podminky', label: 'Obchodní podmínky' },
      { href: '/ochrana-osobnich-udaju', label: 'Ochrana osobních údajů' },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Terms (VOP)                                                                */
/* -------------------------------------------------------------------------- */

export const VOP = {
  verze: '1.0',
  /** ISO date the terms are valid from (VOP 21.2). */
  platnostOd: '2026-08-01',
  /** The same date as displayed in Czech ("1. 8. 2026", hard spaces). */
  platnostOdText: `1.${NB}8.${NB}2026`,
  /** HTML version, indexable. */
  url: '/obchodni-podminky',
  /** The client's PDF, copied to public/docs/ by the Assets agent. */
  pdf: '/docs/vop-v1.0.pdf',
} as const;
