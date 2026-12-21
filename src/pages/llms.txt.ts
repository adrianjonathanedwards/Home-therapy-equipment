/**
 * /llms.txt: plain-text catalogue in the llmstxt.org format, generated from
 * the content collections. No markdown and no U+00A0 inside the text.
 */
import type { APIRoute } from 'astro';
import { COMPANY, SITE } from '@/data/site';
import { absoluteUrl, categoryUrl, getCategories, getProducts, productUrl } from '@/lib/content';
import { fromPrice } from '@/lib/price';
import { stripMd } from '@/lib/typo';

const plain = (s: string | null | undefined): string =>
  stripMd(s ?? '')
    .replace(/[  ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const GET: APIRoute = async () => {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  const summary = plain(
    `Půjčovna domácích terapeutických přístrojů provozovaná společností ${COMPANY.name} (IČO ${COMPANY.ico}, sídlo ${COMPANY.sidlo.text}). Přístroje se půjčují s osobním vyzvednutím v Brně nebo s doručením; objednávka se odesílá přes formulář na webu. Nabídka zahrnuje frekvenční a světelnou terapii, magnetoterapii a přístroj pro těhotné. Web popisuje přístroje a to, k čemu je určuje výrobce; přístroje nenahrazují lékařskou péči.`,
  );

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${summary}`,
    '',
    '## Přístroje',
    '',
    ...products.map(
      (p) =>
        `- [${plain(p.data.name)}](${absoluteUrl(productUrl(p))}): ${plain(fromPrice(p))} – ${plain(p.data.summary)}`,
    ),
    '',
    '## Kategorie',
    '',
    ...categories.map(
      (c) => `- [${plain(c.data.name)}](${absoluteUrl(categoryUrl(c))}): ${plain(c.data.metaDescription)}`,
    ),
    '',
    '## Jak pronájem funguje',
    '',
    `- [Jak to funguje](${absoluteUrl('/jak-to-funguje')}): postup od objednávky přes vyzvednutí nebo doručení po vrácení a vyúčtování kauce`,
    `- [Časté dotazy](${absoluteUrl('/caste-dotazy')}): odpovědi k pronájmu, kauci, vyzvednutí a přístrojům`,
    `- [Obchodní podmínky](${absoluteUrl('/obchodni-podminky')}): úplné znění podmínek zapůjčení`,
    `- [Kontakt](${absoluteUrl('/kontakt')}): provozovatel a místo vyzvednutí`,
    `- [Objednávka](${absoluteUrl('/objednavka')}): formulář pro objednání pronájmu`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
