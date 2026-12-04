/**
 * The four rental steps (contracts §5; VOP 6.3/6.4 for the deposit). One
 * neutral sentence each: no times, payment methods or delivery are promised.
 * HTML strings (hard spaces as &nbsp;). Used by HowItWorks.astro.
 */
export const RENTAL_STEPS: readonly { title: string; text: string }[] = [
  {
    title: 'Vyberte přístroj',
    text: 'Prohlédněte si nabídku a&nbsp;vyberte přístroj, který potřebujete.',
  },
  {
    title: 'Odešlete objednávku',
    text: 'Vyplňte krátký formulář s&nbsp;přístrojem a&nbsp;požadovaným dnem vyzvednutí.',
  },
  {
    title: 'Vyzvedněte v&nbsp;Brně',
    text: 'Přístroj si převezmete osobně v&nbsp;Brně.',
  },
  {
    title: 'Vraťte přístroj',
    text: 'Po kontrole přístroje vám kauci vyúčtujeme – odečteme z&nbsp;ní cenu pronájmu.',
  },
];
