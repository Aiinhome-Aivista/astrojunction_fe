/**
 * Build-time / server-side HTML for the initial response (placed inside
 * <div id="root">). React replaces it on mount (createRoot, no hydration),
 * so crawlers that do not execute JS still receive headings, copy, FAQs and
 * internal links. All values come from src/seo/content.ts.
 */
import {
  breadcrumbLd, canonicalUrl, faqLd, organizationLd, softwareAppLd, webPageLd, websiteLd,
  type Crumb, type FaqItem,
} from './site';
import {
  FAQ_ITEMS_EN, HOME, PANJIKA_TERMS, TOOL_PAGES, ZODIAC_PROFILES, zodiacFromSlug, zodiacPath,
  type TextSection, type ToolPageContent,
} from './content';
import { resolveRoute, type RouteMeta } from './routes';

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sectionHtml(s: TextSection): string {
  let out = `<section><h2>${esc(s.h2)}</h2>`;
  (s.paragraphs || []).forEach((p) => { out += `<p>${esc(p)}</p>`; });
  if (s.items) out += `<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  (s.subsections || []).forEach((sub) => {
    out += `<h3>${esc(sub.h3)}</h3>` + sub.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
  });
  return `${out}</section>`;
}

function faqHtml(items: FaqItem[]): string {
  return `<section><h2>Frequently asked questions</h2>${items
    .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>`;
}

function crumbsHtml(crumbs: Crumb[]): string {
  return `<nav aria-label="Breadcrumb"><ol>${crumbs
    .map((c, i) => (i === crumbs.length - 1
      ? `<li aria-current="page">${esc(c.name)}</li>`
      : `<li><a href="${esc(c.path)}">${esc(c.name)}</a></li>`)).join('')}</ol></nav>`;
}

export function toolCrumbs(t: ToolPageContent): Crumb[] {
  return [{ name: 'Home', path: '/' }, { name: t.breadcrumbLabel, path: t.path }];
}

export function horoscopeCrumbs(name: string, path: string): Crumb[] {
  return [{ name: 'Home', path: '/' }, { name: 'Daily Horoscope', path: '/horoscope/aries-today' }, { name: `${name} Horoscope Today`, path }];
}

function toolHtml(t: ToolPageContent): string {
  return `${crumbsHtml(toolCrumbs(t))}<h1>${esc(t.h1)}</h1>`
    + t.intro.map((p) => `<p>${esc(p)}</p>`).join('')
    + `<section><h2>How this tool works</h2><ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>`
    + t.sections.map(sectionHtml).join('')
    + faqHtml(t.faqs)
    + `<section><h2>${esc(t.ctaHeading)}</h2><p>${esc(t.ctaText)}</p><p><a href="/consultations">Consult an astrologer</a></p></section>`
    + `<nav aria-label="Related pages"><h2>Related pages</h2><ul>${t.related
      .map((r) => `<li><a href="${esc(r.path)}">${esc(r.label)}</a> – ${esc(r.blurb)}</li>`).join('')}</ul></nav>`;
}

function homeHtml(): string {
  return `<h1>${esc(HOME.h1)}</h1><p>${esc(HOME.intro)}</p>`
    + HOME.features.map((f) => `<section><h2>${esc(f.h2)}</h2><p>${esc(f.text)}</p><p><a href="${esc(f.path)}">${esc(f.label)}</a></p></section>`).join('')
    + `<nav aria-label="Explore"><ul>`
    + ZODIAC_PROFILES.map((z) => `<li><a href="${zodiacPath(z.id)}">${esc(z.name)} horoscope today</a></li>`).join('')
    + `<li><a href="/panjika">Panjika</a></li><li><a href="/blogs">Blog</a></li><li><a href="/about-us">About Astro Junction</a></li><li><a href="/faq">FAQ</a></li></ul></nav>`;
}

function horoscopeHtml(slug: string, path: string): string {
  const z = zodiacFromSlug(slug)!;
  const rel = ZODIAC_PROFILES.filter((x) => x.element === z.element && x.id !== z.id);
  return `${crumbsHtml(horoscopeCrumbs(z.name, path))}<h1>${esc(z.name)} Horoscope Today</h1>`
    + `<p>${esc(`${z.name} (${z.sanskrit}) is a ${z.element.toLowerCase()} sign of ${z.modality.toLowerCase()} modality, ruled by ${z.ruler}. ${z.about}`)}</p>`
    + `<section><h2>${esc(z.name)} career, money, love and health</h2>`
    + `<h3>Career</h3><p>${esc(z.career)}</p><h3>Money</h3><p>${esc(z.money)}</p><h3>Love</h3><p>${esc(z.love)}</p><h3>Health</h3><p>${esc(z.health)}</p></section>`
    + `<nav aria-label="Related signs"><h2>Related zodiac signs</h2><ul>${rel
      .map((r) => `<li><a href="${zodiacPath(r.id)}">${esc(r.name)} horoscope today</a></li>`).join('')}</ul></nav>`
    + `<nav aria-label="Tools"><ul><li><a href="/kundli-matching">Free Kundli matching</a></li><li><a href="/birth-chart">Free birth chart</a></li></ul></nav>`;
}

function faqPageHtml(): string {
  return `<h1>Frequently Asked Questions</h1>` + FAQ_ITEMS_EN.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('');
}

function panjikaDateHtml(meta: RouteMeta): string {
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/panjika">Panjika</a></li><li aria-current="page">${esc(meta.path.split('/').pop() || '')}</li></ol></nav>`
    + `<h1>${esc(meta.h1)}</h1>`
    + `<p>Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal and Abhijit Muhurat for this date are loaded for your selected location.</p>`
    + `<section><h2>Panjika terms explained</h2><dl>${PANJIKA_TERMS.map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.text)}</dd>`).join('')}</dl></section>`;
}

/** Body markup for a route, or '' when the route has no static body. */
export function staticBodyFor(path: string): string {
  const meta = resolveRoute(path);
  if (!meta) return '';
  if (meta.path === '/') return homeHtml();
  const tool = TOOL_PAGES.find((t) => t.path === meta.path);
  if (tool) return toolHtml(tool);
  if (meta.path === '/faq') return faqPageHtml();
  const hs = /^\/horoscope\/([a-z-]+)$/.exec(meta.path);
  if (hs) return horoscopeHtml(hs[1], meta.path);
  if (/^\/panjika\/\d{4}-\d{2}-\d{2}$/.test(meta.path)) return panjikaDateHtml(meta);
  return '';
}

function graph(items: any[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': items.map((i) => { const { '@context': _c, ...rest } = i; return rest; }),
  };
}

/** JSON-LD graph for a route (or undefined). Mirrors what is visible on the page. */
export function jsonLdFor(path: string): Record<string, any> | undefined {
  const meta = resolveRoute(path);
  if (!meta) return undefined;
  const page = webPageLd({ path: meta.path, name: meta.title, description: meta.description, dateModified: meta.lastmod });
  if (meta.path === '/') return graph([organizationLd(), websiteLd(), page]);
  const tool = TOOL_PAGES.find((t) => t.path === meta.path);
  if (tool) {
    return graph([page, breadcrumbLd(toolCrumbs(tool)),
      softwareAppLd({ path: tool.path, name: tool.appName, description: tool.description }), faqLd(tool.faqs)]);
  }
  if (meta.path === '/faq') return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]), faqLd(FAQ_ITEMS_EN)]);
  const hs = /^\/horoscope\/([a-z-]+)$/.exec(meta.path);
  if (hs) {
    const z = zodiacFromSlug(hs[1])!;
    return graph([page, breadcrumbLd(horoscopeCrumbs(z.name, meta.path))]);
  }
  if (/^\/panjika\/\d{4}-\d{2}-\d{2}$/.test(meta.path)) {
    return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }, { name: meta.h1, path: meta.path }])]);
  }
  if (meta.path === '/about-us') return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about-us' }])]);
  return graph([page]);
}

export { canonicalUrl };
