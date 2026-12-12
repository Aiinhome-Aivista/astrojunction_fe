import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { SEO } from '../SEO';
import { AncientTraditionLogo } from '../AncientTraditionLogo';
import { TOOL_PAGES, ZODIAC_PROFILES, zodiacFromSlug, zodiacPath, type ToolPageContent } from '../../seo/content';
import { isValidPanjikaDate, todayIST } from '../../seo/routes';
import { localArticleByPath, type LocalArticle } from '../../seo/articles';
import { toolCrumbs } from '../../seo/staticHtml';
import { normalizePath } from '../../seo/site';
import { AstrologerSection } from './AstrologerSection';
import { LocalArticlePage } from './ArticleViews';
import { BirthChartTool } from './BirthChartTool';
import { MarriageHoroscopeTool } from './MarriageHoroscopeTool';
import { HoroscopeSignPage } from './HoroscopeSignPage';
import { MatchingTool } from './MatchingTool';
import { PanjikaDayPage } from './PanjikaDayPage';
import {
  Breadcrumbs, ConsultCta, Disclaimer, FaqList, RelatedLinks, SectionBlock, cx, heading, muted, Theme,
} from './ui';

export type PublicRoute =
  | { kind: 'tool'; page: ToolPageContent }
  | { kind: 'horoscope'; sign: string }
  | { kind: 'panjika'; date: string; isToday?: boolean }
  | { kind: 'article'; article: LocalArticle };

/** Public, crawlable pages that render before (and independent of) authentication. */
export function getPublicSeoRoute(pathname: string, opts: { loggedIn?: boolean } = {}): PublicRoute | null {
  const p = normalizePath(pathname);
  // /panjika is the signed-in calendar for logged-in users; logged-out visitors and crawlers get today's public Panjika.
  if (p === '/panjika' && !opts.loggedIn) return { kind: 'panjika', date: todayIST(), isToday: true };
  const art = localArticleByPath(p);
  if (art) return { kind: 'article', article: art };
  const tool = TOOL_PAGES.find((t) => t.path === p);
  if (tool) return { kind: 'tool', page: tool };
  const hs = /^\/horoscope\/([a-z-]+)$/.exec(p);
  if (hs && zodiacFromSlug(hs[1])) return { kind: 'horoscope', sign: zodiacFromSlug(hs[1])!.id };
  const pj = /^\/panjika\/(\d{4}-\d{2}-\d{2})$/.exec(p);
  if (pj && isValidPanjikaDate(pj[1])) return { kind: 'panjika', date: pj[1] };
  return null;
}

const NAV = [
  { label: 'Kundli Matching', path: '/kundli-matching' },
  { label: 'Free Kundli', path: '/free-kundli' },
  { label: 'Marriage Horoscope', path: '/marriage-horoscope' },
  { label: 'Marriage Astrologer', path: '/marriage-astrologer' },
  { label: 'Horoscope', path: '/horoscope/aries-today' },
  { label: 'Panjika', path: '/panjika' },
  { label: 'Blog', path: '/blogs' },
];

