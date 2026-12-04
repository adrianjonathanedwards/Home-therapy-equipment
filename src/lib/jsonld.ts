/**
 * Schema.org JSON-LD builders (contracts §4, docs/00-plan.md §4).
 *
 * BaseLayout emits `graph(organization(), website(), ...pageNodes)` on every
 * page; pages pass their own nodes (breadcrumbs, product, FAQ) via `jsonld`.
 * Every node references the organisation by `@id` rather than repeating it.
 *
 * RULES
 *  - No Medical* types and nothing that reads as a health claim: a Product is
 *    described by its name, description, brand and model, never by an effect.
 *  - No nulls: a field whose value is unknown (TODO(klient)) is OMITTED, not
 *    emitted as null or as a placeholder.
 *  - All URLs absolute, on SITE.url.
 *
 * Pure functions, no Astro imports: run under plain Node for tests.
 */
import { COMPANY, PICKUP, SITE } from '../data/site.ts';
import {
  dataOf,
  type Availability,
  type CategoryData,
  type Entry,
  type FaqItem,
  type ProductData,
  type Unit,
  type VariantData,
} from './model.ts';
import { unitLabel } from './price.ts';
import { stripMd } from './typo.ts';
import { absoluteUrl, productUrl } from './urls.ts';

export type JsonLdNode = { '@type': string | string[]; [key: string]: unknown };

export const ORG_ID = absoluteUrl('/#organization');
export const WEBSITE_ID = absoluteUrl('/#website');

/** Removes keys whose value is null, undefined, '' or an empty array. */
function clean<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0),
    ),
  ) as T;
}

/** Hard spaces are for rendering; machine-read values get plain ones. */
function plainSpaces(s: string): string {
  return s.replace(/\s+/g, ' ');
}

/* -------------------------------------------------------------------------- */
/* Organisation + website (sitewide)                                          */
/* -------------------------------------------------------------------------- */

/**
 * Inrespect s.r.o. trading as Home therapy equipment.
 *
 * The pickup point is not known yet (TODO(klient), docs/todo-klient.md #1).
 * While PICKUP.address is null the node is a plain `Organization` whose
 * `address` is the registered office (sídlo, a known fact) and whose
 * `areaServed` is Brno. Once PICKUP.address is set it becomes a
 * `LocalBusiness` (a subtype of both Organization and Place) whose `address`
 * is the PICKUP point, plus `hasMap` when the map link is known: for a local
 * business Google reads `address` as the place customers go, and the
 * registered office is not that place, so the sídlo is then left out of the
 * JSON-LD (it is still printed in the footer).
 *
 * PICKUP.hours is free Czech text ("po–pá 9–17 h"), not schema.org's
 * `openingHours` syntax, so it is not emitted; add `openingHoursSpecification`
 * here if the client's hours are ever stored in structured form.
 */
export function organization(): JsonLdNode {
  const pickup = PICKUP.address;
  const address = pickup
    ? {
        '@type': 'PostalAddress',
        streetAddress: plainSpaces(pickup),
        addressLocality: PICKUP.city,
        addressCountry: 'CZ',
      }
    : {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.sidlo.ulice,
        postalCode: plainSpaces(COMPANY.sidlo.psc),
        addressLocality: COMPANY.sidlo.mesto,
        addressCountry: 'CZ',
      };
  return clean({
    '@type': pickup ? 'LocalBusiness' : 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    legalName: COMPANY.name,
    url: absoluteUrl('/'),
    // The square brand icon (180×180, Assets agent). Google wants ≥112 px.
    logo: absoluteUrl('/apple-touch-icon.png'),
    identifier: { '@type': 'PropertyValue', propertyID: 'IČO', value: COMPANY.ico },
    address,
    hasMap: pickup ? PICKUP.mapUrl : null,
    areaServed: { '@type': 'City', name: PICKUP.city },
    telephone: SITE.telHref,
    email: SITE.email,
  });
}

export function website(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: SITE.name,
    inLanguage: SITE.lang,
    publisher: { '@id': ORG_ID },
  };
}

/* -------------------------------------------------------------------------- */
/* Breadcrumbs                                                                */
/* -------------------------------------------------------------------------- */

/**
 * The same items the visual Breadcrumbs component gets (contracts §5), from
 * the home page to the current page. `url` may be site-relative. Null for an
 * empty list, which `graph()` drops.
 */
export function breadcrumbs(items: readonly { name: string; url: string }[]): JsonLdNode | null {
  if (items.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: plainSpaces(stripMd(item.name)),
      item: absoluteUrl(item.url),
    })),
  };
}

/* -------------------------------------------------------------------------- */
/* Product + offers                                                           */
/* -------------------------------------------------------------------------- */

/**
 * AVAILABILITY. skladem → InStock, vypujceno → OutOfStock (+ availabilityStarts
 * when `availableFrom` is known).
 *
 * DECISION, `na-dotaz` → BackOrder (as contracts §4 says). "Na dotaz" means
 * the device can be ordered now through the form and the date is confirmed
 * afterwards, which is what BackOrder says ("orderable, fulfilled later").
 * Considered and rejected: PreOrder (implies a product not yet released),
 * LimitedAvailability (implies a known small stock), and omitting the
 * property (Google then treats the offer as incomplete).
 */
const AVAILABILITY_URL: Record<Availability, string> = {
  skladem: 'https://schema.org/InStock',
  vypujceno: 'https://schema.org/OutOfStock',
  'na-dotaz': 'https://schema.org/BackOrder',
};

