/**
 * Site-wide SEO constants and JSON-LD builders.
 * Pure TypeScript (no React / DOM) so it can be imported by vite.config.ts,
 * server.ts and the UI alike.
 */

export const CANONICAL_ORIGIN = 'https://www.astrojunction.in';
export const CANONICAL_HOST = 'www.astrojunction.in';
/** Hostnames that must 301 to CANONICAL_ORIGIN. */
export const REDIRECT_HOSTS = ['astrojunction.in'];
export const SITE_NAME = 'Astro Junction';
export const DEFAULT_OG_IMAGE = '/golden_zodiac_wheel.jpg';
export const LOGO_PATH = '/jyotishveda_logo_standard.png';

/** Normalise a path: leading slash, no trailing slash (except root), no query/hash. */
export function normalizePath(path: string): string {
  const clean = (path || '/').split('?')[0].split('#')[0];
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : '/';
}

/** Absolute canonical URL for an internal path. Homepage = origin + '/'. */
export function canonicalUrl(path: string): string {
  return `${CANONICAL_ORIGIN}${normalizePath(path)}`;
}

export function absoluteAsset(path: string): string {
  return path.startsWith('http') ? path : `${CANONICAL_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

export interface Crumb { name: string; path: string }
export interface FaqItem { q: string; a: string }

export const ORGANIZATION_ID = `${CANONICAL_ORIGIN}/#organization`;
export const WEBSITE_ID = `${CANONICAL_ORIGIN}/#website`;

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: 'AstroJunction',
    url: `${CANONICAL_ORIGIN}/`,
    logo: absoluteAsset(LOGO_PATH),
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'AstroJunction',
    url: `${CANONICAL_ORIGIN}/`,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function webPageLd(opts: { path: string; name: string; description: string; type?: string; dateModified?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type || 'WebPage',
    '@id': `${canonicalUrl(opts.path)}#webpage`,
    url: canonicalUrl(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
  };
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: canonicalUrl(c.path),
    })),
  };
}

/** FAQPage markup. Must be generated from the exact items rendered on the page. */
export function faqLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function softwareAppLd(opts: { path: string; name: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: opts.name,
    url: canonicalUrl(opts.path),
    description: opts.description,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any (web browser)',
    inLanguage: 'en',
    isAccessibleForFree: true,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function articleLd(opts: {
  path: string; headline: string; description: string; image?: string;
  datePublished: string; dateModified: string; authorName: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: canonicalUrl(opts.path),
    headline: opts.headline,
    description: opts.description,
    ...(opts.image ? { image: absoluteAsset(opts.image) } : {}),
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    author: { '@type': 'Person', name: opts.authorName },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** Serialise JSON-LD safely for embedding inside <script type="application/ld+json">. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
