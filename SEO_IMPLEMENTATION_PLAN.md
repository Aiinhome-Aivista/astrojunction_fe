# SEO Implementation Plan — astrojunction.in

Audit date: 2026-12-12. Scope: `astrojunction_fe` (the only package in this repo; the Flask/MySQL backend is a separate project and not present here).

## 1. Existing technical architecture

| Area | Finding |
|---|---|
| Frontend | React 19 + Vite 6 + Tailwind 4 SPA, TypeScript, i18next (en/bn/hi/ta/fr). |
| Server | `server.ts`: Express (port 3000). Dev = Vite middleware; prod = serves `dist/` (bundled to `dist/server.cjs`). Also hosts `/api/gemini/*`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`. |
| Backend | External REST API (`VITE_API_BASE_URL`): Swiss-Ephemeris matchmaking (`/api/matchmaking/calculate`), birth chart (`/birth-chart/generate`), panjika (`/calendar/full-panjika`), horoscope (`/api/horoscope`), blogs (`/api/blogs`). |
| Rendering | **CSR with build-time meta prerender.** `vite.config.ts` `closeBundle` copies `dist/index.html` to `dist/<route>/index.html` for a fixed route list and injects title/description/canonical/og + a visually-hidden `<h1>`. There is **no body content** in the initial HTML; React replaces `#root` after JS runs. |
| Routing | No router. `App.tsx` derives an `activeTab` from `location.pathname`; unauthenticated users always get `LandingPage`. Unknown paths -> client-side "not found" (HTTP 200). |
| Client SEO | `useSEO` / `<SEO>` (`src/components/SEO.tsx`) mutates `<head>` after mount using `src/config/seoConfig.ts` (`TAB_SEO_CONFIG`). A second, separate file `seoConfig.ts` (root) feeds prerender (`ROUTE_META`). Third copy: `SEO_SERVER_CONFIG` in `server.ts`. |
| Hosting | Not defined in repo (no nginx/Vercel/Netlify config). README implies a VPS running Node + backend. `SHARE_BASE_URL` env = public origin. |

## 2. Existing SEO problems found

1. **Non-canonical origin.** `public/sitemap.xml` and (currently) the prerender use `https://astrojunction.in` (apex). No redirect layer exists anywhere in code. Canonical origin is derived from `SHARE_BASE_URL` or the request Host, so any host variant self-canonicalises.
2. `server.ts injectDynamicMeta` builds canonical from `originalUrl` **including query string** and from the request host -> duplicate canonicals; fallback pages (not prerendered) all inherit the *landing* title/description.
3. Three divergent sources of SEO metadata (root `seoConfig.ts`, `src/config/seoConfig.ts`, `SEO_SERVER_CONFIG`).
4. Homepage title "ASTROJUNCTION • Vedic Astrology, Kundli & Daily Horoscope" - no Kundli matching / Gun Milan targeting; H1 is the same string and is visually hidden (the visible hero H1 is "DECODE YOUR DESTINY WITH ASTROJUNCTION" - two different H1s exist, one only in the prerendered shell).
5. About Us carries the brand but nothing links it back to the homepage; homepage has little crawlable text.
6. No dedicated, indexable tool pages (`/kundli-matching`, `/marriage-compatibility`, `/birth-chart`); tools live behind login (`?tab=matchmaking`).
7. No horoscope-per-sign or per-date panjika URLs. `/panjika` and `/zodiac` map to the landing view.
8. `useSEO` hard-codes `robots: index, follow` for every view (including 404 and admin).
9. Unknown URLs return HTTP 200 (soft 404).
10. Sitemap lists no tool pages, has no `lastmod`, build overwrites `public/sitemap.xml` with whatever origin is configured; runtime `/sitemap.xml` uses request host.
11. `robots.txt`: sitemap host depends on request/env; `/s/` etc. fine. Blocks `/api/` (fine).
12. JSON-LD only a generic block from `DEFAULT_SEO`; no Organization/WebSite/Breadcrumb/FAQ/Article.
13. FAQ page title is generic; FAQ items exist only inside a React dictionary.
14. **Astrology data caveat:** `astroEngine.calculateVedicChart / getDailyPanchang / calculateKundliMilan` contain a seeded pseudo-random *fallback* that is used when no backend ephemeris data is passed. It must never be shown on public SEO pages. Public tools therefore call the Swiss-Ephemeris backend only and show an error when it is unreachable.

