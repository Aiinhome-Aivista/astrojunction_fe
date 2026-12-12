# SEO Implementation Report — astrojunction.in

Date: 2026-12-12. Repo: `astrojunction_fe` (frontend + Express server). The Flask/MySQL backend is not in this repo.

**Legend:** ✅ implemented in code and verified locally · 🟡 implemented, depends on external configuration / backend / review · ⛔ not done

| Task ID | Task | Status | Files changed | Verification |
|---|---|---|---|---|
| AJ-01 | Canonical domain consolidation | ✅ app-level redirects, canonicals, sitemap, robots · 🟡 edge redirects must be deployed | `server.ts`, `src/seo/site.ts`, `src/seo/routes.ts`, `src/seo/injectHead.ts`, `vite.config.ts`, `public/{sitemap.xml,robots.txt,llms.txt}`, `deploy/nginx-astrojunction.conf` | Redirect matrix via `curl` against the production build (below); `scripts/seo-validate.mjs` |
| AJ-02 | Homepage brand optimisation | ✅ | `src/seo/content.ts` (HOME), `src/seo/routes.ts`, `index.html`, `src/i18n/locales/en.json`, `src/components/LandingPage.tsx`, `src/components/seo/HomeSeoSection.tsx`, `src/components/LegalInfoPage.tsx`, `src/config/seoConfig.ts` | Headless-Chrome DOM dump: title, 1 H1 ("ASTRO JUNCTION – Your Guide to Vedic Astrology"), canonical, About→home link |
| AJ-03 | Astrology tool pages | ✅ pages, content, validation, structured data · 🟡 calculations need the backend endpoints to be live | `src/seo/content.ts`, `src/components/seo/{PublicSeoApp,MatchingTool,BirthChartTool,BirthFields,ui}.tsx`, `src/App.tsx` | Static HTML has 882–1,218 words per tool page; rendered DOM verified; mobile screenshot. **Calculation not tested against the real backend** |
| AJ-04 | Horoscope and Panjika | ✅ 12 sign pages + date-based Panjika routes · 🟡 live data from backend · ⛔ no admin approval workflow | `src/seo/content.ts`, `src/seo/routes.ts`, `src/components/seo/{HoroscopeSignPage,PanjikaDayPage}.tsx`, `server.ts` | Route/meta/status verified; server-side injection of daily text verified with a **mock** backend only |
| AJ-05 | Blog SEO | 🟡 template improvements in code · 🟡 2 full drafts + 4 briefs await editorial review | `src/components/BlogPage.tsx`, `src/components/BlogCarousel.tsx`, `server.ts` (blog meta/404/sitemap), `content/blog/*.html`, `SEO_CONTENT_PLAN.md` | Blog meta/status/sitemap verified with a mock `/api/blogs`; articles **not published** |
| AJ-06 | FAQ schema | ✅ | `src/seo/content.ts` (FAQ_ITEMS_EN), `src/components/LegalInfoPage.tsx`, `src/seo/staticHtml.ts`, tool pages | JSON-LD parses; generated from the same arrays that render the visible text |

## What was implemented

### AJ-01 Canonical domain
- **Canonical origin is a constant** (`https://www.astrojunction.in`, `src/seo/site.ts`). It no longer comes from `SHARE_BASE_URL` or the request host, so apex/http/staging hosts cannot leak into canonicals, `og:url`, sitemap or robots.
- **301 redirect middleware** at the top of `server.ts` (before static files and routes): `http://astrojunction.in/*`, `https://astrojunction.in/*` and `http://www.astrojunction.in/*` → `https://www.astrojunction.in/*` in **one hop**, path + query preserved, trailing slashes folded into the same hop; non-GET/HEAD uses 308. Applies only to the two production hostnames, so localhost/IP/health checks are untouched (no loops). Honours `X-Forwarded-Proto/Host` and `cf-visitor`; `trust proxy` is enabled; `CANONICAL_REDIRECT=off` disables it.
- `express.static` no longer redirects `/about-us` → `/about-us/` (it previously contradicted the no-slash canonical).
- Every indexable page gets one absolute self-referencing canonical (prerender, server injection and client-side `useSEO` all use the same registry). Non-indexable and 404 responses carry `noindex` and **no** canonical.
- `sitemap.xml` (static build + runtime) and `robots.txt` use only canonical URLs; `llms.txt` previously pointed to `astrojunction.com` and non-existent paths — fixed.
- `deploy/nginx-astrojunction.conf` is the reference for **edge** enforcement (preferred; includes Cloudflare notes).

