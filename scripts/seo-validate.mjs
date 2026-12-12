// Static SEO validation of the production build (dist/). Usage: npm run build && node scripts/seo-validate.mjs
import fs from 'fs';
import path from 'path';
const dist = path.resolve('dist');
const ORIGIN = 'https://www.astrojunction.in';
const problems = [];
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
  if (title.length > 70) problems.push(`${p}: title ${title.length} chars`);
  if (desc.length > 160) problems.push(`${p}: description ${desc.length} chars`);
  if (!ldOk) problems.push(`${p}: invalid JSON-LD`);
  if (!/index/.test(robots || '') || /noindex/.test(robots || '')) problems.push(`${p}: robots=${robots}`);
  if (titles.has(title)) problems.push(`${p}: duplicate title with ${titles.get(title)}`); else titles.set(title, p);
  if (descs.has(desc)) problems.push(`${p}: duplicate description with ${descs.get(desc)}`); else descs.set(desc, p);
  if (['/kundli-matching', '/marriage-horoscope', '/marriage-astrologer', '/free-kundli', '/blogs/manglik-dosha'].includes(p) && words < 500) problems.push(`${p}: only ${words} static words`);
  rows.push({ p, titleLen: title.length, descLen: desc.length, h1s, words, ld: ld.length });
}
for (const gone of ['/marriage-compatibility', '/birth-chart']) if (locs.some((l) => l.endsWith(gone))) problems.push(`retired URL ${gone} is in the sitemap`);
for (const need of ['/kundli-matching', '/marriage-horoscope', '/marriage-astrologer', '/free-kundli', '/panjika', '/blogs/manglik-dosha']) if (!locs.includes(`${ORIGIN}${need}`)) problems.push(`sitemap is missing ${need}`);
const robotsTxt = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) problems.push('robots.txt sitemap line wrong');
console.table(rows);
console.log(problems.length ? `PROBLEMS (${problems.length}):\n${problems.join('\n')}` : `OK: ${rows.length} URLs validated, no problems`);
process.exit(problems.length ? 1 : 0);
