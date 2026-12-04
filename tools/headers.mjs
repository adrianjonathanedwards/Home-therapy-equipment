/**
 * Emits `dist/_headers` at the end of every build.
 *
 * WHY THIS IS GENERATED AND NOT A FILE IN public/
 * -----------------------------------------------
 * The Content-Security-Policy has to name the one inline <script> this site
 * ships   the motion gate in BaseLayout.astro   by hash, because the whole point
 * of the policy is that `script-src` does NOT carry 'unsafe-inline'. A hash
 * hand-copied into a static file is a trap: someone reformats the gate, the hash
 * stops matching, the gate is blocked, and the failsafe timer inside it never
 * arms   so `.js-motion` is never added, nothing is ever hidden, and the breakage
 * is invisible in review and only shows up as a silently missing CSP. Worse, the
 * reverse (a hash that matches nothing) fails closed and blanks the reveals.
 *
 * So the hashes are read back out of the built HTML. They cannot drift, because
 * they are computed from the same bytes Cloudflare will serve.
 *
 * ⚠ EXCEPT WHILE GOOGLE TAG MANAGER IS ON (src/data/site.ts GTM_ID).
 * A GTM container can run Custom HTML tags (a Meta Pixel, a session recorder), and
 * GTM injects a Custom HTML tag as an inline <script> at runtime. No hash can
 * name those: the client's marketing edits them in GTM, never in this repo. They
 * need 'unsafe-inline', and a browser IGNORES 'unsafe-inline' whenever a hash is
 * also listed. So while the GTM snippet is in the built HTML, script-src is
 * 'unsafe-inline' plus an allowlist of tag vendors (TAG_VENDORS below), and no
 * hashes. Take GTM out and the strict hash policy comes back on its own, because
 * the switch is read from the built HTML too.
 *
 * What still holds in that mode: external scripts load only from the listed
 * origins, and data can be sent only to the listed origins. What is gone: a
 * guarantee that no inline script runs that we did not write. That is the
 * nature of a tag manager, and this site has no user-generated content for an
 * injection to ride in on, but it is the trade, and it is the client's call.
 *
 * Cloudflare Pages reads dist/_headers at deploy time; it is not served.
 * Rules apply top to bottom and are CUMULATIVE: "If a header is applied twice
 * in the _headers file, the values are joined with a comma separator." So a
 * narrower rule that changes Cache-Control must first detach the value `/*`
 * set, with a `! Cache-Control` line ("removes only what earlier rules have
 * already added"), and then set its own. Without that, /_a/* files would get
 * "max-age=0, must-revalidate, public, max-age=31536000, immutable".
 * See https://developers.cloudflare.com/pages/configuration/headers/
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/** Every .html Astro just wrote. */
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(full) : e.name.endsWith('.html') ? [full] : [];
  });
}

/**
 * Hashes of inline <script> blocks.
 *
 * `src=` scripts are skipped   they are covered by 'self'. JSON-LD is included
 * even though no shipping browser enforces script-src against a non-executable
 * type: it costs one hash and it means a stricter UA cannot drop our structured
 * data on the floor.
 */
