import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { DEFAULT_CONSULTATION_TIERS } from '../../services/astroEngine';
import { MARRIAGE_ASTROLOGER_PAGE } from '../../seo/content';
import { Breadcrumbs, cx, Disclaimer, goldButton, heading, muted, panel, RelatedLinks, Theme } from './ui';

interface Plan {
  id: string;
  name: string;
  priceINR: number;
  priceUSD?: number | null;
  description: string;
  features: string[];
  isPopular?: boolean;
  deliveryTime?: string;
}

const SPECIALTIES = [
  {
    title: 'Kundli Matching & Dosha Cancellation',
    detail: 'Deep review of 36 Gun Milan, Nadi dosha, Bhakoot dosha and Manglik (Kuja) parihara beyond automated scores.',
  },
  {
    title: 'Marriage Timing & Delay Analysis',
    detail: '7th-house lord, Navamsa (D9) chart, Venus/Jupiter strength, and Vimshottari Mahadasha–Antardasha timing windows.',
  },
  {
    title: 'Love, Arranged & Second-Marriage Guidance',
    detail: 'Balanced Parashari and Jaimini assessment of compatibility, family harmony and practical remedies without fear-mongering.',
  },
];

function mapPlans(raw: any[]): Plan[] {
  return raw
    .map((p) => ({
      id: String(p.id),
      name: String(p.plan_name || p.name || 'Vedic Consultation'),
      priceINR: Number(p.price_inr ?? p.priceINR ?? 0),
      priceUSD: p.price_usd != null ? Number(p.price_usd) : (p.priceUSD ?? null),
      description: String(p.description || ''),
      features: Array.isArray(p.features_json)
        ? p.features_json
        : typeof p.features_json === 'string'
          ? (() => { try { return JSON.parse(p.features_json); } catch { return []; } })()
          : Array.isArray(p.features)
            ? p.features
            : [],
      isPopular: Boolean(p.isPopular || p.plan_type === 'MATCHMAKING' || Number(p.price_inr) === 149),
      deliveryTime: String(p.deliveryTime || 'Instant Activation'),
    }))
    .filter((p) => p.priceINR > 0)
    .sort((a, b) => a.priceINR - b.priceINR);
}

export const MarriageAstrologerPage: React.FC<{ theme: Theme; loggedIn?: boolean }> = ({ theme, loggedIn = false }) => {
  const [plans, setPlans] = useState<Plan[]>(() => mapPlans(DEFAULT_CONSULTATION_TIERS));

  useEffect(() => {
    let active = true;
    api.get<any>('/api/subscription-plans/active')
      .then((res) => {
        const list = res?.data || res;
        if (active && Array.isArray(list) && list.length > 0) {
          const mapped = mapPlans(list);
          if (mapped.length > 0) setPlans(mapped);
        }
      })
      .catch(() => { /* fallback to DEFAULT_CONSULTATION_TIERS */ });
    return () => { active = false; };
  }, []);

  const bookHref = loggedIn ? '/consultations' : '/?auth=login&tab=consultations';

  return (
    <article>
      <Breadcrumbs
        crumbs={[
          { name: 'Home', path: '/' },
          { name: MARRIAGE_ASTROLOGER_PAGE.breadcrumbLabel, path: MARRIAGE_ASTROLOGER_PAGE.path },
        ]}
        theme={theme}
      />

      <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-3', heading(theme))}>
        {MARRIAGE_ASTROLOGER_PAGE.h1}
      </h1>
      <p className={cx('leading-relaxed mb-6 max-w-3xl', muted(theme))}>
        Speak with Astro Junction’s experienced Vedic astrology panel for Kundli matching, marriage timing, Manglik or Nadi dosha checks,
        and Navamsa (D9) compatibility. Every consultation pairs Swiss-Ephemeris calculations with classical Parashari interpretation.
      </p>

      <div className="flex flex-wrap gap-3 mb-10">
        <a href={bookHref} className={goldButton}>
          Book Marriage Consultation
        </a>
        <a
          href="/kundli-matching"
          className={cx(
            'inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full border border-[#C9A050]/60 font-semibold text-sm text-[#C9A050] hover:bg-[#C9A050]/10',
          )}
        >
          Try Free Kundli Matching First
        </a>
      </div>

      <section className="mb-10" aria-labelledby="panel-h">
        <h2 id="panel-h" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>
          Our Vedic marriage astrology panel &amp; focus areas
        </h2>
        <p className={cx('mb-4 leading-relaxed', muted(theme))}>
          Astro Junction consultations are conducted by trained Vedic Jyotish practitioners specializing in Brihat Parashara Hora Shastra,
          Ashtakoota matchmaking, and Vimshottari Dasha forecasting. Specific astrologer assignment details are shared upon booking confirmation.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {SPECIALTIES.map((sp) => (
            <div key={sp.title} className={cx('rounded-2xl border p-5', panel(theme))}>
              <h3 className={cx('text-lg font-serif font-bold mb-2 text-[#C9A050]')}>{sp.title}</h3>
              <p className={cx('text-sm leading-relaxed', muted(theme))}>{sp.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10" aria-labelledby="pricing-h">
        <h2 id="pricing-h" className={cx('text-2xl font-serif font-bold mb-2', heading(theme))}>
          Consultation &amp; report pricing
        </h2>
        <p className={cx('mb-5 text-sm', muted(theme))}>
          Transparent pricing shown before checkout. Select a plan to sign in and book in minutes.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {plans.slice(0, 4).map((pl) => (
            <div key={pl.id} className={cx('rounded-2xl border p-5 flex flex-col justify-between', panel(theme))}>
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className={cx('text-xl font-serif font-bold', heading(theme))}>{pl.name}</h3>
                  <span className="shrink-0 font-bold text-[#C9A050] text-lg">
                    ₹{pl.priceINR}{pl.priceUSD ? ` / $${pl.priceUSD}` : ''}
                  </span>
                </div>
                <p className={cx('text-sm mb-3 leading-relaxed', muted(theme))}>{pl.description}</p>
                {pl.features.length > 0 && (
                  <ul className={cx('list-disc pl-5 text-sm space-y-1 mb-4', muted(theme))}>
                    {pl.features.slice(0, 4).map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="pt-3 border-t border-[#C9A050]/20 flex items-center justify-between gap-3">
                <span className={cx('text-xs', muted(theme))}>{pl.deliveryTime || 'Instant Activation'}</span>
                <a href={bookHref} className={goldButton}>
                  Book Now
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={cx('rounded-2xl border p-5 mb-10', panel(theme))} aria-labelledby="reviews-h">
        <h2 id="reviews-h" className={cx('text-2xl font-serif font-bold mb-2', heading(theme))}>
          Verified client reviews
        </h2>
        <p className={cx('text-sm leading-relaxed', muted(theme))}>
          Astro Junction publishes verified reviews only from confirmed consultations. No unverified or synthetic testimonials are displayed here.
          Completed consultation feedback appears once verified by our review log.
        </p>
      </section>

      <RelatedLinks
        links={[
          { label: 'Free Kundli matching', path: '/kundli-matching', blurb: 'Run your 36 Gun Milan score and Manglik check before booking.' },
          { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'Inspect your 7th house, Venus and Jupiter placements.' },
          { label: 'Free Kundli online', path: '/free-kundli', blurb: 'Generate your full Janam Kundli by date, time and place of birth.' },
        ]}
        theme={theme}
      />
      <Disclaimer theme={theme} />
    </article>
  );
};
