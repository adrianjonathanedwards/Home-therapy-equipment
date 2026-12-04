/**
 * Each category's accent: a pastel fill, a darker ink for its line art, and the
 * motif drawn by <CategoryArt />. Keyed by the category slug (the YAML filename).
 * A category that is not listed here falls back to the brand's own led/mor pair,
 * so adding a category never breaks a page; give it a theme here when it lands.
 *
 * Colours are token NAMES (docs/02-design-system.md §1): components turn them
 * into `var(--color-…)`, so no hex value lives outside global.css.
 */
export type ArtMotif = 'vlny' | 'paprsky' | 'pole' | 'kruhy';

export interface CategoryTheme {
  /** Pastel ground. Text on it is inkoust. */
  fill: 'led' | 'slunce' | 'fialka' | 'ruze';
  /** Line art and small accents on `fill`. */
  ink: 'mor' | 'slunce-tmava' | 'fialka-tmava' | 'ruze-tmava';
  motif: ArtMotif;
}

/*
 * The clinical direction uses one colour, so every category shares the neutral
 * panel grey (led) and the cobalt ink (mor). The per-category fills (slunce,
 * fialka, ruze) stay defined in global.css but are not used; to bring category
 * colours back, give a category its own pair here.
 */
const THEMES: Record<string, CategoryTheme> = {
  'frekvencni-terapie': { fill: 'led', ink: 'mor', motif: 'vlny' },
  'svetelna-terapie': { fill: 'led', ink: 'mor', motif: 'paprsky' },
  magnetoterapie: { fill: 'led', ink: 'mor', motif: 'pole' },
  'pro-tehotne': { fill: 'led', ink: 'mor', motif: 'kruhy' },
};

const FALLBACK: CategoryTheme = { fill: 'led', ink: 'mor', motif: 'vlny' };

export function categoryTheme(slug: string | undefined): CategoryTheme {
  return (slug && THEMES[slug]) || FALLBACK;
}

/** Inline style that exposes the theme as `--cat-fill` / `--cat-ink` to scoped CSS. */
export function themeStyle(theme: CategoryTheme): string {
  return `--cat-fill: var(--color-${theme.fill}); --cat-ink: var(--color-${theme.ink});`;
}
