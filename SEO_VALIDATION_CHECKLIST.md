# SEO Validation Checklist

Mark each item after running it against the **deployed** site. "Auto" = already run locally in this session (see `SEO_IMPLEMENTATION_REPORT.md`); everything else needs production access.

## A. Redirects & canonical (AJ-01)

```bash
for u in http://astrojunction.in/ https://astrojunction.in/ http://www.astrojunction.in/ \
         "http://astrojunction.in/blogs/x?utm=1" https://www.astrojunction.in/about-us/ ; do
  curl -sI -o /dev/null -w "%{http_code} %{num_redirects} %{redirect_url}  <- $u\n" "$u"
done
curl -sIL -o /dev/null -w "final=%{url_effective} hops=%{num_redirects}\n" http://astrojunction.in/about-us
```
- [ ] Each non-canonical variant → exactly **one** `301` to `https://www.astrojunction.in/...`, path and query preserved (Auto at app level; **re-run at the edge**)
- [ ] `https://www.astrojunction.in/` → `200`, no further redirect; `hops=1` for the last command
- [ ] No redirect loop behind the real proxy/CDN (check `X-Forwarded-Proto` reaches Node)
- [ ] `<link rel="canonical">` on every indexable page = `https://www.astrojunction.in/<path>` (Auto – `node scripts/seo-validate.mjs`)
- [ ] `https://www.astrojunction.in/robots.txt` lists `Sitemap: https://www.astrojunction.in/sitemap.xml`; sitemap contains only `https://www.` URLs, no duplicates (Auto)
- [ ] `/nonexistent` → `404`, `noindex`, no canonical (Auto)

## B. Per-page checks (run for each URL below)

URLs: `/`, `/about-us`, `/faq`, `/kundli-matching`, `/marriage-compatibility`, `/birth-chart`, `/horoscope/<each of 12 signs>-today`, `/panjika/<today>`, `/blogs`, one blog article.

- [ ] Title and meta description unique and match the registry (`src/seo/routes.ts`) — Auto
- [ ] Exactly one `<h1>`, both in the raw HTML (`curl`) and after JS (Chrome DevTools) — Auto
- [ ] `robots` is `index, follow` (Panjika day with no data is `noindex`) — Auto
- [ ] Open Graph + Twitter tags present, image absolute HTTPS — Auto
- [ ] Raw HTML (`curl -s URL`) already contains the body copy, FAQs and internal links (tool pages: ≥ 500 words) — Auto
- [ ] Horoscope page raw HTML contains today's text when the backend is up (needs real backend)
- [ ] No horizontal scroll at 320/375/390 px; form controls ≥ 44 px (visually checked at 500 px; **recheck smaller widths on a real device**)

## C. Tools (AJ-03) — needs the real backend

- [ ] Kundli matching: submit a known couple; total, eight kootas, Manglik/Nadi/Bhakoot render; compare with `/matchmaking` in the logged-in app
- [ ] Birth chart: ascendant, Moon sign, nakshatra, 9 planets render; compare with a trusted ephemeris for a known birth
- [ ] Backend down / 401 / malformed response → clear message, **no number shown**
- [ ] Validation: empty fields, future date, date before 1900, no coordinates → inline errors
- [ ] CORS allows `https://www.astrojunction.in`

## D. Structured data

- [ ] [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/) on `/`, 3 tool pages, `/faq`, one horoscope page, one blog post
- [ ] JSON-LD parses (Auto); FAQ answers in JSON-LD equal the visible text (same source arrays)
- [ ] Only one JSON-LD `<script>` per page after hydration (Auto)
- [ ] Do not expect FAQ rich results in Google — they are restricted for most sites

## E. Sitemap & Search Console

- [ ] Submit `https://www.astrojunction.in/sitemap.xml`; "Success" and discovered URL count ≈ 28 + blog posts
- [ ] `lastmod` only on pages with a real change date (home/about/faq/tools; blog posts from `updated_at`)
- [ ] URL Inspection → "Test live URL" for the tool pages: rendered HTML shows the tool and content; canonical = user-declared
- [ ] Page Indexing report: no "Duplicate without user-selected canonical" for apex/http variants after a few weeks
- [ ] Optional: set `SITEMAP_PANJIKA_DAYS=30` once the Panjika API is confirmed in production

## F. Performance (not yet measured)

- [ ] PageSpeed Insights / Lighthouse (mobile) for `/`, `/kundli-matching`, `/horoscope/aries-today`: record LCP, INP, CLS
- [ ] Main JS chunk 3.9 MB (1.08 MB gzip) — split before expecting good mobile scores
- [ ] Images: hero uses `webp` with preload; check blog images served from the backend are compressed

## G. Crawl audit

- [ ] Screaming Frog (JS rendering on): no broken internal links, no orphan pages (all new pages are linked from home, header and footer), no redirect chains, no duplicate titles/descriptions/H1s
- [ ] Local equivalent already run: `npm run build && node scripts/seo-validate.mjs`

## H. Editorial gates before publishing content

- [ ] Astrologer review of `content/blog/*.html` (Saturn ingress dates in the Sade Sati draft!)
- [ ] Payments FAQ text matches the real payment flow
- [ ] Real featured images with descriptive alt text; named authors
- [ ] Horoscope text approved for publication (no empty/low-value pages are generated automatically)
