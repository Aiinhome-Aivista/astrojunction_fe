/**
 * Build-time / server-side HTML for the initial response (placed inside
 * <div id="root">). React replaces it on mount (createRoot, no hydration),
 * so crawlers that do not execute JS still receive headings, copy, FAQs and
 * internal links. All values come from src/seo/content.ts.
 */
import {
  articleLd, breadcrumbLd, canonicalUrl, faqLd, organizationLd, softwareAppLd, webPageLd, websiteLd,
  type Crumb, type FaqItem,
} from './site';
import {
  FAQ_ITEMS_EN, HOME, PANJIKA_TERMS, TOOL_PAGES, ZODIAC_PROFILES, zodiacFromSlug, zodiacPath,
  otherZodiac, traditionalLucky,
  type TextSection, type ToolPageContent,
} from './content';
import { LOCAL_ARTICLES, SADE_SATI_NOTE, SADE_SATI_PATH, SADE_SATI_SECTIONS, SADE_SATI_SEO, type LocalArticle } from './articles';
import { formatLongDate, resolveRoute, type RouteMeta } from './routes';

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function tableHtml(t: { caption: string; headers: string[]; rows: string[][] }): string {
  return `<table><caption>${esc(t.caption)}</caption><thead><tr>${t.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
}

function sectionHtml(s: TextSection): string {
  let out = `<section><h2>${esc(s.h2)}</h2>`;
  (s.paragraphs || []).forEach((p) => { out += `<p>${esc(p)}</p>`; });
  if (s.table) out += tableHtml(s.table);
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

function horoscopeHtml(slug: string, path: string, today?: string): string {
  const z = zodiacFromSlug(slug)!;
  const lucky = traditionalLucky(z);
  const h1 = today ? `${z.name} Horoscope Today – ${formatLongDate(today)}` : `${z.name} Horoscope Today`;
  return `${crumbsHtml(horoscopeCrumbs(z.name, path))}<h1>${esc(h1)}</h1>`
    + `<p>${esc(`${z.name} (${z.sanskrit}) is a ${z.element.toLowerCase()} sign of ${z.modality.toLowerCase()} modality, ruled by ${z.ruler}. ${z.about}`)}</p>`
    + `<section><h2>${esc(z.name)} career, money, love and health</h2>`
    + `<h3>Career</h3><p>${esc(z.career)}</p><h3>Money</h3><p>${esc(z.money)}</p><h3>Love</h3><p>${esc(z.love)}</p><h3>Health</h3><p>${esc(z.health)}</p></section>`
    + `<section><h2>Lucky number and colour for ${esc(z.name)}</h2><p>Traditional number: ${lucky.number}. Traditional colour: ${esc(lucky.colour)}. These are the classical associations of ${esc(z.ruler)}, the ruler of ${esc(z.name)}.</p></section>`
    + `<nav aria-label="Other zodiac signs"><h2>Other zodiac signs</h2><ul>${otherZodiac(z.id)
      .map((r) => `<li><a href="${zodiacPath(r.id)}">${esc(r.name)} horoscope today</a></li>`).join('')}</ul></nav>`
    + `<nav aria-label="Tools"><ul><li><a href="/free-kundli">Free Kundli</a></li><li><a href="/kundli-matching">Free Kundli matching</a></li><li><a href="/marriage-horoscope">Marriage horoscope</a></li><li><a href="/panjika">Today’s Panjika</a></li></ul></nav>`;
}

function faqPageHtml(): string {
  return `<h1>Frequently Asked Questions</h1>` + FAQ_ITEMS_EN.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('');
}

function addDays(iso: string, n: number): string {
  return new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
}

/** Dates linked from the main Panjika page: a week back to a week ahead. */
export function panjikaNearbyDates(today: string): string[] {
  return Array.from({ length: 15 }, (_, i) => addDays(today, i - 7));
}

function panjikaMainHtml(today?: string): string {
  const h1 = today ? `Today’s Panjika – ${formatLongDate(today)}` : 'Today’s Panjika';
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Panjika</li></ol></nav><h1>${esc(h1)}</h1>`
    + `<p>Today’s Panjika lists the Tithi, Nakshatra, Yoga, Karana, sunrise, sunset and the auspicious (Shubh) Muhurat for your selected city. The values are calculated by our ephemeris service and shown only when available.</p>`
    + (today ? `<nav aria-label="Panjika by date"><h2>Panjika for nearby dates</h2><ul>${panjikaNearbyDates(today)
      .map((d) => `<li><a href="/panjika/${d}">${esc(formatLongDate(d))}</a></li>`).join('')}</ul></nav>` : '')
    + `<section><h2>Panjika terms explained</h2><dl>${PANJIKA_TERMS.map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.text)}</dd>`).join('')}</dl></section>`;
}

function panjikaDateHtml(meta: RouteMeta): string {
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/panjika">Panjika</a></li><li aria-current="page">${esc(meta.path.split('/').pop() || '')}</li></ol></nav>`
    + `<h1>${esc(meta.h1)}</h1>`
    + `<p>Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal and Abhijit Muhurat for this date are loaded for your selected location.</p>`
    + `<section><h2>Panjika terms explained</h2><dl>${PANJIKA_TERMS.map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.text)}</dd>`).join('')}</dl></section>`;
}

export function articleCrumbs(a: LocalArticle): Crumb[] {
  return [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: a.h1, path: a.path }];
}

function articleHtml(a: LocalArticle): string {
  return `${crumbsHtml(articleCrumbs(a))}<h1>${esc(a.h1)}</h1>`
    + `<p>By ${esc(a.author)} · Published <time datetime="${a.datePublished}">${esc(formatLongDate(a.datePublished))}</time> · Updated <time datetime="${a.dateModified}">${esc(formatLongDate(a.dateModified))}</time></p>`
    + a.intro.map((p) => `<p>${esc(p)}</p>`).join('')
    + a.sections.map(sectionHtml).join('')
    + faqHtml(a.faqs)
    + `<nav aria-label="Related pages"><h2>Related pages</h2><ul>${a.related
      .map((r) => `<li><a href="${esc(r.path)}">${esc(r.label)}</a> – ${esc(r.blurb)}</li>`).join('')}</ul></nav>`;
}

function sadeSatiHtml(): string {
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blogs">Blog</a></li><li aria-current="page">${esc(SADE_SATI_SEO.title)}</li></ol></nav>`
    + `<h1>${esc(SADE_SATI_SEO.title)}</h1><p>${esc(SADE_SATI_SEO.description)}</p>`
    + SADE_SATI_SECTIONS.map(sectionHtml).join('')
    + `<p>${esc(SADE_SATI_NOTE)}</p>`
    + `<nav aria-label="Related pages"><ul><li><a href="/marriage-astrologer">Talk to a marriage astrologer</a></li><li><a href="/kundli-matching">Free Kundli matching</a></li><li><a href="/free-kundli">Find your Moon sign with a free Kundli</a></li></ul></nav>`;
}

