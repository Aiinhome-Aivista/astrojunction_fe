/**
 * Route table = single source of truth for indexable URLs, their metadata,
 * and sitemap membership. Used by vite.config.ts (prerender + sitemap),
 * server.ts (runtime meta, sitemap, 404s) and the React SEO layer.
 */
import { canonicalUrl, normalizePath } from './site';
import {
  HOME, FAQ_PAGE, PANJIKA_PAGE, TOOL_PAGES, ZODIAC_PROFILES, zodiacPath, zodiacFromSlug, LEGACY_REDIRECTS,
} from './content';
import { LOCAL_ARTICLES, SADE_SATI_SLUG, SADE_SATI_SEO } from './articles';

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  /** false => <meta name="robots" content="noindex"> and excluded from sitemap */
  indexable: boolean;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
  /** ISO date of the last real content change; omit when unknown (never fake). */
  lastmod?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
}

const BRAND = 'ASTROJUNCTION';

/** Static, build-time known routes. */
const STATIC: RouteMeta[] = [
  {
    path: '/', title: HOME.title, description: HOME.description, h1: HOME.h1,
    indexable: true, changefreq: 'daily', priority: '1.0', lastmod: '2026-12-12',
  },
  {
    path: '/about-us',
    title: 'About Us – Our Astrologers & Vedic Approach | Astro Junction',
    description: 'Learn about Astro Junction’s Vedic approach: how classical Jyotish and Swiss Ephemeris calculations power our Kundli matching, horoscopes and consultations.',
    h1: 'About Astro Junction',
    indexable: true, changefreq: 'monthly', priority: '0.6', lastmod: '2026-12-12',
  },
  {
    path: '/privacy-policy', title: `Privacy Policy • ${BRAND}`,
    description: 'Read our privacy policy outlining how personal and astrological data is collected, protected, and safeguarded.',
    h1: 'Privacy Policy', indexable: true, changefreq: 'monthly', priority: '0.3',
  },
  {
    path: '/terms-and-conditions', title: `Terms & Conditions • ${BRAND}`,
    description: 'Review the terms and conditions governing the use of AstroJunction services, predictions, and consultations.',
    h1: 'Terms & Conditions', indexable: true, changefreq: 'monthly', priority: '0.3',
  },
  {
    path: FAQ_PAGE.path, title: FAQ_PAGE.title, description: FAQ_PAGE.description, h1: FAQ_PAGE.h1,
    indexable: true, changefreq: 'monthly', priority: '0.6', lastmod: '2026-12-12',
  },
  {
    path: '/cookie-policy', title: `Cookie Policy • ${BRAND}`,
    description: 'Information on cookies and local storage usage on AstroJunction.',
    h1: 'Cookie Policy', indexable: true, changefreq: 'monthly', priority: '0.3',
  },
  {
    path: '/blogs', title: 'Vedic Astrology Blog & Guides | Astro Junction',
    description: 'Read in-depth Vedic astrology guides on Kundli matching, Gun Milan, Manglik dosha, Sade Sati, birth charts and marriage compatibility from Astro Junction.',
    h1: 'Vedic Astrology Blog & Guides', indexable: true, changefreq: 'daily', priority: '0.8',
  },
  {
    path: PANJIKA_PAGE.path, title: PANJIKA_PAGE.title, description: PANJIKA_PAGE.description, h1: PANJIKA_PAGE.h1,
    indexable: true, changefreq: 'daily', priority: '0.8',
  },
];

const TOOL_ROUTES: RouteMeta[] = TOOL_PAGES.map((t) => ({
  path: t.path, title: t.title, description: t.description, h1: t.h1,
  indexable: true, changefreq: 'monthly', priority: '0.9', lastmod: t.lastModified,
}));

const HOROSCOPE_ROUTES: RouteMeta[] = ZODIAC_PROFILES.map((z) => ({
  path: zodiacPath(z.id),
  title: `${z.name} Horoscope Today – ${z.sanskrit} Rashifal | Astro Junction`,
  description: `Today’s ${z.name} (${z.sanskrit}) horoscope with career, money, love and health guidance, plus a Vedic profile of the sign ruled by ${z.ruler}.`,
  h1: `${z.name} Horoscope Today`,
  indexable: true, changefreq: 'daily', priority: '0.8',
}));

/** Known blog articles (slugs also come from the backend at run time). */
export const KNOWN_BLOG_SLUGS: { slug: string; title: string; description: string; seoTitle?: string }[] = [
  { slug: 'the-power-of-raj-yogas-how-kendra-and-trikona-conjunctions-unlock-high-status', seoTitle: 'Raj Yoga: How Kendra & Trikona Conjunctions Bring Status', title: 'The Power of Raj Yogas: How Kendra & Trikona Conjunctions Unlock High Status', description: 'In classical Jyotish Shastra, a Raj Yoga is a celestial combination of supreme auspiciousness that bestows high status, wealth, and spiritual growth.' },
  { slug: SADE_SATI_SLUG, title: 'Navigating Saturn Return (Shani Sade Sati): Ancient Vedic Wisdom', seoTitle: SADE_SATI_SEO.title, description: SADE_SATI_SEO.description },
  { slug: 'the-power-of-raj-yogas-unlocking-wealth-and-prosperity-in-vedic-astrology', seoTitle: 'Raj Yogas in Vedic Astrology: Wealth & Prosperity', title: 'The Power of Raj Yogas: Unlocking Wealth and Prosperity in Vedic Astrology', description: 'Understanding Raj Yogas in your birth chart. In classical Vedic Astrology, Raj Yoga brings financial prosperity and leadership.' },
  { slug: 'vedic-numerology-and-life-path-numbers-decoding-soul-contracts-through-sacred-vibration', seoTitle: 'Vedic Numerology & Life Path Numbers Explained', title: 'Vedic Numerology & Life Path Numbers: Decoding Soul Contracts', description: 'The sacred vibration of numbers in Vedic Numerology (Anka Vidya). Numbers reflect planetary rulerships.' },
  { slug: 'vedic-kundli-milan-and-36-guna-ashta-koota-compatibility-guide', seoTitle: 'Kundli Milan & 36 Guna Ashta Koota Guide', title: 'Vedic Kundli Milan & 36 Guna Ashta Koota Compatibility Guide', description: 'Comprehensive guide to Vedic marriage compatibility, 36 Guna Milan, and Ashta Koota analysis for lasting harmony.' },
];

