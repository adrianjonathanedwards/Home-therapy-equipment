#!/usr/bin/env node
/**
 * Generates the self-hosted woff2 subsets in public/fonts/.
 *
 *   npm run build:fonts     # download sources, subset, enforce budget, verify
 *
 * Sources are the upstream variable fonts from google/fonts (OFL). They are cached
 * in .cache/fonts/ (gitignored); the generated woff2 files in public/fonts/ ARE
 * committed, so a normal build and a normal deploy need no network access.
 *
 * Read docs/02-design-system.md §3 before changing the axes, the options or the
 * charset (tools/charset.mjs).
 *
 * ⚠ /fonts/* is served `immutable` for a year (tools/headers.mjs) under a stable
 * name. Once the site is live, a changed subset must ship under a NEW file name
 * (update the @font-face in src/styles/global.css, the preload in BaseLayout and
 * the `verify:fonts` script in package.json), or returning visitors keep the old
 * bytes for a year.
 */
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import subsetFont from 'subset-font';
import { CHARSET } from './charset.mjs';

const CACHE = '.cache/fonts';
const OUT = 'public/fonts';

const SOURCES = {
  'HankenGrotesk-var.ttf':
    'https://github.com/google/fonts/raw/main/ofl/hankengrotesk/HankenGrotesk%5Bwght%5D.ttf',
};

const FACES = [
  {
    out: 'hanken-grotesk-var.woff2',
    src: 'HankenGrotesk-var.ttf',
    // The one face: headings, body, labels, the logo wordmark. A calm, open
    // grotesque; the hierarchy comes from weight and size alone. wght stays
    // live, 400–700 (body 400, labels 500, h4 and buttons 600, h1–h3 700).
    // Chosen over Instrument Sans because it also has ≈ µ μ ² ± (price hint,
    // device specs), which Instrument Sans lacks.
    variationAxes: { wght: { min: 400, max: 700 } },
    noLayoutClosure: true,
  },
];

/*
 * `noLayoutClosure`: harfbuzz normally adds every glyph reachable through the
 * default OpenType features (fraction numerators/denominators, superiors,
 * ligatures, alternates); dropping them roughly halves a file. Kerning (GPOS) is
 * kept; precomposed Czech glyphs are mapped directly in cmap and their composite
 * components are always kept.
 */

/*
 * Per-face budget. One face, preloaded by BaseLayout.
 */
const BUDGET_BYTES = 28 * 1024;

mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT, { recursive: true });

for (const [file, url] of Object.entries(SOURCES)) {
  const path = `${CACHE}/${file}`;
  if (existsSync(path)) continue;
  console.log(`↓ ${file}`);
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`Download failed (${res.status}): ${url}`);
    process.exit(1);
  }
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
}

console.log(`\ncharset: ${[...CHARSET].length} codepoints\n`);

let over = false;
for (const face of FACES) {
  const buf = await subsetFont(readFileSync(`${CACHE}/${face.src}`), CHARSET, {
    targetFormat: 'woff2',
    variationAxes: face.variationAxes,
    noLayoutClosure: face.noLayoutClosure,
  });
  writeFileSync(`${OUT}/${face.out}`, buf);
  const kb = (buf.length / 1024).toFixed(1);
  const ok = buf.length <= BUDGET_BYTES;
  if (!ok) over = true;
  console.log(
    `${ok ? '✓' : '✗'} ${face.out.padEnd(38)} ${kb.padStart(6)} kB  (budget ${BUDGET_BYTES / 1024} kB)`
  );
}

if (over) {
  console.error('\nA face is over budget. Trim the charset or an axis before committing.');
  process.exit(1);
}

console.log('');
execFileSync(
  process.execPath,
  ['tools/verify-font-coverage.mjs', ...FACES.map((f) => `${OUT}/${f.out}`)],
  { stdio: 'inherit' }
);
