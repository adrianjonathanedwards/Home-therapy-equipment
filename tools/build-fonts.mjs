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
import { plainZero } from './plain-zero.mjs';

const CACHE = '.cache/fonts';
const OUT = 'public/fonts';

const SOURCES = {
  'SourceSerif4-var.ttf':
    'https://github.com/google/fonts/raw/main/ofl/sourceserif4/SourceSerif4%5Bopsz%2Cwght%5D.ttf',
  'AtkinsonHyperlegibleNext-var.ttf':
    'https://github.com/google/fonts/raw/main/ofl/atkinsonhyperlegiblenext/AtkinsonHyperlegibleNext%5Bwght%5D.ttf',
};

const FACES = [
  {
    out: 'source-serif-4-var.woff2',
    src: 'SourceSerif4-var.ttf',
    // Display face, headings only, ONE weight: 600. Both axes are pinned, so the
    // "variable" file is in practice a single static instance cut from the
    // variable master (the -var name is kept because package.json expects it).
    //
    // opsz 32: headings run 25–49 px. Source Serif's optical-size axis goes
    // 8–60; at the 60 "Display" end the hairlines thin out and the carons on
    // ě š č ř ž get spindly. 32 is a touch sturdier than `font-optical-sizing:
    // auto` would pick for an h2, which is the right side to err on for older
    // readers. Pinning costs nothing in bytes (all opsz values measured 12.7–
    // 13.2 kB); keeping the axis live costs ~5×.
    //
    // Keeping wght as a 400–600 range instead measured 46 kB with layout closure:
    // we do not set serif at 400, so we do not ship it.
    variationAxes: { opsz: 32, wght: 600 },
    noLayoutClosure: true,
  },
  // Body face: two STATIC instances, 400 and 600, each with a plain zero.
  // The client wants unslashed zeros (2026-12-04); Atkinson draws its zero
  // slashed and has no plain alternate, so tools/plain-zero.mjs redraws the
  // counter. That glyph surgery needs static outlines (no gvar), which is why
  // the former single variable file (13.9 kB, wght 400–600) became two files:
  // 8.1 + 8.6 kB, one extra request, all fonts still under 30 kB.
  {
    out: 'atkinson-hyperlegible-next-400.woff2',
    src: 'AtkinsonHyperlegibleNext-var.ttf',
    variationAxes: { wght: 400 },
    noLayoutClosure: true,
    plainZero: true,
  },
  {
    out: 'atkinson-hyperlegible-next-600.woff2',
    src: 'AtkinsonHyperlegibleNext-var.ttf',
    variationAxes: { wght: 600 },
    noLayoutClosure: true,
    plainZero: true,
  },
];

/*
 * `noLayoutClosure`: harfbuzz normally adds every glyph reachable through the
 * default OpenType features (fraction numerators/denominators, superiors,
 * ligatures, alternates). For Source Serif that is more than half the file:
 * 29.1 kB with closure, 13.1 kB without. Kerning (GPOS) is kept; precomposed
 * Czech glyphs are mapped directly in cmap and their composite components are
 * always kept. What is lost: automatic fi/fl ligatures and `frac`, neither of
 * which this site uses.
 */

/*
 * Per-face budget. All three files are preloaded, so every byte here is first-paint
 * weight. 20 kB leaves ample headroom over what ships today (13.1 / 8.1 / 8.6 kB)
 * for a charset addition; the whole type system stays at ~30 kB.
 */
const BUDGET_BYTES = 20 * 1024;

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
  const options = { variationAxes: face.variationAxes, noLayoutClosure: face.noLayoutClosure };
  let buf;
  if (face.plainZero) {
    // Static TrueType first, redraw the zero, then compress.
    const ttf = await subsetFont(readFileSync(`${CACHE}/${face.src}`), CHARSET, { ...options, targetFormat: 'truetype' });
    buf = await subsetFont(plainZero(ttf), CHARSET, { targetFormat: 'woff2', noLayoutClosure: true });
  } else {
    buf = await subsetFont(readFileSync(`${CACHE}/${face.src}`), CHARSET, { ...options, targetFormat: 'woff2' });
  }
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
