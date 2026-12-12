# SEO Implementation Report — astrojunction.in

Date: 2026-12-12. Repo: `astrojunction_fe` (frontend + Express server). The Flask/MySQL backend is not in this repo.
This report covers two passes: the first implemented the canonical/redirect, homepage, tool, horoscope, Panjika, blog and FAQ foundations; the second ("updated roadmap") re-specified titles/H1s and added `/free-kundli`, `/marriage-horoscope`, `/marriage-astrologer`, a public `/panjika`, and the Manglik / Sade Sati articles. **Where the two briefs conflicted, the updated roadmap wins.**

**Legend:** ✅ implemented in code and verified locally · 🟡 implemented, depends on external configuration / backend / review · ⛔ not done

## Roadmap status

| # | Requirement | Status | Notes |
|---|---|---|---|
| 1 | Homepage `/` – title "Astro Junction – Online Astrology, Kundli & Horoscope", H1 "Astro Junction – Vedic Astrology, Kundli Matching & Horoscopes", brand in first sentence, links to all tools, Organization JSON-LD with `alternateName: AstroJunction` | ✅ | Hero H1 (i18n `hero.title`, English) now reads the new wording; the homepage section lists 6 tools + 12 signs + About/Blog/Panjika/FAQ/Manglik guide |
| 1 | `/about-us` – title "About Us – Our Astrologers & Vedic Approach \| Astro Junction"; link to home with anchor "Astro Junction" | ✅ | New English section "Our astrologers and Vedic approach" (only claims already made elsewhere on the site: Swiss Ephemeris, sidereal charts, 1-on-1 consultations; no named astrologers) |
| 1 | `/panjika` – title "Today's Panjika – Tithi, Nakshatra & Shubh Muhurat" | ✅ | Now a **public** page for logged-out visitors/crawlers (see §3). Logged-in users still get the existing calendar view |
| 1 | `/faq` – title "FAQ – Kundli, Consultations & Payments \| Astro Junction" | ✅ | FAQPage JSON-LD still generated from the visible list |
| 2 | `/kundli-matching` – title, H1 "Free Kundli Matching for Marriage (36 Gun Milan)", tool on top, **table of all 8 Ashtakoota koota**, 18+/24+ interpretation, Manglik analysis, FAQs, consultation CTA | ✅ calc 🟡 needs backend | Table is a real `<table>` in both prerendered HTML and React |
| 2 | `/marriage-horoscope` – title, H1, 7th house / Venus / doshas explained, birth-details tool, links to matching and astrologer pages | ✅ calc 🟡 needs backend | Tool shows only values read or deterministically derived from the backend chart: 7th-house sign, its lord and where it sits, planets in the 7th, Venus, Jupiter, Mars house (Manglik *indication*). **No marriage date is predicted** — the page explains why |
| 2 | `/marriage-astrologer` – title, profile sections, experience/pricing/genuine reviews only, booking CTA | 🟡 | **No astrologer profiles or reviews exist in the repo and none were invented.** `src/seo/astrologers.ts` is intentionally empty; the page renders those sections only when entries are added and emits no Review/AggregateRating markup. Pricing shown is the real Matchmaking plan from `DEFAULT_CONSULTATION_TIERS` (₹149) with a "confirmed at checkout" note. CTA goes to `/consultations` (see Needs) |
| 2 | `/free-kundli` – title, birth-details tool, chart/planets/dasha/doshas only when the API supports them, how to read a Kundli, links to marriage + matching | ✅ calc 🟡 needs backend | Planet table always; **Vimshottari Mahadasha table only if the API response contains `dashas`** (that is the shape the app's own chart already consumes). Doshas beyond the Mars-house indication on `/marriage-horoscope` are not shown because the API shape was not confirmed |
| 3 | Panjika: today's date in H1, Tithi/Nakshatra/Yoga/Karana/sunrise/sunset/Shubh Muhurat, `/panjika/YYYY-MM-DD`, linked from main page, Bengali-ready | ✅ code · 🟡 data needs backend | H1 "Today's Panjika – <date IST>" (server-rendered per request + client). Links to 15 nearby dates. Rahu Kaal / Abhijit Muhurat derived from the API's sunrise/sunset. Bengali: `PANJIKA_LABELS.bn` strings and a `lang` prop exist; **no `/bn` URL or hreflang is emitted** until translated pages exist |
| 4 | 12 × `/horoscope/<sign>-today` – unique title/description, date in H1, love/career/finance/health, lucky number & colour, links to the other 11 signs | ✅ code · 🟡 daily text needs backend | H1 carries today's date. Love/career/money/health come from the API (plus an evergreen sign profile). Lucky number/colour: shown as "Today" **only if the API returns them**; otherwise the page shows the *traditional* number/colour of the ruling planet, labelled as a fixed association, not a daily prediction. Links to all 11 other signs. If the API fails the page says so and shows no invented prediction |
| 5 | Sade Sati article – SEO title "Shani Sade Sati: Effects, 3 Phases & Remedies (2026–27)", Rashi table for 2026–27, 3 phases, remedies, link to marriage astrologer | 🟡 | Article body is backend content and untouched. The title/description are applied from the route registry and a supplement block (table, three phases, remedies, marriage-astrologer link) is appended on the page and in the static HTML. Saturn dates were cross-checked against several published summaries (Meena 29 Mar 2025 → Mesha 3 Jun 2027 → back to Meena ~20 Oct 2027) — **verify with an ephemeris** |
| 5 | `/blogs/manglik-dosha` – meaning, how to check, cancellation rules, marriage implications, remedies, FAQs, link to Kundli matching | 🟡 | Live in code (`src/seo/articles.ts`), ~1,080 static words, Article + FAQPage + BreadcrumbList JSON-LD, in the sitemap. Traditional content written by me — **needs editorial/astrologer review**; set `published: false` to withdraw |
| 6 | Global: unique title/description, H1/H2 hierarchy, self-canonical, breadcrumbs, JSON-LD, internal links, mobile, sitemap, 301s | ✅ | See tests |

### Duplicate-route decision
The first pass created `/marriage-compatibility` and `/birth-chart`. The updated roadmap does not list them and says not to create duplicate routes, so they are **retired with 301s** to `/kundli-matching` and `/free-kundli` (app middleware, plus two lines in `deploy/nginx-astrojunction.conf`). They were never deployed, so no indexed URLs are affected. They are not in the sitemap.

### Titles as specified vs. pages
Titles for the tool pages, homepage, About, Panjika and FAQ are the exact strings in the brief (no brand suffix was added where the brief gave none). Meta descriptions are mine, ≤160 characters, and are checked by `scripts/seo-validate.mjs`. Four existing blog posts had 80–96-character titles; they now have shorter SEO titles in the registry (the server and the client both use them).

## First-pass work that still applies (unchanged)
- **Canonical domain:** canonical origin is a constant (`https://www.astrojunction.in`); a 301 middleware sends `http://astrojunction.in`, `https://astrojunction.in` and `http://www.astrojunction.in` to `https://www.astrojunction.in/<path><query>` in one hop (308 for non-GET), honours `X-Forwarded-*`/`cf-visitor`, only touches the production hostnames; `CANONICAL_REDIRECT=off` disables it.
- **Single source of truth:** `src/seo/{site,content,routes,articles,staticHtml,injectHead}.ts` feed the build (prerender + sitemap + robots), the Express server (runtime meta, 404s, dynamic sitemap) and the React UI.
- **Initial HTML:** prerender writes title, description, robots, canonical, OG/Twitter, JSON-LD and the page body (H1, copy, tables, FAQs, links) into `#root`; React replaces it on mount.
- **Status codes:** unknown URLs, bad horoscope slugs, bad Panjika dates → real 404 with `noindex`; app-only paths → 200 + `noindex`.
- **No fabricated astrology:** tools call only the backend (`/api/matchmaking/calculate`, `/birth-chart/generate`); the seeded fallback in `astroEngine.ts` is never used on public pages; failures show a message and no numbers.

## New / changed files in this pass
New: `src/seo/articles.ts`, `src/seo/astrologers.ts`, `src/components/seo/{chartApi.ts,MarriageHoroscopeTool.tsx,AstrologerSection.tsx,ArticleViews.tsx}`.
Changed: `src/seo/{content,routes,staticHtml,site}.ts`, `src/components/seo/{PublicSeoApp,PanjikaDayPage,HoroscopeSignPage,BirthChartTool,MatchingTool,HomeSeoSection,ui}.tsx`, `src/components/{BlogPage,LegalInfoPage}.tsx`, `src/App.tsx`, `src/i18n/locales/en.json`, `src/config/seoConfig.ts`, `index.html`, `server.ts`, `scripts/seo-validate.mjs`, `public/llms.txt`, `deploy/nginx-astrojunction.conf`, `SEO_*.md`, `content/blog/*.html` (links updated; the older Manglik draft is superseded by `/blogs/manglik-dosha`).

## New routes
`/free-kundli`, `/marriage-horoscope`, `/marriage-astrologer`, `/blogs/manglik-dosha`; `/panjika` is now a public page for logged-out visitors. Retired (301): `/marriage-compatibility`, `/birth-chart`.

## Tests executed

See the results table appended below by the verification run.

## What remains / external requirements

| Area | Needed |
|---|---|
| **Hosting / DNS** | Deploy `deploy/nginx-astrojunction.conf` (or an equivalent CDN rule); valid certificates for both hostnames; forward `X-Forwarded-Proto`; `NODE_ENV=production`. Search Console property for `https://www.astrojunction.in/`. |
| **Backend/API** | Confirm the live response shapes of `/api/matchmaking/calculate`, `/birth-chart/generate` (may need auth; the page then asks the visitor to log in), `/calendar/full-panjika`, `/api/horoscope` (and whether it returns daily lucky number/colour); CORS must allow `www.astrojunction.in`. Set `VITE_API_BASE_URL` for the build **and** the server process. |
| **Content you must supply** | Real astrologer profiles and customer reviews for `/marriage-astrologer` (`src/seo/astrologers.ts`); confirm whether consultations are chat, call or both (the page says "1-on-1 session" because that is what the existing FAQ says); a public consultation landing page, because `/consultations` is login-gated and public CTAs lead logged-out visitors to the landing page. |
| **Editorial** | Review `/blogs/manglik-dosha` and the Sade Sati supplement (traditional remedies, cancellation rules, Saturn dates); confirm the payments FAQ wording; approve the Bengali label set before any `/bn` route is built. |
| **Search Console** | Submit `https://www.astrojunction.in/sitemap.xml`; URL-Inspect the new pages. No indexing or ranking result has been claimed or verified. |
| **Performance (not done)** | Not measured with Lighthouse/PSI. The build still produces one **3.9 MB (1.09 MB gzip) main chunk**; route-level code splitting and lazy-loading `jspdf`/`html2canvas`/`jodit` are the first things to try. |
| **Known limitations** | `#root` static content is replaced, not hydrated. `/blogs` and the logged-in calendar remain client-rendered. Daily pages (horoscope, Panjika) get the date in the H1 only when served by the Node server; pure static hosting of `dist/` would show the undated H1 until JS runs. |