const BLOG_ROUTES: RouteMeta[] = KNOWN_BLOG_SLUGS.map((b) => ({
  path: `/blogs/${b.slug}`, title: b.seoTitle || `${b.title} • ${BRAND}`, description: b.description, h1: b.title,
  indexable: true, changefreq: 'weekly', priority: '0.7', ogType: 'article',
  lastmod: b.slug === SADE_SATI_SLUG ? '2026-12-12' : undefined,
}));

const ARTICLE_ROUTES: RouteMeta[] = LOCAL_ARTICLES.filter((a) => a.published).map((a) => ({
  path: a.path, title: a.title, description: a.description, h1: a.h1,
  indexable: true, changefreq: 'monthly', priority: '0.7', ogType: 'article', lastmod: a.dateModified,
}));

export const STATIC_ROUTES: RouteMeta[] = [...STATIC, ...TOOL_ROUTES, ...HOROSCOPE_ROUTES, ...BLOG_ROUTES, ...ARTICLE_ROUTES];

/** 301 target for retired URLs, or null. */
export function legacyRedirectFor(rawPath: string): string | null {
  return LEGACY_REDIRECTS[normalizePath(rawPath)] || null;
}

/** Today's date (YYYY-MM-DD) in India Standard Time, the reference for "today" pages. */
export function todayIST(now: Date = new Date()): string {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
}

const BY_PATH = new Map(STATIC_ROUTES.map((r) => [r.path, r]));

/* ---------- Panjika by date ---------- */
export const PANJIKA_MIN_DATE = '2024-01-01';
export const PANJIKA_MAX_DATE = '2032-12-31';

export function isValidPanjikaDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return false;
  return s >= PANJIKA_MIN_DATE && s <= PANJIKA_MAX_DATE;
}

export function formatLongDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function panjikaMeta(iso: string): RouteMeta {
  const long = formatLongDate(iso);
  return {
    path: `/panjika/${iso}`,
    title: `Panjika ${long} – Tithi, Rahu Kaal & Muhurat | Astro Junction`,
    description: `Vedic Panjika for ${long}: Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal, Abhijit Muhurat and festivals, calculated for your location.`,
    h1: `Panjika for ${long}`,
    indexable: true, changefreq: 'monthly', priority: '0.5',
  };
}

/**
 * Resolve metadata for any URL path. Returns null when the path is not a
 * known indexable page (caller should treat that as 404 or noindex).
 */
export function resolveRoute(rawPath: string): RouteMeta | null {
  const path = normalizePath(rawPath);
  const direct = BY_PATH.get(path);
  if (direct) return direct;

  const pj = /^\/panjika\/(\d{4}-\d{2}-\d{2})$/.exec(path);
  if (pj) return isValidPanjikaDate(pj[1]) ? panjikaMeta(pj[1]) : null;

  const hs = /^\/horoscope\/([a-z-]+)$/.exec(path);
  if (hs && zodiacFromSlug(hs[1])) return BY_PATH.get(path) || null;

  return null;
}

/** Private / app paths: never indexed. */
export const NOINDEX_PREFIXES = [
  '/admin', '/account', '/s', '/login', '/signup', '/forgot-password', '/reset-password',
  '/daily', '/horoscope', '/matchmaking', '/numerology', '/consultations', '/counsellor', '/roadmap',
];

export function isNoindexPath(rawPath: string): boolean {
  const p = normalizePath(rawPath);
  if (resolveRoute(p)) return false;
  return NOINDEX_PREFIXES.some((x) => p === x || p.startsWith(`${x}/`));
}

/* ---------- Sitemap ---------- */
export interface SitemapEntry { loc: string; lastmod?: string; changefreq?: string; priority?: string }

export function sitemapEntries(): SitemapEntry[] {
  return STATIC_ROUTES.filter((r) => r.indexable).map((r) => ({
    loc: canonicalUrl(r.path), lastmod: r.lastmod, changefreq: r.changefreq, priority: r.priority,
  }));
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buildSitemapXml(entries: SitemapEntry[]): string {
  const seen = new Set<string>();
  const body = entries
    .filter((e) => (seen.has(e.loc) ? false : (seen.add(e.loc), true)))
    .map((e) =>
      `  <url>\n    <loc>${esc(e.loc)}</loc>` +
      (e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : '') +
      (e.changefreq ? `\n    <changefreq>${e.changefreq}</changefreq>` : '') +
      (e.priority ? `\n    <priority>${e.priority}</priority>` : '') +
      `\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function buildRobotsTxt(): string {
  return `# robots.txt is a crawl hint, not a security control. Private areas require authentication.
User-agent: *
Allow: /
Disallow: /admin
Disallow: /account
Disallow: /s/
Disallow: /login
Disallow: /signup
Disallow: /forgot-password
Disallow: /reset-password
Disallow: /api/

Sitemap: ${canonicalUrl('/sitemap.xml')}
`;
}