## 3. Implementation strategy

**Single source of truth** `src/seo/` (plain TS, no React, importable by Vite config, server and UI):
- `site.ts` - canonical origin constant (`https://www.astrojunction.in`), URL helpers, JSON-LD builders (Organization, WebSite, WebPage, BreadcrumbList, FAQPage, Article, SoftwareApplication).
- `content.ts` - page content registry: tool pages (copy, steps, result explainers, FAQs), 12 zodiac profiles, homepage copy, FAQ page items, internal-link graph.
- `routes.ts` - route table: path, title, description, h1, indexable flag, sitemap inclusion, lastmod.

**AJ-01** - 301 redirect middleware at the very top of `server.ts` (host + protocol aware, proxy headers honoured, loop-safe, skips localhost/IP/health), `nginx` reference config in docs for edge enforcement (preferred), canonical origin hard-wired so a wrong `SHARE_BASE_URL` can never leak into canonicals/sitemap/robots.
**AJ-02** - homepage title/description/H1/content sections in `LandingPage`; contextual link from About page.
**AJ-03** - public pages rendered *before* the auth gate in `App.tsx` via a new `PublicSeoApp`; tools post to the existing Swiss-Ephemeris backend; static long-form content is also written into the prerendered HTML (inside `#root`, replaced by React on mount) so crawlers get it without JS.
**AJ-04** - 12 static zodiac routes (prerendered, unique per-sign content + live data from `/api/horoscope`); `/panjika/YYYY-MM-DD` served by the Express fallback with per-date meta, data from `/calendar/full-panjika`; empty/failed data => `noindex` is not possible server-side without data, so pages show an explicit unavailable state and date range is limited.
**AJ-05** - blog is DB/admin driven; add article JSON-LD/breadcrumbs/related links in `BlogPage`; ship 2 full drafts + 4 briefs as reviewable files (not auto-published).
**AJ-06** - FAQ title; FAQPage JSON-LD generated from the same data array that renders the visible list.

## 4. Files to modify / create

Modify: `server.ts`, `vite.config.ts`, `seoConfig.ts`, `src/config/seoConfig.ts`, `src/components/SEO.tsx`, `src/App.tsx`, `src/components/LandingPage.tsx`, `src/components/LegalInfoPage.tsx`, `src/components/BlogPage.tsx`, `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, `index.html`.
Create: `src/seo/*`, `src/components/seo/*` (PublicSeoApp, ToolPage, forms, results, HoroscopeSignPage, PanjikaDayPage, Breadcrumbs), `deploy/nginx-astrojunction.conf`, `content/blog/*`, the four SEO_*.md documents.

## 5. Risks

- Backend response shapes are inferred from existing frontend consumers (backend not in repo). Mitigated with defensive parsing and explicit error states; needs a live smoke test.
- Redirect middleware behind a proxy that does not send `X-Forwarded-Proto` would loop -> guarded by `CANONICAL_REDIRECT=off` switch and by only redirecting on known hostnames.
- Static content in `#root` is replaced (not hydrated) - brief flash is possible; acceptable and avoids hydration mismatch.
- Panjika/horoscope pages depend on backend data; no data => no fabricated fallback.
- Google may not show FAQ rich results (restricted since 2023); markup is for accuracy only.

## 6. Testing strategy

`tsc --noEmit`, `vite build`, inspect `dist/**/index.html` (title/desc/canonical/h1 count/JSON-LD parse), run the production server and `curl` redirect matrix + sitemap/robots, script that checks every sitemap URL for canonical, single H1, unique titles/descriptions, internal-link resolution. Backend-dependent behaviour is listed in `SEO_VALIDATION_CHECKLIST.md` as manual.
