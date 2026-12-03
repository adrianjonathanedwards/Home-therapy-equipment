/**
 * Markdown-lite for FAQ answers: paragraphs (blank-line separated) and
 * `[text](url)` links, nothing else. Everything is HTML-escaped first, so
 * content can never inject markup. Only safe URL schemes become links; any
 * other target renders as its text. Result is passed through nbsp().
 */
import { nbsp } from '../../lib/typo.ts';

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Site-relative, anchor, https, mailto, tel. */
const SAFE_URL = /^(\/(?!\/)|#|https:\/\/|mailto:|tel:)/i;

function inline(escaped: string): string {
  return escaped.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, url: string) => {
    // `url` is already escaped; unescape only to test the scheme.
    const raw = url.replace(/&amp;/g, '&');
    if (!SAFE_URL.test(raw)) return text;
    const external = /^https:\/\//i.test(raw);
    return `<a href="${url}"${external ? ' rel="noopener"' : ''}>${text}</a>`;
  });
}

/** → array of `<p>…</p>` strings (trusted HTML, ready for `set:html`). */
export function renderMarkdownLite(source: string): string[] {
  return source
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim().replace(/\s*\n\s*/g, ' '))
    .filter(Boolean)
    .map((p) => `<p>${nbsp(inline(escapeHtml(p)))}</p>`);
}
