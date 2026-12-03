// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import headers from './tools/headers.mjs';
import todoReport from './tools/todo-report.mjs';

/*
 * Home therapy equipment — hometherapyequipment.cz
 *
 * Static output on Cloudflare Pages. The one dynamic thing (the order form)
 * posts straight to Web3Forms, so there is no server runtime and no Worker.
 * See docs/00-brief.md.
 */
export default defineConfig({
  site: 'https://www.hometherapyequipment.cz',

  output: 'static',

  // Clean URLs: /pronajem/bioptron, not /pronajem/bioptron/. build.format
  // 'directory' still emits pronajem/bioptron/index.html, which Cloudflare
  // serves at both; wrangler.jsonc drops the trailing slash to match.
  trailingSlash: 'never',
  build: {
    format: 'directory',
    assets: '_a',
  },

  image: {
    // Every content image goes through astro:assets (WebP, responsive widths).
    // Off: Astro 7 puts these styles in an `astro.images` cascade layer declared after
    // Tailwind's, so its `height:auto` beat `.tile img` and photos were cropped in
    // production builds only. Our own CSS sizes images (global.css base + `.tile`).
    responsiveStyles: false,
    layout: 'constrained',
  },

  // Prefetch would inject a ~2.5 kB runtime into every page. Off on purpose.
  prefetch: false,

  // sitemap: /sitemap-index.xml, referenced from public/robots.txt. The order
  // receipt page is noindex and must not be listed (a page is in one or the
  // other, never both).
  // headers: writes dist/_headers (CSP pinned to the built HTML, cache rules).
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/objednavka/dekujeme') && !page.includes('/dev/'),
    }),
    headers(),
    // Lists open client facts (TODO(klient) markers, null values in src/data/site.ts) after every build. Never fails it.
    todoReport(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
