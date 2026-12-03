/**
 * Lists the client facts the site is still missing, after every build.
 *
 * docs/00-plan.md §3: "the build prints a warning listing unresolved TODOs
 * (never silently ships 'undefined')". Two sources:
 *
 *  1. Every `TODO(klient):` marker in src/** (code comments, YAML/frontmatter
 *     comments, markdown). A mention of the marker inside backticks, as in
 *     documentation, is not counted; a marker needs the colon.
 *  2. Every constant or object field in src/data/site.ts whose value is
 *     `null` (SITE.telefon, PICKUP.address, WEB3FORMS_ACCESS_KEY, …): those are
 *     unknown client facts by definition (see the header of site.ts).
 *
 * One `warn` with file:line and the text, or one `info` when nothing is open.
 * It NEVER fails the build: any error here is caught and logged.
 * docs/todo-klient.md is the human list; keep the two in step.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT_EXT = new Set([
  '.ts', '.mts', '.js', '.mjs', '.astro', '.md', '.mdx', '.yaml', '.yml', '.json', '.css', '.html',
]);

const MARKER = /(?<!`)TODO\(klient\):\s*(.*)$/;

/** Every text file below `dir`, recursively. */
function textFiles(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return textFiles(full);
    return TEXT_EXT.has(path.extname(e.name)) ? [full] : [];
  });
}

/** Strips comment closers and markup from the end of a marker's text. */
function tidy(text) {
  return text
    .replace(/\s*(\*\/|-->|\}\s*$|\*\/\s*\}).*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMarkers(root) {
  const found = [];
  for (const file of textFiles(path.join(root, 'src'))) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = line.match(MARKER);
      if (!m) return;
      // The marker's text may continue on following comment lines: join
      // them until a sentence ends, then keep only the first sentence.
      let text = tidy(m[1]);
      for (let j = i + 1; j < lines.length && !/[.!?]$/.test(text); j++) {
        const next = lines[j].match(/^\s*(?:\*(?!\/)|#|\/\/)\s?(.*)$/);
        if (!next || !next[1].trim() || MARKER.test(lines[j])) break;
        text += ' ' + tidy(next[1]);
      }
      text = text.replace(/([.!?])\s+(?=\p{Lu}).*$/u, '$1');
      found.push({ where: `${path.relative(root, file).replace(/\\/g, '/')}:${i + 1}`, text });
    });
  }
  return found;
}

/**
 * `null` client facts in src/data/site.ts. Tracks the enclosing
 * `export const NAME = {` so nested fields read as NAME.field.
 */
function findSiteNulls(root) {
  const file = path.join(root, 'src/data/site.ts');
  let source;
  try {
    source = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  const found = [];
  let current = null;
  source.split(/\r?\n/).forEach((line, i) => {
    const top = line.match(/^export\s+const\s+(\w+)\s*(?::[^=]+)?=\s*(.*)$/);
    if (top) {
      current = top[2].startsWith('{') ? top[1] : null;
      if (/^null\b/.test(top[2])) found.push({ where: `src/data/site.ts:${i + 1}`, text: `${top[1]} = null` });
      return;
    }
    if (/^\}/.test(line)) {
      current = null;
      return;
    }
    const field = line.match(/^\s+(\w+):\s*null\b/);
    if (field && current) {
      found.push({ where: `src/data/site.ts:${i + 1}`, text: `${current}.${field[1]} = null` });
    }
  });
  return found;
}

export default function todoReport() {
  let root = process.cwd();
  return {
    name: 'hte:todo-report',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = fileURLToPath(config.root);
      },
      'astro:build:done': ({ logger }) => {
        try {
          const markers = findMarkers(root);
          const nulls = findSiteNulls(root);
          if (markers.length === 0 && nulls.length === 0) {
            logger.info('No open client facts (no TODO(klient) markers, no nulls in site.ts).');
            return;
          }
          const pad = Math.max(...[...markers, ...nulls].map((f) => f.where.length));
          const list = (items) => items.map((f) => `  ${f.where.padEnd(pad)}  ${f.text}`).join('\n');
          const parts = [
            `${markers.length + nulls.length} open client fact(s) – the site shows fallbacks for these. See docs/todo-klient.md.`,
          ];
          if (nulls.length) parts.push(`null in src/data/site.ts (${nulls.length}):\n${list(nulls)}`);
          if (markers.length) parts.push(`TODO(klient) markers (${markers.length}):\n${list(markers)}`);
          logger.warn(parts.join('\n'));
        } catch (error) {
          logger.warn(`todo-report skipped: ${error instanceof Error ? error.message : error}`);
        }
      },
    },
  };
}

// Allow `node tools/todo-report.mjs` for a quick look without building.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const log = (level) => (msg) => console.log(`[todo-report] ${level}: ${msg}`);
  todoReport().hooks['astro:build:done']({ logger: { info: log('info'), warn: log('warn') } });
}

