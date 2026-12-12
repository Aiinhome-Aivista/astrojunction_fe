import React from 'react';
import { HOME, ZODIAC_PROFILES, zodiacPath } from '../../seo/content';
import { cx, heading, muted, panel, Theme } from './ui';

/**
 * Crawlable homepage content (no extra H1): explains what Astro Junction offers and
 * links to every public tool so the homepage is the hub of the internal-link graph.
 */
export const HomeSeoSection: React.FC<{ theme: Theme }> = ({ theme }) => (
  <section aria-labelledby="home-explore" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 relative z-10">
    <h2 id="home-explore" className={cx('text-3xl font-serif font-bold mb-3 text-center', heading(theme))}>
      What you can do with Astro Junction
    </h2>
    <p className={cx('text-center max-w-3xl mx-auto mb-8 leading-relaxed', muted(theme))}>{HOME.intro}</p>
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {HOME.features.map((f) => (
        <div key={f.h2} className={cx('rounded-2xl border p-5', panel(theme))}>
          <h3 className={cx('text-xl font-serif font-bold mb-2', heading(theme))}>{f.h2}</h3>
          <p className={cx('mb-3 leading-relaxed text-sm', muted(theme))}>{f.text}</p>
          <a href={f.path} className="text-[#C9A050] font-semibold hover:underline">{f.label} →</a>
        </div>
      ))}
    </div>
    <nav aria-label="Daily horoscope by zodiac sign" className="mt-10">
      <h3 className={cx('text-xl font-serif font-bold mb-3 text-center', heading(theme))}>Daily horoscope by sign</h3>
      <ul className="flex flex-wrap justify-center gap-2">
        {ZODIAC_PROFILES.map((z) => (
          <li key={z.id}>
            <a href={zodiacPath(z.id)} className="inline-block rounded-full border border-[#C9A050]/50 px-3 py-1.5 text-sm text-[#C9A050] hover:bg-[#C9A050]/10">
              {z.symbol} {z.name}
            </a>
          </li>
        ))}
      </ul>
      <p className={cx('text-center text-sm mt-6', muted(theme))}>
        Learn more <a className="underline" href="/about-us">about Astro Junction</a>, read the <a className="underline" href="/blogs">astrology blog</a>,
        check <a className="underline" href="/panjika">today’s Panjika</a>, read our <a className="underline" href="/blogs/manglik-dosha">Manglik Dosha guide</a> or browse the <a className="underline" href="/faq">FAQ</a>.
      </p>
    </nav>
  </section>
);
