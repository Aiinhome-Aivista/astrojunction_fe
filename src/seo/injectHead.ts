import { CANONICAL_ORIGIN, absoluteAsset, jsonLdScript, DEFAULT_OG_IMAGE } from './site';
import { resolveRoute, type RouteMeta } from './routes';
import { staticBodyFor, jsonLdFor, esc as escHtml } from './staticHtml';

export interface MetaOverride extends Partial<RouteMeta> { jsonLd?: Record<string, any>; bodyHtml?: string }

/**
 * Replace route-specific <head> tags and the initial #root content.
 * The canonical origin is a constant (https://www.astrojunction.in) so a
 * mis-set SHARE_BASE_URL can never leak apex/http/staging hosts into
 * canonicals, og:url, sitemap or robots.txt.
 */
export function injectRouteMeta(baseHtml: string, route: string, override?: MetaOverride): string {
  const base = resolveRoute(route);
  const meta = base || override ? ({ ...(base || {}), ...(override || {}) } as RouteMeta) : null;
  const cleanRoute = route === '/' ? '/' : `/${route.replace(/^\/+|\/+$/g, '')}`;
  const canonicalUrl = `${CANONICAL_ORIGIN}${cleanRoute}`;

  const fallbackTitle = 'ASTROJUNCTION • Vedic Astrology';
  const title = meta?.title || fallbackTitle;
  const description = meta?.description || 'Vedic astrology, Kundli matching and daily horoscope from Astro Junction.';
  const ogImage = absoluteAsset(meta?.ogImage || DEFAULT_OG_IMAGE);
  const indexable = meta ? meta.indexable : false;
  const ogType = meta?.ogType || 'website';

  const cleaned = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\s+name=["'](?:description|robots|twitter:[a-z:]+)["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:[a-z:_]+["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');

  const ld = override?.jsonLd || jsonLdFor(cleanRoute);
  const injected = `  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}">
  <meta name="robots" content="${indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
  ${meta && indexable ? `<link rel="canonical" href="${canonicalUrl}">` : ''}
  <meta property="og:site_name" content="Astro Junction">
  <meta property="og:type" content="${ogType}">
  ${meta && indexable ? `<meta property="og:url" content="${canonicalUrl}">` : ''}
  <meta property="og:title" content="${escHtml(title)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escHtml(title)}">
  <meta name="twitter:description" content="${escHtml(description)}">
  <meta name="twitter:image" content="${ogImage}">${ld ? `\n  <script type="application/ld+json">${jsonLdScript(ld)}</script>` : ''}`;

  const withHead = cleaned.includes('<meta charset="UTF-8" />')
    ? cleaned.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n${injected}`)
    : cleaned.replace(/<head>/i, `<head>\n${injected}`);

  // Initial #root content: one H1 + page copy (visually hidden until React mounts;
  // React renders the same copy for the same URL, so this is not cloaking).
  const body = override?.bodyHtml || (meta ? staticBodyFor(cleanRoute) : '');
  const fallbackH1 = `<h1>${escHtml(meta?.h1 || title)}</h1>`;
  const hidden = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';
  const rootContent = `<div data-seo-static style="${hidden}">${body || fallbackH1}</div>`;

  return withHead.replace(/<div id="root"([^>]*)>[\s\S]*?<\/div>/i, (_m, attrs) => `<div id="root"${attrs}>${rootContent}</div>`);
}