### AJ-02 Homepage
- Title `Astro Junction – Free Kundli Matching, Horoscope & Vedic Astrology`; the specified meta description (185 chars – longer than most SERPs show; trim if you want it fully visible).
- One H1: "Astro Junction – Your Guide to Vedic Astrology" (visible hero, brand keeps its animated styling; separator is screen-reader text). The old hidden H1 in the static shell no longer conflicts.
- New crawlable `HomeSeoSection` with H2s for Kundli matching/Gun Milan, marriage compatibility, birth chart, daily horoscope/Rashifal, Panjika/consultation, links to all 12 signs, About, Blog, FAQ.
- About Us contains a contextual link with anchor text "Astro Junction" to `https://www.astrojunction.in/` (relative `/`). Tool pages, horoscope pages and blog posts also link back through breadcrumbs/header/footer.

### AJ-03 Tool pages (`/kundli-matching`, `/marriage-compatibility`, `/birth-chart`)
- Rendered **before** the login gate (`App.tsx`) so they are public. Title/H1/description exactly as specified (marriage-compatibility title/description as specified).
- Tool first, then steps, ≥ 800 words of original explanatory text, FAQs (always visible), CTA, related links, disclaimer, JSON-LD (`WebPage`, `BreadcrumbList`, `WebApplication`, `FAQPage`).
- **No fabricated results.** The tools call only the Swiss-Ephemeris backend (`/api/matchmaking/calculate`, `/birth-chart/generate`). The browser-side `astroEngine` functions contain a seeded pseudo-random fallback and are never used on these pages; on failure the page says so and shows nothing. Input validation (date range/real date, time, place geocoded, name length). Birth data is sent only to the backend; no keys are in the frontend.
- Place lookup uses OpenStreetMap Nominatim from the browser (as the existing profile form does) — disclosed in the form text.