function inlineScriptHashes(dist) {
  const hashes = new Set();
  for (const file of htmlFiles(dist)) {
    const html = readFileSync(file, 'utf8');
    for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=/.test(attrs)) continue;
      hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

/** Whether any built page loads the Google Tag Manager container. */
function hasGtm(dist) {
  return htmlFiles(dist).some((file) =>
    readFileSync(file, 'utf8').includes('https://www.googletagmanager.com/gtm.js'),
  );
}

/*
 * Every origin Google Tag Manager's tags need, by vendor. Allowed ONLY while
 * GTM is on (see the note at the top of this file).
 *
 * ⚠ GTM IS A DOOR THE CLIENT'S MARKETING CAN OPEN WITHOUT US. A tag for a
 * vendor that is not listed here fails silently: the container fires, the CSP
 * blocks the vendor's script or beacon, and nothing shows up in their
 * dashboard. Adding a vendor in GTM means adding a row here. To find what a new
 * tag needs, open the site with GTM's Preview mode (Tag Assistant lists CSP
 * blocks under "Page issues"), or look for "Content Security Policy" errors in
 * the browser console.
 *
 * Google's own lists: https://developers.google.com/tag-platform/security/guides/csp
 */
const GOOGLE_TLDS = ['cz', 'sk'].map((tld) => `https://*.google.${tld}`);

const TAG_VENDORS = {
  /* GTM itself, and its Preview mode (Tag Assistant), which a marketer opens
     to debug the container on the live site. */
  gtm: {
    script: ['https://www.googletagmanager.com', 'https://tagmanager.google.com'],
    style: [
      'https://www.googletagmanager.com',
      'https://tagmanager.google.com',
      'https://fonts.googleapis.com',
    ],
    img: ['https://www.googletagmanager.com', 'https://ssl.gstatic.com', 'https://www.gstatic.com'],
    font: ['https://fonts.gstatic.com', 'data:'],
    connect: ['https://www.googletagmanager.com'],
    /* The <noscript> fallback in BaseLayout.astro is an iframe on this origin. */
    frame: ['https://www.googletagmanager.com'],
  },

  /* GA4 (configured inside the client's GTM container) with Google signals,
     plus Google Ads conversions and remarketing, which the same Google tag
     reaches for as soon as an Ads account is linked. `google.<TLD>` cannot be
     wildcarded: a visitor gets the Google domain of their own country, so this
     names the countries the customers come from. Anyone else loses an Ads
     audience ping, not their page view. */
  google: {
    script: ['https://www.googleadservices.com', 'https://www.google.com'],
    img: [
      'https://*.google-analytics.com',
      'https://*.g.doubleclick.net',
      'https://www.googleadservices.com',
      'https://pagead2.googlesyndication.com',
      'https://*.google.com',
      ...GOOGLE_TLDS,
    ],
    connect: [
      'https://*.google-analytics.com',
      'https://*.g.doubleclick.net',
      'https://ad.doubleclick.net',
      'https://www.googleadservices.com',
      'https://pagead2.googlesyndication.com',
      'https://*.google.com',
      ...GOOGLE_TLDS,
    ],
  },

  /*
   * Add a row here for every further vendor the client's marketing puts in
   * GTM (e.g. the Meta Pixel needs script connect.facebook.net, img + connect
   * www.facebook.com), AND give it a consent category in CookieBanner.astro
   * and a line on /ochrana-osobnich-udaju. See the note above TAG_VENDORS.
   */
};

/** Every vendor's origins for one directive, deduplicated. Empty when GTM is off. */
function tagOrigins(tags, directive) {
  if (!tags) return [];
  return [...new Set(Object.values(TAG_VENDORS).flatMap((v) => v[directive] ?? []))];
}

/** One directive: its own sources, then the tag vendors' for it, if GTM is on. */
const directive = (name, sources, tags, vendorKey = name.replace(/-src$/, '')) =>
  [name, ...sources, ...tagOrigins(tags, vendorKey)].join(' ');

function policy(scriptHashes, tags) {
  return [
    /* Nothing loads from anywhere but this origin BY DEFAULT. The only
       exception is, while GTM is on, the tag vendors in TAG_VENDORS. The map
       is a link that opens a new tab, not an embed. */
    "default-src 'self'",

    /* Without GTM: the bundled module is 'self'; the motion gate is named by
       hash. No 'unsafe-inline', no 'unsafe-eval', no CDN.
       With GTM: 'unsafe-inline' and the vendors' origins, and NO hashes, which
       would switch 'unsafe-inline' off. Still no 'unsafe-eval', which only GTM's
       Custom JavaScript variables need; they evaluate to undefined without it.
       See the note at the top of this file. */
    tags
      ? directive('script-src', ["'self'", "'unsafe-inline'"], tags)
      : `script-src 'self' ${scriptHashes.join(' ')}`,

    /* Astro emits component styles as real stylesheets, so 'self' covers them.
       'unsafe-inline' is here for `style="..."` attributes (astro:assets'
       responsive image styles, per-image object-position)   an inline STYLE
       cannot execute anything, and hashing per-element attributes needs
       'unsafe-hashes', which is a bigger loosening than this. */
    directive('style-src', ["'self'", "'unsafe-inline'"], tags),

    directive('img-src', ["'self'"], tags),
    directive('font-src', ["'self'"], tags),

    /* The site itself fetches nothing. Everything here is GTM's tags sending
       what they measured. */
    directive('connect-src', ["'self'"], tags),

    /* The order form POSTs to ORDER_ENDPOINT (src/data/site.ts), which is
       Web3Forms   https://api.web3forms.com/submit. If that is ever repointed
       at a same-origin Worker instead, this can drop back to just 'self'. */
    "form-action 'self' https://api.web3forms.com",

    /* Nothing frames this site (`frame-ancestors` below) and it frames
       nothing itself. While GTM is on, TAG_VENDORS adds GTM Preview mode's
       origin. */
    tags ? directive('frame-src', ["'self'"], tags) : "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",

    /* A <base> injection would repoint every relative URL on the page. */
    "base-uri 'none'",

    "manifest-src 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/* Every powerful browser feature is denied outright: the site uses none. */
const SECURITY = (csp) => `  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Cross-Origin-Opener-Policy: same-origin
  Permissions-Policy: accelerometer=(), autoplay=(), browsing-topics=(), camera=(), display-capture=(), encrypted-media=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=(), xr-spatial-tracking=()`;

export default function headers() {
  return {
    name: 'hte:headers',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const hashes = inlineScriptHashes(dist);
        const tags = hasGtm(dist);
        const csp = policy(hashes, tags);

        const file = `# GENERATED by tools/headers.mjs on every build. Do not edit by hand
# and do not move to public/ — the CSP script hashes are read back out of the
# built HTML so they can never fall out of step with it.

# The default rule. Everything below only overrides Cache-Control, and each of
# those rules starts with "! Cache-Control": Cloudflare JOINS a repeated header
# with a comma instead of replacing it, so the default is detached first.
#
# That last line: HTML is revalidated every time. These pages are the cheap part
# of the site (18 kB gzipped for the largest) and a stale price list is worse
# than a request, so no page is ever served from cache without asking.
#
# Comments are only recognised at the START of a line, so none of them may sit
# between the rule and its headers below.
/*
${SECURITY(csp)}
  Cache-Control: public, max-age=0, must-revalidate

# Downloadable documents (VOP, manuals). Stable names; a day of caching.
/docs/*
  ! Cache-Control
  Cache-Control: public, max-age=86400

# Everything Astro fingerprints. The hash IS the cache key, so a changed file
# is a changed URL and this can never serve something stale. One year, immutable.
/_a/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

# Subset variable fonts. Not fingerprinted — they are referenced by a stable
# path from global.css and preloaded from <head> — so they are versioned by
# hand: rename the file if the subset changes, or this will serve the old one
# for a year. tools/build-fonts.mjs writes them.
/fonts/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

# The share card and the icons: stable URLs a scraper or the OS asks for by
# name, so they cannot be fingerprinted. A day is long enough to be cheap and
# short enough that replacing one is not a year-long mistake.
/og-default.jpg
  ! Cache-Control
  Cache-Control: public, max-age=86400
/apple-touch-icon.png
  ! Cache-Control
  Cache-Control: public, max-age=86400
/favicon.png
  ! Cache-Control
  Cache-Control: public, max-age=86400
`;

        writeFileSync(path.join(dist, '_headers'), file);
        logger.info(
          tags
            ? `_headers written (Google Tag Manager found: tag-vendor policy, ${Object.keys(TAG_VENDORS).join(', ')})`
            : `_headers written (${hashes.length} inline script hash(es) pinned)`,
        );
      },
    },
  };
}