/**
 * UNIT. den → UN/CEFACT `DAY`, mesic → `MON`, each with a referenceQuantity
 * of 1 of that unit.
 *
 * DECISION, `tehotenstvi`: no UN/CEFACT code means "one pregnancy", and
 * inventing a duration (e.g. 22 WEE for weeks 18–40) would state a fact the
 * client never gave. So that price specification has NO `unitCode`; it
 * carries `unitText: "celé těhotenství"` (schema.org: "useful if you cannot
 * provide a standard unit code") and a referenceQuantity of 1 with the same
 * unitText. Validators accept it; Google shows the price without a unit.
 */
const UNIT_CODE: Record<Unit, 'DAY' | 'MON' | null> = {
  den: 'DAY',
  mesic: 'MON',
  tehotenstvi: null,
};

type PricedVariant = VariantData & { price: number };

function offer(d: ProductData, v: PricedVariant, url: string, multiple: boolean): JsonLdNode {
  const unitCode = UNIT_CODE[v.unit];
  const unitText = unitLabel(v.unit);
  return clean({
    '@type': 'Offer',
    '@id': `${url}#nabidka-${v.id}`,
    name: plainSpaces(multiple ? `${d.name} – ${v.name}` : d.name),
    url,
    businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
    price: v.price,
    priceCurrency: 'CZK',
    priceSpecification: clean({
      '@type': 'UnitPriceSpecification',
      price: v.price,
      priceCurrency: 'CZK',
      unitCode,
      unitText,
      referenceQuantity: clean({
        '@type': 'QuantitativeValue',
        value: 1,
        unitCode,
        unitText: unitCode ? null : unitText,
      }),
    }),
    availability: AVAILABILITY_URL[d.availability],
    availabilityStarts:
      d.availability === 'vypujceno' && d.availableFrom
        ? d.availableFrom.toISOString().slice(0, 10)
        : null,
    // Pickup in Brno is the only fulfilment (docs/00-brief.md).
    availableDeliveryMethod: 'http://purl.org/goodrelations/v1#DeliveryModePickUp',
    areaServed: { '@type': 'City', name: PICKUP.city },
    seller: { '@id': ORG_ID },
  });
}

/** The URL of an astro:assets image (ImageMetadata) or a plain string. */
function imageSrc(src: { src: string } | string): string {
  return typeof src === 'string' ? src : src.src;
}

/**
 * `Product` with one `Offer` per variant that has a price (always an array);
 * variants with a null price ("Cena na dotaz") get no Offer, and a product
 * with no priced variant is emitted without `offers`.
 *
 * `product` must be the collection entry: its `id` is the slug.
 *
 * `imageUrls`: site-relative URLs of RESIZED copies (getImage() at ≤ 1200 px).
 * Pass them from the page. Without them the Product points at the original
 * files, which then ship in dist/ at full size (the CQ-36 PNG is 775 kB).
 */
export function productNode(
  product: { id: string; data: ProductData },
  category?: Entry<CategoryData> | null,
  imageUrls?: readonly string[],
): JsonLdNode {
  const d = product.data;
  const url = absoluteUrl(productUrl(product.id));
  const priced = d.variants.filter((v): v is PricedVariant => v.price !== null);

  return clean({
    '@type': 'Product',
    '@id': `${url}#produkt`,
    name: plainSpaces(d.name),
    description: plainSpaces(stripMd(d.metaDescription || d.summary)),
    url,
    image: (imageUrls ?? (d.images ?? []).map((img) => imageSrc(img.src))).map((u) => absoluteUrl(u)),
    brand: d.manufacturer ? { '@type': 'Brand', name: d.manufacturer } : null,
    model: d.model,
    category: category ? dataOf(category).name : null,
    offers: priced.map((v) => offer(d, v, url, d.variants.length > 1)),
  });
}

/* -------------------------------------------------------------------------- */
/* FAQ                                                                        */
/* -------------------------------------------------------------------------- */

/**
 * FAQPage from the same items FaqList renders (the questions must be visible
 * on the page). Answers are markdown-lite; emitted as plain text. Null for an
 * empty list, which `graph()` drops.
 */
export function faqPage(items: readonly FaqItem[]): JsonLdNode | null {
  if (items.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: plainSpaces(stripMd(item.q)),
      acceptedAnswer: { '@type': 'Answer', text: plainSpaces(stripMd(item.a)) },
    })),
  };
}

/* -------------------------------------------------------------------------- */
/* Graph                                                                      */
/* -------------------------------------------------------------------------- */

type NodeInput = JsonLdNode | readonly NodeInput[] | object | null | undefined | false;

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': JsonLdNode[];
}

/**
 * One `{ '@context', '@graph' }` document from any number of nodes. Accepts
 * null/false (dropped), arrays (flattened) and other graph documents (their
 * `@graph` is merged), so pages can pass optional nodes straight in. A node
 * whose `@id` is already in the graph is dropped, so a page that passes
 * organization() again does not duplicate it.
 */
export function graph(...nodes: NodeInput[]): JsonLdGraph {
  const out: JsonLdNode[] = [];
  const ids = new Set<unknown>();
  const add = (n: NodeInput): void => {
    if (!n) return;
    if (Array.isArray(n)) return n.forEach(add);
    const rec = n as Record<string, unknown>;
    if (Array.isArray(rec['@graph'])) return (rec['@graph'] as NodeInput[]).forEach(add);
    const node = { ...rec };
    delete node['@context'];
    if (node['@id'] !== undefined) {
      if (ids.has(node['@id'])) return;
      ids.add(node['@id']);
    }
    out.push(node as JsonLdNode);
  };
  nodes.forEach(add);
  return { '@context': 'https://schema.org', '@graph': out };
}
