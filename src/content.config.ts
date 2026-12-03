/**
 * Content collections (contracts §3). Astro content layer: `glob()` for the
 * one-file-per-entry collections, `file()` for the global FAQ.
 *
 *   src/content/products/{slug}.md       filename = slug = URL /pronajem/{slug}
 *   src/content/categories/{slug}.yaml   filename = slug = URL /{slug}
 *   src/content/faq.yaml                 array of { id, topic, q, a }
 *
 * STRICTNESS. Every object is `strictObject`: an unknown or misspelt key
 * ("varaints", "prize") fails the build with the file and key named, instead
 * of silently vanishing. Enums (unit, availability, FAQ topic, Lucide icon
 * name) are checked too. What may legitimately be unknown until the client
 * answers (docs/todo-klient.md) is `nullable` and defaults to null, so a
 * missing client fact never breaks the build: write `null` and a YAML
 * comment `TODO(klient)` + colon + what is missing next to it (the marker
 * tools/todo-report.mjs lists after every build).
 *
 * Note for content authors: frontmatter must not contain a `slug` key. Astro
 * would use it as the entry id instead of the filename; the schema rejects it.
 */
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { defineCollection, reference } from 'astro:content';
import { file, glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { AVAILABILITY, FAQ_TOPICS, UNITS } from './lib/model.ts';

/* -------------------------------------------------------------------------- */
/* Shared field types                                                         */
/* -------------------------------------------------------------------------- */

/** Non-empty, trimmed text. */
const text = z.string().trim().min(1);

/** Text the client may not have given us yet: null until then. */
const maybeText = text.nullable().default(null);

/** URL-safe slug: lower-case ASCII, digits, single hyphens. */
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lower-case letters, digits and hyphens only.');

/** A question + answer. `a` is markdown-lite (paragraphs, links). */
const faqItem = z.strictObject({ q: text, a: text });

/**
 * Meta description. contracts §3 asks for 140–160 characters; the hard limits
 * here are looser (110–170) so a near miss in copy does not stop a build, while
 * an empty, stub or pasted-paragraph description still does.
 */
const metaDescription = text.min(110).max(170);

/**
 * Lucide icon names, read from the installed lucide-static package, so a typo
 * in a category's `icon` fails the build. If the package's icon folder cannot
 * be found the check degrades to "kebab-case name" rather than failing.
 */
let lucideNames: Set<string> | null | undefined;
function lucideIcons(): Set<string> | null {
  if (lucideNames !== undefined) return lucideNames;
  const dir = path.resolve(process.cwd(), 'node_modules/lucide-static/icons');
  lucideNames = existsSync(dir)
    ? new Set(
        readdirSync(dir)
          .filter((f) => f.endsWith('.svg'))
          .map((f) => f.slice(0, -4)),
      )
    : null;
  return lucideNames;
}
const lucideName = slug.refine((name) => lucideIcons()?.has(name) ?? true, {
  message: 'Not a Lucide icon name (see https://lucide.dev/icons).',
});

/* -------------------------------------------------------------------------- */
/* categories                                                                 */
/* -------------------------------------------------------------------------- */

const categories = defineCollection({
  loader: glob({ pattern: '*.{yaml,yml}', base: './src/content/categories' }),
  schema: z.strictObject({
    /** Display name, e.g. "Světelná terapie". */
    name: text,
    /** "Pronájem přístrojů pro světelnou terapii". */
    h1: text,
    /** Optional override; default from categoryTitle() in src/lib/seo.ts. */
    metaTitle: maybeText,
    metaDescription,
    /** Markdown, 150–300 words. */
    intro: text,
    /** LucideName for IconLucide.astro. */
    icon: lucideName,
    order: z.number().int(),
    faq: z.array(faqItem).default([]),
  }),
});

/* -------------------------------------------------------------------------- */
/* products                                                                   */
/* -------------------------------------------------------------------------- */

const variant = z.strictObject({
  /** Stable id, used in the order form preselect (`variantId`) and JSON-LD. */
  id: slug,
  /** "Univerzální", "s PC". */
  name: text,
  /**
   * Kč, integer, final (not a VAT payer). REQUIRED, but may be null
   * ("Cena na dotaz"): write `price: null` with the TODO(klient) comment.
   */
  price: z.number().int().nonnegative().nullable(),
  unit: z.enum(UNITS),
  /** e.g. "včetně PC s aplikací". */
  note: maybeText,
});

/** Spec values may be written as YAML numbers ("230"); stored as text. */
const specValue = z.union([text, z.number()]).transform((v) => String(v));

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z
      .strictObject({
        /** Short display name, e.g. "Biolampa Bioptron". */
        name: text,
        /**
         * Optional; defaults to "Pronájem {name}". Set it whenever that is not
         * grammatical Czech ("Pronájem biolampy Bioptron"): the page title is
         * built from it too (src/lib/seo.ts).
         */
        h1: maybeText,
        /** Exact model; null = TODO(klient). */
        model: maybeText,
        /** null when unknown. */
        manufacturer: maybeText,
        category: reference('categories'),
        order: z.number().int(),
        /** One sentence for cards + hero. */
        summary: text.max(160),
        /** Optional override; default from productTitle() in src/lib/seo.ts. */
        metaTitle: maybeText,
        metaDescription,
        /**
         * First = primary. Paths relative to the .md file. MAY BE EMPTY: the
         * page then shows a placeholder tile (docs/todo-klient.md #19).
         */
        images: z.array(z.strictObject({ src: image(), alt: text })).default([]),
        /** ≥ 1; the first priced one drives "od …" (src/lib/price.ts). */
        variants: z.array(variant).min(1),
        /** Kč integer; null = "Výši kauce sdělíme při potvrzení objednávky". */
        deposit: z.number().int().nonnegative().nullable().default(null),
        /** e.g. "7 dní"; null = not shown. */
        minPeriod: maybeText,
        availability: z.enum(AVAILABILITY),
        /** ISO date (YAML `2026-12-20`) when `vypujceno`. */
        availableFrom: z.coerce.date().nullable().default(null),
        inBox: z.array(text).default([]),
        /** The manufacturer's stated purpose, neutral, 1–3 sentences. */
        intendedUse: text,
        specs: z.array(z.strictObject({ label: text, value: specValue })).default([]),
        /** `file` = "/docs/….pdf" in public/, or an https:// URL. */
        manuals: z
          .array(
            z.strictObject({
              title: text,
              file: z
                .string()
                .regex(
                  /^(\/docs\/\S+\.pdf|https:\/\/\S+)$/,
                  'Use "/docs/name.pdf" (a file in public/docs/) or an https:// URL.',
                ),
            }),
          )
          .default([]),
        /** The manufacturer's warnings / contraindications. */
        safety: z.array(text).default([]),
        faq: z.array(faqItem).default([]),
        /** Product slugs (filenames). Unknown or draft slugs are skipped. */
        related: z.array(slug).default([]),
        draft: z.boolean().default(false),
        /** NEVER rendered: notes for the client (rewritten claims, open facts). */
        reviewNotes: maybeText,
      })
      .superRefine((d, ctx) => {
        const seen = new Set<string>();
        d.variants.forEach((v, i) => {
          if (seen.has(v.id)) {
            ctx.addIssue({
              code: 'custom',
              path: ['variants', i, 'id'],
              message: `Duplicate variant id "${v.id}".`,
            });
          }
          seen.add(v.id);
        });
      })
      // After this, `h1` is always a string.
      .transform((d) => ({ ...d, h1: d.h1 ?? `Pronájem ${d.name}` })),
});

/* -------------------------------------------------------------------------- */
/* faq (global)                                                               */
/* -------------------------------------------------------------------------- */

/**
 * `file()`, but quiet while the file does not exist yet: faq.yaml is written
 * by the Copy agent in Wave 2, and until then the collection is simply empty
 * (getGlobalFaq() returns []), not a logged error on every build.
 */
function optionalFile(fileName: string): Loader {
  const inner = file(fileName);
  return {
    name: 'optional-file-loader',
    load: async (context) => {
      if (!existsSync(new URL(fileName, context.config.root))) {
        context.logger.info(`${fileName} does not exist yet; the collection is empty.`);
        context.store.clear();
        return;
      }
      return inner.load(context);
    },
  };
}

const faq = defineCollection({
  loader: optionalFile('src/content/faq.yaml'),
  schema: z.strictObject({
    id: slug,
    topic: z.enum(FAQ_TOPICS),
    q: text,
    a: text,
  }),
});

export const collections = { categories, products, faq };