const Header: React.FC<{ theme: Theme; toggleTheme: () => void }> = ({ theme, toggleTheme }) => (
  <header className={cx('sticky top-0 z-50 border-b backdrop-blur-xl', theme === 'dark' ? 'bg-[#0D0D0F]/90 border-[#2A2A2E]' : 'bg-[#FAF8F3]/95 border-[#E5E1D8]')}>
    <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <a href="/" className="flex items-center gap-2" aria-label="Astro Junction home">
        <AncientTraditionLogo size="md" isLight={theme === 'light'} className="w-9 h-9" />
        <span className="font-serif font-bold tracking-wider text-lg">ASTRO<span className="text-[#C9A050]">JUNCTION</span></span>
      </a>
      <nav aria-label="Primary" className="order-3 w-full lg:order-none lg:w-auto">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
          {NAV.map((n) => (
            <li key={n.path}><a href={n.path} className={cx('py-2 inline-block hover:text-[#C9A050]', muted(theme))}>{n.label}</a></li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-2">
        <button type="button" onClick={toggleTheme} aria-label="Toggle theme"
          className={cx('min-h-[44px] min-w-[44px] rounded-full border flex items-center justify-center', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-200 bg-white')}>
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <a href="/" className="min-h-[44px] inline-flex items-center px-4 rounded-full bg-[#C9A050] text-[#0D0D0F] font-bold text-sm">Login</a>
      </div>
    </div>
  </header>
);

const Footer: React.FC<{ theme: Theme }> = ({ theme }) => (
  <footer className={cx('border-t mt-12', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-[#E5E1D8]')}>
    <div className="max-w-6xl mx-auto px-4 py-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-sm">
      <div>
        <h2 className="font-serif font-bold text-lg mb-2 text-[#C9A050]">Astro Junction</h2>
        <p className={muted(theme)}>Vedic astrology tools and guidance, calculated with the Swiss Ephemeris.</p>
        <p className="mt-2"><a className="underline" href="/">Astro Junction home</a></p>
      </div>
      <nav aria-label="Tools">
        <h2 className="font-semibold mb-2">Tools</h2>
        <ul className={cx('space-y-1', muted(theme))}>
          {NAV.slice(0, 4).map((n) => <li key={n.path}><a className="hover:text-[#C9A050]" href={n.path}>{n.label}</a></li>)}
          <li><a className="hover:text-[#C9A050]" href="/panjika">Panjika</a></li>
        </ul>
      </nav>
      <nav aria-label="Daily horoscope">
        <h2 className="font-semibold mb-2">Daily horoscope</h2>
        <ul className={cx('grid grid-cols-2 gap-x-3 gap-y-1', muted(theme))}>
          {ZODIAC_PROFILES.map((z) => <li key={z.id}><a className="hover:text-[#C9A050]" href={zodiacPath(z.id)}>{z.name}</a></li>)}
        </ul>
      </nav>
      <nav aria-label="Company">
        <h2 className="font-semibold mb-2">Company</h2>
        <ul className={cx('space-y-1', muted(theme))}>
          <li><a className="hover:text-[#C9A050]" href="/about-us">About us</a></li>
          <li><a className="hover:text-[#C9A050]" href="/faq">FAQ</a></li>
          <li><a className="hover:text-[#C9A050]" href="/blogs">Blog</a></li>
          <li><a className="hover:text-[#C9A050]" href="/privacy-policy">Privacy policy</a></li>
          <li><a className="hover:text-[#C9A050]" href="/terms-and-conditions">Terms &amp; conditions</a></li>
        </ul>
      </nav>
    </div>
  </footer>
);

const ToolPage: React.FC<{ page: ToolPageContent; theme: Theme }> = ({ page, theme }) => (
  <article>
    <Breadcrumbs crumbs={toolCrumbs(page)} theme={theme} />
    <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-3', heading(theme))}>{page.h1}</h1>
    {page.intro.map((p) => <p key={p.slice(0, 30)} className={cx('leading-relaxed mb-3 max-w-3xl', muted(theme))}>{p}</p>)}
    <div className="mt-6">
      {page.kind === 'chart' && <BirthChartTool theme={theme} />}
      {page.kind === 'matching' && <MatchingTool mode="matching" theme={theme} />}
      {page.kind === 'marriage-horoscope' && <MarriageHoroscopeTool theme={theme} />}
      {page.kind === 'astrologer' && <AstrologerSection theme={theme} />}
    </div>
    <section className="mb-8" aria-labelledby="how-h">
      <h2 id="how-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>{page.kind === 'astrologer' ? 'How to get started' : 'How this tool works'}</h2>
      <ol className={cx('list-decimal pl-6 space-y-2', muted(theme))}>{page.steps.map((s) => <li key={s.slice(0, 30)}>{s}</li>)}</ol>
    </section>
    {page.sections.map((s) => <SectionBlock key={s.h2} section={s} theme={theme} />)}
    <FaqList items={page.faqs} theme={theme} />
    <ConsultCta heading={page.ctaHeading} text={page.ctaText} theme={theme} />
    <RelatedLinks links={page.related} theme={theme} />
    <Disclaimer theme={theme} />
  </article>
);

interface Props { route: PublicRoute; theme: Theme; toggleTheme: () => void }

export const PublicSeoApp: React.FC<Props> = ({ route, theme, toggleTheme }) => {
  const [panjikaOk, setPanjikaOk] = useState(true);
  return (
    <div className={cx('min-h-screen font-sans', theme === 'dark' ? 'bg-[#0D0D0F] text-[#E5E1D8]' : 'bg-[#F0ECE1] text-[#0D0D0F]')}>
      {/* Head metadata comes from the shared route registry so it equals the prerendered HTML. */}
      <SEO useRegistry noindex={route.kind === 'panjika' && !panjikaOk && !route.isToday} />
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main id="main" className="max-w-4xl mx-auto px-4 py-8">
        {route.kind === 'tool' && <ToolPage page={route.page} theme={theme} />}
        {route.kind === 'horoscope' && <HoroscopeSignPage sign={zodiacFromSlug(`${route.sign}-today`)!} theme={theme} />}
        {route.kind === 'panjika' && <PanjikaDayPage date={route.date} theme={theme} onStatus={setPanjikaOk} isToday={route.isToday} />}
        {route.kind === 'article' && <LocalArticlePage article={route.article} theme={theme} />}
      </main>
      <Footer theme={theme} />
    </div>
  );
};
