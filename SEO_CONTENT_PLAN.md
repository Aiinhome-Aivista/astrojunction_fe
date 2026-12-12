# SEO Content Plan

Target cadence: **2 reviewed articles per week**. Nothing below is published automatically.

## Publishing workflow (blog is DB/admin driven)

1. Draft in `content/blog/<slug>.html` (HTML body + metadata comment). Two full drafts already exist.
2. Subject-matter review by a named astrologer (facts, dates, remedies wording) and an editorial review (tone, no guarantees, no fear-mongering).
3. Paste into **Admin > Blogs**, set category/tags, a *real* featured image with descriptive alt text, a named author, status `Published`.
4. The runtime sitemap (`/sitemap.xml`) picks the post up automatically (10-minute cache) with `lastmod` from `updated_at`.
5. Add 2–3 contextual links to tool pages and 1–2 to sibling articles (the article template also renders a "Continue exploring" block).
6. Request indexing for the new URL in Google Search Console (manual step).

Quality rules: one search intent per article, answer in the first 100 words, useful H2/H3 structure, FAQs only where real questions exist, no unsupported claims or guarantees, no keyword stuffing, no repeated boilerplate across articles.

## Article pipeline

| # | Title | Primary intent / keyword | Status | Target tool links |
|---|---|---|---|---|
| 1 | Manglik Dosha Remedies for Marriage: Complete Vedic Astrology Guide | manglik dosha remedies | **Superseded.** The roadmap article `/blogs/manglik-dosha` ("Manglik Dosha: Meaning, How to Check & Remedies") now covers the same topic and is live in code (`src/seo/articles.ts`). Do **not** publish this older draft as a second page on the same topic (keyword cannibalisation); mine it for a later, narrower post on remedies only. | /kundli-matching, /free-kundli, /marriage-astrologer |
| 2 | Sade Sati 2027 Effects by Rashi: What Each Zodiac Sign Should Know | sade sati 2027 | **Full draft written** – `content/blog/sade-sati-2027-effects-by-rashi.html`; **Saturn ingress dates (Meena 29 Mar 2025; Mesha 3 Jun 2027; back to Meena ~20 Oct 2027; Mesha again Feb 2028) were cross-checked against several published ephemeris summaries but must be confirmed with an ephemeris.** The roadmap's Sade Sati update (table, phases, remedies) is implemented in `src/seo/articles.ts` and appended to the existing article; this longer by-Rashi draft is optional | /free-kundli, /horoscope/*, /panjika |
| 3 | How Does 36 Gun Milan Work in Kundli Matching? | how gun milan works | Brief | /kundli-matching |
| 4 | What Is Ashtakoota Matching in Vedic Astrology? | ashtakoota matching | Brief | /kundli-matching, /kundli-matching |
| 5 | How to Read Your Birth Chart: A Beginner's Guide | how to read birth chart | Brief | /free-kundli |
| 6 | Marriage Compatibility in Vedic Astrology: Important Factors | marriage compatibility factors | Brief | /kundli-matching, /kundli-matching |

Suggested order after the two drafts clear review: 3 → 5 → 4 → 6 (3 and 5 target higher-volume, more informational queries and feed the two new tool pages directly).

## Briefs

### 3. How Does 36 Gun Milan Work in Kundli Matching?
- **Intent:** informational – "how is the 36 point score calculated / what is a good score".
- **Angle:** walk through one *worked example* using real values produced by the matching tool (take a real result, with the user's permission or a fictional couple verified in the tool – do not invent numbers).
- **Outline:** What Gun Milan is → Moon sign/nakshatra as the inputs → table of the eight kootas with max points and what each tests → how points are summed → score bands and why they are a guide only → Nadi/Bhakoot dosha and cancellations → common mistakes (wrong birth time, wrong time zone) → FAQ.
- **Internal links:** /kundli-matching (primary), /free-kundli, Manglik article.
- **Length:** 1,300–1,800 words. **Schema:** Article + FAQ only if visible FAQs.

### 4. What Is Ashtakoota Matching in Vedic Astrology?
- **Intent:** definitional/informational – "ashtakoota meaning".
- **Angle:** the *history and logic* (Ashta = eight, Koota = factor) and regional differences (North/East Ashtakoota vs South Indian Dasha Koota / Porutham). Must be clearly distinct from #3 (that one is the calculation; this one is the concept and tradition).
- **Outline:** Meaning and origin → the eight factors grouped by what they assess (mind, body, health/progeny, fortune) → how it differs from other systems → what astrologers examine in addition → limits of the method → FAQ.
- **Internal links:** /kundli-matching, /kundli-matching, article #3.
- **Length:** 1,200–1,600 words.

### 5. How to Read Your Birth Chart: A Beginner's Guide
- **Intent:** informational how-to – "how to read kundli / birth chart".
- **Angle:** a step-by-step reading order for a beginner using a chart generated on /free-kundli (annotated screenshot of a real result).
- **Outline:** Sidereal vs tropical → Lagna → Moon sign and nakshatra → the 12 houses in one table → planets in signs/houses → retrograde, Rahu/Ketu → dashas (introduce, link out) → what not to conclude from a chart → FAQ.
- **Internal links:** /free-kundli (primary), /kundli-matching, daily horoscope pages.
- **Length:** 1,500–2,000 words.

### 6. Marriage Compatibility in Vedic Astrology: Important Factors
- **Intent:** informational/commercial – "marriage compatibility astrology".
- **Angle:** the factors *beyond* the 36 points – 7th house and lord, Venus/Jupiter, Navamsa, dashas, Manglik – and a realistic discussion of non-astrological compatibility.
- **Outline:** Layers of compatibility → Ashtakoota (short, link to #3/#4) → 7th house → Venus and Jupiter → Navamsa (D9) → dashas and timing → doshas and cancellations → how to use astrology alongside conversation → FAQ.
- **Internal links:** /kundli-matching (primary), /kundli-matching, Manglik article, /consultations.
- **Length:** 1,400–1,900 words.

## Daily horoscope & Panjika content system

- **Horoscope pages** (`/horoscope/<sign>-today`): evergreen per-sign profile text lives in `src/seo/content.ts` (reviewed once, edited by developers/editors); the *daily* text comes from the backend `/api/horoscope` and is injected into the initial HTML by the Express server (30-minute cache). If the backend has no text the page shows an explicit "not available" message instead of filler.
- **Freshness workflow (editorial decision still required):** the backend currently owns generation (it may be LLM-assisted). Recommended controls before relying on it for SEO: generate from verified transit data, store a `reviewed_at`/`status` flag, and only expose reviewed text to `/api/horoscope`. Lucky colour / lucky number are **not** shown because the backend does not return them and we will not fabricate them.
- **Panjika pages** (`/panjika/YYYY-MM-DD`, valid 2024-01-01…2032-12-31): data from the backend `/calendar/full-panjika` (Swiss Ephemeris). Rahu Kaal and Abhijit Muhurat are derived on the page from the returned sunrise/sunset with the standard weekday formula. Day pages are **not** in the sitemap until `SITEMAP_PANJIKA_DAYS` is set (after the backend API is verified in production), to avoid submitting empty pages.
- **Languages:** URL structure is ready for `/bn/...` and `/hi/...` prefixes; add `hreflang` alternates only once translated pages really exist (none are emitted today).
