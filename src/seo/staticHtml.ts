/**
 * Build-time / server-side HTML for the initial response (placed inside
 * <div id="root">). React replaces it on mount (createRoot, no hydration),
 * so crawlers that do not execute JS still receive headings, copy, FAQs and
 * internal links. All values come from src/seo/content.ts.
 */
import {
  ORGANIZATION_ID, breadcrumbLd, canonicalUrl, faqLd, organizationLd, softwareAppLd, webPageLd, websiteLd,
  type Crumb, type FaqItem,
} from './site';
import {
  ABOUT_APPROACH, ABOUT_EN, FAQ_ITEMS_EN, HOME, MARRIAGE_ASTROLOGER_PAGE, PANJIKA_PAGE, PANJIKA_TERMS, TOOL_PAGES, ZODIAC_PROFILES, zodiacFromSlug, zodiacPath,
  type TextSection, type TextTable, type ToolPageContent,
} from './content';
import { formatLongDate, resolveRoute, todayIST, type RouteMeta } from './routes';
import { SADE_SATI_PATH, SADE_SATI_SECTIONS, SADE_SATI_SEO } from './sadeSati';

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function tableHtml(t: TextTable): string {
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

function horoscopeHtml(slug: string, path: string): string {
  const z = zodiacFromSlug(slug)!;
  const others = ZODIAC_PROFILES.filter((x) => x.id !== z.id);
  const today = todayIST();
  const longDate = formatLongDate(today);
  return `${crumbsHtml(horoscopeCrumbs(z.name, path))}<h1>${esc(z.name)} Horoscope Today – ${esc(longDate)}</h1>`
    + `<p>${esc(`${z.name} (${z.sanskrit}) is a ${z.element.toLowerCase()} sign of ${z.modality.toLowerCase()} modality, ruled by ${z.ruler}. ${z.about}`)}</p>`
    + `<section><h2>${esc(z.name)} career, money, love and health</h2>`
    + `<h3>Career</h3><p>${esc(z.career)}</p><h3>Money</h3><p>${esc(z.money)}</p><h3>Love</h3><p>${esc(z.love)}</p><h3>Health</h3><p>${esc(z.health)}</p></section>`
    + `<nav aria-label="Other zodiac signs"><h2>Today’s horoscope for other zodiac signs</h2><ul>${others
      .map((r) => `<li><a href="${zodiacPath(r.id)}">${esc(r.name)} horoscope today</a></li>`).join('')}</ul></nav>`
    + `<nav aria-label="Tools"><ul><li><a href="/kundli-matching">Free Kundli matching</a></li><li><a href="/free-kundli">Free Kundli online</a></li><li><a href="/marriage-horoscope">Marriage horoscope</a></li></ul></nav>`;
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

function aboutHtml(): string {
  const a = ABOUT_EN;
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">About Us</li></ol></nav><h1>${esc(a.title)}</h1>`
    + `<p>${esc(a.p1)}</p><p>Visit the <a href="/">Astro Junction</a> homepage to try our free Kundli matching, birth chart and daily horoscope tools.</p><p>${esc(a.p2)}</p>`
    + `<section><h2>${esc(ABOUT_APPROACH.h2)}</h2>${ABOUT_APPROACH.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}<p><a href="${ABOUT_APPROACH.ctaPath}">${esc(ABOUT_APPROACH.ctaText)}</a></p></section>`
    + `<section><h2>${esc(a.missionTitle)}</h2><p>${esc(a.missionP1)}</p><p>${esc(a.missionP2)}</p><ul>${a.bullets.map((b) => `<li><strong>${esc(b.bold)}</strong>${esc(b.text)}</li>`).join('')}</ul></section>`
    + `<section><h2>${esc(a.visionTitle)}</h2><p>${esc(a.visionText)}</p></section>`;
}

/** H1 for /panjika: "Today's Panjika – <date>" when the date is known (per-request), plain otherwise (build time). */
export function panjikaTodayH1(today?: string): string {
  return today ? `${PANJIKA_PAGE.h1} – ${formatLongDate(today)}` : PANJIKA_PAGE.h1;
}

function shiftIso(iso: string, days: number): string {
  return new Date(new Date(`${iso}T00:00:00Z`).getTime() + days * 86400000).toISOString().slice(0, 10);
}

function panjikaHtml(today?: string): string {
  const ref = today || todayIST();
  const prev = shiftIso(ref, -1);
  const next = shiftIso(ref, 1);
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Panjika</li></ol></nav><h1>${esc(panjikaTodayH1(today))}</h1>`
    + `<p>${esc(PANJIKA_PAGE.intro)}</p>`
    + `<p>Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Shubh Muhurat (Abhijit) and Rahu Kaal are calculated for your selected city by our ephemeris service and shown only when available.</p>`
    + `<nav aria-label="Daily Panjika dates"><h2>Daily Panjika by date</h2><ul>`
    + `<li><a href="/panjika/${prev}">Panjika for ${esc(formatLongDate(prev))}</a></li>`
    + `<li><a href="/panjika/${ref}">Panjika for ${esc(formatLongDate(ref))}</a></li>`
    + `<li><a href="/panjika/${next}">Panjika for ${esc(formatLongDate(next))}</a></li>`
    + `</ul></nav>`
    + `<section><h2>Panjika terms explained</h2><dl>${PANJIKA_TERMS.map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.text)}</dd>`).join('')}</dl></section>`;
}

function marriageAstrologerHtml(): string {
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${esc(MARRIAGE_ASTROLOGER_PAGE.breadcrumbLabel)}</li></ol></nav>`
    + `<h1>${esc(MARRIAGE_ASTROLOGER_PAGE.h1)}</h1>`
    + `<p>${esc(MARRIAGE_ASTROLOGER_PAGE.description)}</p>`
    + `<section><h2>Vedic marriage consultation expertise</h2><p>Astro Junction’s Vedic Jyotish panel reviews Ashtakoota 36 Gun Milan, Manglik and Nadi dosha cancellations, 7th-house strength, Navamsa (D9) compatibility and Vimshottari Dasha timing for marriage delays and partner selection.</p></section>`
    + `<section><h2>Consultation pricing and booking</h2><p>Transparent INR and USD consultation plans are shown directly on this page before checkout. <a href="/consultations">Book a marriage consultation</a> or try <a href="/kundli-matching">free Kundli matching</a> and <a href="/marriage-horoscope">marriage horoscope</a> first.</p></section>`
    + `<section><h2>Verified client reviews</h2><p>Only verified reviews from confirmed consultations are displayed.</p></section>`;
}

function sadeSatiHtml(): string {
  return `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blogs">Blog</a></li><li aria-current="page">${esc(SADE_SATI_SEO.h1)}</li></ol></nav>`
    + `<h1>${esc(SADE_SATI_SEO.h1)}</h1><p>${esc(SADE_SATI_SEO.description)}</p>`
    + SADE_SATI_SECTIONS.map(sectionHtml).join('')
    + `<section><h2>Get personal guidance</h2><p>If Sade Sati coincides with a marriage, career or property decision, <a href="/consultations">book a consultation with an Astro Junction astrologer</a>, check compatibility with <a href="/kundli-matching">free Kundli matching</a>, or find your Moon sign with a <a href="/birth-chart">free birth chart</a>.</p></section>`;
}

/** Body markup for a route, or '' when the route has no static body. `ctx.today` (IST) dates the /panjika H1. */
export function staticBodyFor(path: string, ctx: { today?: string } = {}): string {
  const meta = resolveRoute(path);
  if (!meta) return '';
  if (meta.path === '/') return homeHtml();
  if (meta.path === '/about-us') return aboutHtml();
  if (meta.path === '/panjika') return panjikaHtml(ctx.today);
  if (meta.path === MARRIAGE_ASTROLOGER_PAGE.path) return marriageAstrologerHtml();
  if (meta.path === SADE_SATI_PATH) return sadeSatiHtml();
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
  if (meta.path === '/about-us') return graph([{ ...page, '@type': 'AboutPage', about: { '@id': ORGANIZATION_ID } }, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about-us' }])]);
  if (meta.path === MARRIAGE_ASTROLOGER_PAGE.path) return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: MARRIAGE_ASTROLOGER_PAGE.breadcrumbLabel, path: MARRIAGE_ASTROLOGER_PAGE.path }])]);
  if (meta.path === '/panjika') return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }])]);
  if (meta.path === SADE_SATI_PATH) return graph([page, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: SADE_SATI_SEO.h1, path: SADE_SATI_PATH }])]);
  return graph([page]);
}

export { canonicalUrl };
