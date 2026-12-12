// Static SEO validation of the production build (dist/). Usage: npm run build && node scripts/seo-validate.mjs
import fs from 'fs';
import path from 'path';
const dist = path.resolve('dist');
const ORIGIN = 'https://www.astrojunction.in';
const problems = [];
// Exact copy specified for the five "Existing" pages (SEO spreadsheet).
const SPEC = {
  '/': { title: 'Astro Junction – Online Astrology, Kundli &amp; Horoscope', desc: 'Astro Junction offers Vedic astrology online – free kundli matching, daily horoscope, panjika and consultations with experienced astrologers.', h1: 'Astro Junction – Vedic Astrology, Kundli Matching &amp; Horoscopes' },
  '/about-us': { title: 'About Us – Our Astrologers &amp; Vedic Approach | Astro Junction', desc: 'Meet the astrologers behind Astro Junction, our Vedic approach and how we help you with marriage, career and life decisions. Book a consultation.', h1: 'About Astro Junction' },
  '/panjika': { title: 'Today&#39;s Panjika – Tithi, Nakshatra &amp; Shubh Muhurat', desc: 'Today&#39;s panjika with tithi, nakshatra, yoga, karana, sunrise-sunset and auspicious muhurat times. Updated daily – check before any important work.', h1: 'Today&#39;s Panjika' },
  '/faq': { title: 'FAQ – Kundli, Consultations &amp; Payments | Astro Junction', desc: 'Answers to common questions about Astro Junction – how consultations work, kundli accuracy, payments, refunds and privacy.', h1: 'Frequently Asked Questions' },
  '/blogs/navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation': { title: 'Shani Sade Sati: Effects, 3 Phases &amp; Remedies (2026–27)', desc: 'What is Shani Sade Sati? Learn its 3 phases, effects by moon sign, which rashis are under it in 2026–27 and simple Vedic remedies that help.', h1: 'Shani Sade Sati: Effects, Phases &amp; Remedies' },
};

const titles = new Map(); const descs = new Map();
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) problems.push('sitemap has duplicate <loc>');
const rows = [];
for (const loc of locs) {
  if (!loc.startsWith(`${ORIGIN}/`) && loc !== ORIGIN) problems.push(`non-canonical sitemap loc ${loc}`);
  const p = new URL(loc).pathname;
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, p, 'index.html');
  if (!fs.existsSync(file)) { problems.push(`no prerendered file for ${p}`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1];
  const root = (html.match(/<div id="root"[^>]*>([\s\S]*?)<\/div><\/div>/) || html.match(/<div id="root"[^>]*>([\s\S]*)/))[1];
  const h1s = (root.match(/<h1[\s>]/g) || []).length;
  const words = root.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let ldOk = true; for (const m of ld) { try { JSON.parse(m[1]); } catch { ldOk = false; } }
  const expectCanon = p === '/' ? `${ORIGIN}/` : `${ORIGIN}${p}`;
  if (canon.length !== 1 || canon[0] !== expectCanon) problems.push(`${p}: canonical ${JSON.stringify(canon)} != ${expectCanon}`);
  if (h1s !== 1) problems.push(`${p}: ${h1s} <h1> in static body`);
  if (!ldOk) problems.push(`${p}: invalid JSON-LD`);
  if (!/index/.test(robots || '') || /noindex/.test(robots || '')) problems.push(`${p}: robots=${robots}`);
  if (titles.has(title)) problems.push(`${p}: duplicate title with ${titles.get(title)}`); else titles.set(title, p);
  if (descs.has(desc)) problems.push(`${p}: duplicate description with ${descs.get(desc)}`); else descs.set(desc, p);
  if (['/kundli-matching', '/marriage-horoscope', '/free-kundli', '/marriage-compatibility', '/birth-chart'].includes(p) && words < 500) problems.push(`${p}: only ${words} static words`);
  const sp = SPEC[p];
  if (sp) {
    const h1 = (root.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    const norm = (x) => (x || '').replace(/&#39;|&#x27;|’/g, "'").replace(/'/g, '&#39;');
    if (norm(title) !== norm(sp.title)) problems.push(`${p}: title "${title}" != spec`);
    if (norm(desc) !== norm(sp.desc)) problems.push(`${p}: description differs from spec`);
    if (norm(h1) !== norm(sp.h1)) problems.push(`${p}: h1 "${h1}" != spec`);
  }
  if (p === '/faq') {
    const qs = (root.match(/<h2>/g) || []).length;
    const ldq = (html.match(/"@type":"Question"/g) || []).length;
    if (qs !== ldq) problems.push(`/faq: ${qs} visible questions vs ${ldq} in FAQPage JSON-LD`);
  }
  if (title.length > 70) problems.push(`${p}: title ${title.length} chars`);
  if (desc.length > 160) problems.push(`${p}: description ${desc.length} chars`);
  rows.push({ p, titleLen: title.length, descLen: desc.length, h1s, words, ld: ld.length });
}
const robotsTxt = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) problems.push('robots.txt sitemap line wrong');
console.table(rows);
console.log(problems.length ? `PROBLEMS (${problems.length}):\n${problems.join('\n')}` : `OK: ${rows.length} URLs validated, no problems`);
process.exit(problems.length ? 1 : 0);
