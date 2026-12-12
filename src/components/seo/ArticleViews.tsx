import React from 'react';
import { SADE_SATI_NOTE, SADE_SATI_SECTIONS, type LocalArticle } from '../../seo/articles';
import { formatLongDate } from '../../seo/routes';
import { articleCrumbs } from '../../seo/staticHtml';
import { Breadcrumbs, ConsultCta, Disclaimer, FaqList, RelatedLinks, SectionBlock, cx, heading, muted, Theme } from './ui';

/** Full article page for locally authored articles (e.g. /blogs/manglik-dosha). */
export const LocalArticlePage: React.FC<{ article: LocalArticle; theme: Theme }> = ({ article: a, theme }) => (
  <article>
    <Breadcrumbs crumbs={articleCrumbs(a)} theme={theme} />
    <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-2', heading(theme))}>{a.h1}</h1>
    <p className={cx('text-sm mb-5', muted(theme))}>
      By {a.author} · Published <time dateTime={a.datePublished}>{formatLongDate(a.datePublished)}</time>
      {a.dateModified !== a.datePublished && <> · Updated <time dateTime={a.dateModified}>{formatLongDate(a.dateModified)}</time></>}
    </p>
    {a.intro.map((p) => <p key={p.slice(0, 40)} className={cx('leading-relaxed mb-3 max-w-3xl', muted(theme))}>{p}</p>)}
    <div className="mt-6">{a.sections.map((s) => <SectionBlock key={s.h2} section={s} theme={theme} />)}</div>
    <p className="mb-8"><a className="inline-flex min-h-[44px] items-center px-5 rounded-full bg-[#C9A050] text-[#0D0D0F] font-bold text-sm" href="/kundli-matching">Check Manglik status with free Kundli matching</a></p>
    <FaqList items={a.faqs} theme={theme} />
    <ConsultCta heading="Have Manglik questions about your own chart?" text="A marriage astrologer can read both charts, the cancellation rules and the timing together." theme={theme} />
    <RelatedLinks links={a.related} theme={theme} />
    <Disclaimer theme={theme} />
  </article>
);

/** Appended below the backend article body on the Shani Sade Sati post. */
export const SadeSatiExtras: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const theme: Theme = isDark ? 'dark' : 'light';
  return (
    <aside aria-label="Sade Sati 2026–27 guide" className="mt-10">
      {SADE_SATI_SECTIONS.map((s) => <SectionBlock key={s.h2} section={s} theme={theme} />)}
      <p className={cx('text-xs mb-6', muted(theme))}>{SADE_SATI_NOTE}</p>
      <ConsultCta heading="Is Sade Sati affecting your marriage or career decisions?" text="Talk to a marriage astrologer who can read Saturn’s position in your own chart." theme={theme} />
      <p className={cx('text-sm', muted(theme))}>
        Related: <a className="underline text-[#C9A050]" href="/marriage-astrologer">Marriage astrologer</a> ·{' '}
        <a className="underline text-[#C9A050]" href="/kundli-matching">Kundli matching</a> ·{' '}
        <a className="underline text-[#C9A050]" href="/free-kundli">Find your Moon sign</a>
      </p>
    </aside>
  );
};
