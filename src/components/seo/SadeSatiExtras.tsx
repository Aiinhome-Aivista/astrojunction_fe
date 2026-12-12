import React from 'react';
import { SADE_SATI_SECTIONS } from '../../seo/sadeSati';
import { ConsultCta, SectionBlock, cx, muted, Theme } from './ui';

/** Appended below the backend article body on the Shani Sade Sati post (same content as the prerendered HTML). */
export const SadeSatiExtras: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const theme: Theme = isDark ? 'dark' : 'light';
  return (
    <section aria-label="Sade Sati 2026–27: affected Rashis, phases and remedies" className="mt-10">
      {SADE_SATI_SECTIONS.map((s) => <SectionBlock key={s.h2} section={s} theme={theme} />)}
      <p className={cx('text-xs mb-6', muted(theme))}>
        Transit dates use the sidereal zodiac with the Lahiri ayanamsa, in Indian Standard Time. Check your Moon sign (Rashi), not your Sun sign.
      </p>
      <ConsultCta
        heading="Is Sade Sati affecting a marriage, career or property decision?"
        text="Book a consultation with an Astro Junction astrologer to read Saturn’s position, your Moon sign and the running dasha in your own chart."
        theme={theme}
      />
      <p className={cx('text-sm', muted(theme))}>
        Also useful: <a className="underline text-[#C9A050]" href="/kundli-matching">free Kundli matching</a> ·{' '}
        <a className="underline text-[#C9A050]" href="/free-kundli">find your Moon sign with a free Kundli</a> ·{' '}
        <a className="underline text-[#C9A050]" href="/marriage-astrologer">talk to a marriage astrologer</a>
      </p>
    </section>
  );
};
