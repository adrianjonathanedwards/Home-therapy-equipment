/**
 * Turns dist/ into a client preview for GitHub Pages, in a separate folder.
 *
 * A GitHub project page is served under /<repo>/, but the site links
 * root-relative (/pronajem, /_a/…, /fonts/…). This copies dist/ and:
 *   - prefixes every root-relative href, src, srcset, action and CSS url()
 *     with the base path;
 *   - marks every page noindex and replaces robots.txt with "Disallow: /";
 *   - drops what only the real host or crawlers use (_headers, sitemaps,
 *     llms.txt) and the /dev pages;
 *   - adds .nojekyll, without which GitHub Pages hides the _a/ folder.
 * Then it checks that every local link and asset in the copy resolves to a
 * file and that no unprefixed root path is left, and exits 1 if not.
 *
 *   npm run build:gh-pages                      (base /Home-therapy-equipment/redesign, into .gh-pages/)
 *   node tools/gh-pages-preview.mjs /repo-name out-dir
 *
 * The production build (dist/) is not changed.
 */
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';

const base = (process.argv[2] ?? '/Home-therapy-equipment/redesign').replace(/\/$/, '');
const root = process.cwd();
const out = resolve(process.argv[3] ?? '.gh-pages');

if (!/^(\/[\w.-]+)+$/.test(base)) throw new Error(`Base must look like /repo-name or /repo-name/sub, got "${base}".`);
if (out === root || root.startsWith(out + sep) || out === resolve('dist')) {
  throw new Error(`Refusing to write the preview into ${out}.`);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(resolve('dist'), out, { recursive: true });
for (const p of ['_headers', 'sitemap-index.xml', 'sitemap-0.xml', 'llms.txt', 'dev']) {
  await rm(join(out, p), { recursive: true, force: true });
}
await writeFile(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
await writeFile(join(out, '.nojekyll'), '');

const isRootPath = (u) => u.startsWith('/') && !u.startsWith('//');
const ATTR = /(\s(?:href|src|action|poster)=)(["'])(\/(?!\/)[^"']*)\2/g;
const SRCSET = /(\s(?:srcset|imagesrcset)=)(["'])([^"']*)\2/g;
const CSS_URL = /url\((["']?)(\/(?!\/)[^"')]*)\1\)/g;
const NOINDEX = '<meta name="robots" content="noindex, nofollow">';

const rewriteCss = (s) => s.replace(CSS_URL, (_, q, u) => `url(${q}${base}${u}${q})`);
const rewriteSrcset = (v) =>
  v
    .split(',')
    .map((c) => {
      const t = c.trim();
      return isRootPath(t) ? c.replace(t, base + t) : c;
    })
    .join(',');
const rewriteHtml = (s) =>
  rewriteCss(
    s
      .replace(ATTR, (_, a, q, u) => `${a}${q}${base}${u}${q}`)
      .replace(SRCSET, (_, a, q, v) => `${a}${q}${rewriteSrcset(v)}${q}`)
      .replace('</head>', `${NOINDEX}</head>`),
  );

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const pages = [];
for await (const file of walk(out)) {
  const ext = extname(file);
  if (ext === '.html') {
    await writeFile(file, rewriteHtml(await readFile(file, 'utf8')));
    pages.push(file);
  } else if (ext === '.css') {
    await writeFile(file, rewriteCss(await readFile(file, 'utf8')));
  }
}

// ---- Check the copy ----
const exists = async (p) => !!(await stat(p).catch(() => null));
async function resolves(url) {
  const path = decodeURIComponent(url.split(/[?#]/)[0].slice(base.length)) || '/';
  const file = join(out, ...path.split('/').filter(Boolean));
  if (path.endsWith('/')) return exists(join(file, 'index.html'));
  return (await exists(join(file, 'index.html'))) || ((await stat(file).catch(() => null))?.isFile() ?? false);
}

const problems = new Set();
const checked = new Map();
const URLS = /\s(?:href|src|action|poster|srcset|imagesrcset)=(["'])([^"']*)\1/g;
for (const page of pages) {
  const html = await readFile(page, 'utf8');
  const where = relative(out, page);
  if (!html.includes(NOINDEX)) problems.add(`${where}: no noindex meta`);
  for (const [, , value] of html.matchAll(URLS)) {
    const urls = value.includes(',') || / \d+[wx]$/.test(value.trim())
      ? value.split(',').map((c) => c.trim().split(/\s+/)[0])
      : [value];
    for (const u of urls) {
      if (!isRootPath(u)) continue;
      if (!u.startsWith(base + '/') && u !== base) {
        problems.add(`${where}: unprefixed ${u}`);
        continue;
      }
      if (!checked.has(u)) checked.set(u, await resolves(u));
      if (!checked.get(u)) problems.add(`${where}: broken ${u}`);
    }
  }
}

console.log(`gh-pages preview: ${pages.length} pages, ${checked.size} local URLs checked, base ${base}, in ${out}`);
if (problems.size) {
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