/** Body markup for a route, or '' when the route has no static body. `ctx.today` (IST, YYYY-MM-DD) puts the date into "today" H1s. */
export function staticBodyFor(path: string, ctx: { today?: string } = {}): string {
  const meta = resolveRoute(path);
  if (!meta) return '';
  if (meta.path === '/') return homeHtml();
  const tool = TOOL_PAGES.find((t) => t.path === meta.path);
  if (tool) return toolHtml(tool);
  if (meta.path === '/faq') return faqPageHtml();
  if (meta.path === '/panjika') return panjikaMainHtml(ctx.today);
  const art = LOCAL_ARTICLES.find((a) => a.path === meta.path);
  if (art) return articleHtml(art);
  if (meta.path === SADE_SATI_PATH) return sadeSatiHtml();
  const hs = /^\/horoscope\/([a-z-]+)$/.exec(meta.path);
  if (hs) return horoscopeHtml(hs[1], meta.path, ctx.today);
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
      ...(tool.kind === 'astrologer' ? [] : [softwareAppLd({ path: tool.path, name: tool.appName, description: tool.description })]),
      faqLd(tool.faqs)]);
  }
  if (meta.path === '/faq') return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]), faqLd(FAQ_ITEMS_EN)]);
  const art = LOCAL_ARTICLES.find((a) => a.path === meta.path);
  if (art) {
    return graph([page, breadcrumbLd(articleCrumbs(art)),
      articleLd({ path: art.path, headline: art.h1, description: art.description, datePublished: art.datePublished, dateModified: art.dateModified, authorName: art.author }),
      faqLd(art.faqs)]);
  }
  if (meta.path === SADE_SATI_PATH) {
    return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: SADE_SATI_SEO.title, path: SADE_SATI_PATH }])]);
  }
  if (meta.path === '/panjika') return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }])]);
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
