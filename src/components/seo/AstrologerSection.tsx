import React from 'react';
import { ASTROLOGER_PROFILES, VERIFIED_REVIEWS } from '../../seo/astrologers';
import { DEFAULT_CONSULTATION_TIERS } from '../../services/astroEngine';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/**
 * Renders only real data: astrologer profiles and reviews come from
 * src/seo/astrologers.ts (empty until verified entries are added) and plan
 * prices from the same default plan list the Consultations screen uses.
 */
const RELEVANT_PLAN_IDS = ['matchmaking_regenerate_subscription'];

export const AstrologerSection: React.FC<{ theme: Theme }> = ({ theme }) => {
  const plans = DEFAULT_CONSULTATION_TIERS.filter((t) => RELEVANT_PLAN_IDS.includes(t.id));
  return (
    <>
      <section className="mb-8" aria-labelledby="book-h">
        <h2 id="book-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Book a marriage consultation</h2>
        <p className={cx('mb-4', muted(theme))}>Choose Marriage as your focus area in the Consultations section, then schedule your 1-on-1 session.</p>
        {plans.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 mb-4">
            {plans.map((t) => (
              <li key={t.id} className={cx('rounded-xl border p-4', panel(theme))}>
                <h3 className={cx('font-semibold', heading(theme))}>{t.name}</h3>
                <p className="text-2xl font-bold text-[#C9A050] my-1">₹{t.priceINR}</p>
                <p className={cx('text-sm mb-2', muted(theme))}>{t.description}</p>
                <ul className={cx('list-disc pl-5 text-sm space-y-1', muted(theme))}>{t.features.slice(0, 4).map((f) => <li key={f}>{f}</li>)}</ul>
              </li>
            ))}
          </ul>
        )}
        <p className={cx('text-xs mb-4', muted(theme))}>Prices are confirmed in the Consultations section before you pay.</p>
        <a href="/consultations" className={goldButton}>Book a consultation</a>
      </section>

      {ASTROLOGER_PROFILES.length > 0 && (
        <section className="mb-8" aria-labelledby="astro-h">
          <h2 id="astro-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Our astrologers</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {ASTROLOGER_PROFILES.map((a) => (
              <article key={a.name} className={cx('rounded-xl border p-4', panel(theme))}>
                <h3 className={cx('font-semibold text-lg', heading(theme))}>{a.name}</h3>
                <p className={cx('text-sm', muted(theme))}>{a.experienceYears} years of experience · {a.languages.join(', ')}</p>
                <p className={cx('text-sm mt-1', muted(theme))}>Specialities: {a.specialities.join(', ')}</p>
                <p className={cx('mt-2', muted(theme))}>{a.bio}</p>
                {a.priceINR !== undefined && <p className="mt-2 font-semibold text-[#C9A050]">₹{a.priceINR} per session</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {VERIFIED_REVIEWS.length > 0 && (
        <section className="mb-8" aria-labelledby="rev-h">
          <h2 id="rev-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Customer reviews</h2>
          <ul className="space-y-3">
            {VERIFIED_REVIEWS.map((r) => (
              <li key={r.author + r.date} className={cx('rounded-xl border p-4', panel(theme))}>
                <p className="font-semibold">{r.author} · {r.rating}/5 · <time dateTime={r.date}>{r.date}</time></p>
                <p className={muted(theme)}>{r.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};