### AJ-04 Horoscope & Panjika
- `/horoscope/<sign>-today` ×12: unique title/description/H1, breadcrumbs, per-sign evergreen sections (career/money/love/health), related signs, tool links, canonical, JSON-LD. Daily text comes from `/api/horoscope` (client) **and** is injected into the initial HTML by the server (30-min cache). Lucky colour/number are not shown (backend doesn't provide them; not fabricated).
- `/panjika/YYYY-MM-DD` (2024-01-01…2032-12-31; invalid → real 404): backend `/calendar/full-panjika` for Tithi/Nakshatra/Yoga/Karana/Rashi/Ritu/sun & moon times/festivals; Rahu Kaal and Abhijit Muhurat derived from the returned sunrise/sunset with the standard weekday formula; city selector (8 Indian cities); previous/next day links; page sets `noindex` if the data call fails.
- Day pages are **not in the sitemap** until `SITEMAP_PANJIKA_DAYS=<n>` is set.
- Language: language-neutral architecture; no `hreflang` emitted because no translated URLs exist.

### AJ-05 Blog
- Article page: `BlogPosting` + `BreadcrumbList` JSON-LD with real author (falls back to the organisation), `datePublished`, `dateModified`; visible author, published and updated dates in `<time>`; image alt text; a "Continue exploring" block with tool links and related articles (the pre-existing related-cards block, which you had commented out, was left as is).
- Server: unknown `/blogs/<slug>` → 404 when the backend list is reachable; real posts get their title/description in the initial HTML; sitemap lists published posts with `lastmod` from `updated_at`.
- Two complete article drafts and four briefs: see `SEO_CONTENT_PLAN.md`. **Not published.**

### AJ-06 FAQ
- `/faq` title "Astro Junction FAQ – Kundli, Payments & Consultations". The English list now lives in one array (`FAQ_ITEMS_EN`) used by both the visible accordion and the `FAQPage` JSON-LD, so they cannot drift. A payments question was added (generic wording – **please confirm it matches your actual payment flow**).
- Tool pages' FAQs are fully visible and drive their own `FAQPage` markup. No duplicate questions across pages. FAQ rich results are restricted by Google for most sites; the markup is for accuracy only.

### Global
- Single source of truth: `src/seo/{site,content,routes,staticHtml,injectHead}.ts`. Three divergent metadata copies collapsed (root `seoConfig.ts` is now a shim; `SEO_SERVER_CONFIG` removed).
- Initial HTML: prerender writes per-route `<title>`, description, robots, canonical, Open Graph, Twitter, JSON-LD **and** the page body (H1, copy, FAQs, internal links) into `#root` (visually hidden until React mounts, same content the app renders). 28 routes prerendered.
- Client `useSEO`: `robots` now depends on the route (was always `index, follow`), canonical always `https://www.astrojunction.in<path>`, removes duplicate JSON-LD.
- Unknown URLs now return **404** (previously 200 soft-404). Authenticated app paths return 200 + `noindex`.

## Tests executed

| Test | Result |
|---|---|
| `tsc --noEmit` | Only the 2 pre-existing errors (`DailyHoroscopeView.tsx:558`, `NumerologyView.tsx:169`); none introduced |
| `npm run build` | passes; 28 prerendered pages |
| `node scripts/seo-validate.mjs` (28 URLs) | canonical correct, exactly 1 `<h1>`, valid JSON-LD, unique title and description, tool pages > 500 words, robots points to the canonical sitemap — **0 problems** |
| Redirect matrix, production server via `curl` with Host/X-Forwarded-Proto | apex http/https, www http → single 301 to `https://www…` incl. query string (`?utm=1&a=b`); trailing slash → 301; `https://www` → 200; localhost untouched |
| Status codes | `/nope` 404, `/horoscope/foo` 404, `/panjika/2026-13-45` 404, `/login` 200 noindex |
| Headless Chrome DOM dump (JS executed) of `/`, tools, horoscope, panjika, faq, about | 1 H1, 1 canonical, 1 JSON-LD script, correct title/robots after React mounts |
| Mobile/desktop screenshots | tool page lays out correctly at 500 px; hero verified structurally (animated brand letters did not paint in the headless capture — please eyeball the hero once in a normal browser) |
| Mock backend | server-side daily-horoscope injection, blog meta/404 and sitemap blog entries confirmed. **The mock returned data I wrote; this verifies code paths only, not real backend output** |

## What remains / external requirements

| Area | Needed |
|---|---|
| **Hosting / DNS** | Deploy `deploy/nginx-astrojunction.conf` (or equivalent CDN rule); valid certificates for both hostnames; ensure `X-Forwarded-Proto` is forwarded. Set `NODE_ENV=production`. Decide whether Search Console property is `https://www.astrojunction.in/` (and keep the apex/http properties for monitoring the redirects). |
| **Backend/API** | Confirm the live response shapes of `/api/matchmaking/calculate`, `/birth-chart/generate` (may require auth — the page then tells the visitor to log in), `/calendar/full-panjika`, `/api/horoscope`; CORS must allow `www.astrojunction.in`. Set `VITE_API_BASE_URL` for the **server process** (used for sitemap/blog/horoscope lookups) as well as the build. |
| **Search Console** | Submit `https://www.astrojunction.in/sitemap.xml`; use URL Inspection on the 3 tool pages, homepage and About; watch Coverage and Page Indexing. Indexing/ranking changes must be verified there — nothing has been claimed. |
| **Editorial** | Review and publish the two drafts; fact-check the Saturn ingress dates in the Sade Sati draft; confirm the payments FAQ; decide the horoscope review workflow; supply real featured images and named author bios. |
| **Product decisions** | `/consultations` is a login-gated view — the CTA on public pages leads logged-out visitors to the landing page. A public consultation landing page would be a better CTA target. |
| **Performance (not done)** | Not measured with Lighthouse/PSI in this session. Build output shows a single **3.9 MB (1.08 MB gzip) main chunk** — the biggest likely LCP/INP risk (route-level code splitting of the app shell, `jspdf`/`html2canvas`/`jodit` lazy-loading are the first things to try). Fonts come from 3 third-party CDNs (render-blocking mitigated by `media=print` swap). |
| **Known limitations** | Content in `#root` is replaced, not hydrated (brief re-render). The FAQ JSON-LD describes the English text; when a visitor switches language the visible text changes. `/panjika` (calendar) and `/blogs` list pages are still client-rendered, so their static body is only the H1. Browser-side astroEngine fallbacks still exist for logged-in dashboards (pre-existing; consider removing). |
