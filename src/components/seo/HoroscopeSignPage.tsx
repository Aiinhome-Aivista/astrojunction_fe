import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { horoscopeCategoryLabel, ZODIAC_PROFILES, zodiacPath, type ZodiacProfile } from '../../seo/content';
import { horoscopeCrumbs } from '../../seo/staticHtml';
import { formatLongDate, todayIST } from '../../seo/routes';
import { Breadcrumbs, cx, ConsultCta, Disclaimer, heading, muted, panel, Theme } from './ui';

interface Item {
  category: string;
  text: string;
  lucky_time?: string;
  lucky_number?: string | number;
  lucky_color?: string;
  lucky_colour?: string;
  remedy?: string;
  tip_for_the_day?: string;
}

const labelFor = horoscopeCategoryLabel;

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; items: Item[]; date: string; luckyNumber?: string | number; luckyColour?: string };

export const HoroscopeSignPage: React.FC<{ sign: ZodiacProfile; theme: Theme }> = ({ sign, theme }) => {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    api.get<any>(`${API_ENDPOINTS.ZODIAC.MULTI_SYSTEM_HOROSCOPE}?sign=${encodeURIComponent(sign.id)}&system=sidereal&period=daily&category=all&lang=en`, { signal: ctrl.signal })
      .then((res) => {
        const data = res && typeof res === 'object' && 'data' in res && res.data ? res.data : res;
        const items: Item[] = Array.isArray(data?.items)
          ? data.items.filter((i: any) => i && typeof i.text === 'string' && i.text.trim().length > 20)
          : [];
        if (!items.length) { setState({ status: 'error' }); return; }
        const start = typeof data.period_start === 'string' && /^\d{4}-\d{2}-\d{2}/.test(data.period_start) ? data.period_start.slice(0, 10) : '';
        const luckyNumber = data.lucky_number ?? items.find((i) => i.lucky_number != null)?.lucky_number;
        const luckyColour = data.lucky_colour ?? data.lucky_color ?? items.find((i) => i.lucky_colour || i.lucky_color)?.lucky_colour ?? items.find((i) => i.lucky_color)?.lucky_color;
        setState({ status: 'ok', items, date: start || todayIST(), luckyNumber, luckyColour });
      })
      .catch(() => { if (!ctrl.signal.aborted) setState({ status: 'error' }); });
    return () => ctrl.abort();
  }, [sign.id]);

  const path = zodiacPath(sign.id);
  const today = todayIST();
  const todayFormatted = formatLongDate(today);
  const otherSigns = ZODIAC_PROFILES.filter((z) => z.id !== sign.id);

  return (
    <article>
      <Breadcrumbs crumbs={horoscopeCrumbs(sign.name, path)} theme={theme} />
      <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-2', heading(theme))}>
        {sign.name} Horoscope Today – <time dateTime={today}>{todayFormatted}</time>
      </h1>
      <p className={cx('mb-1', muted(theme))}>
        {sign.symbol} {sign.name} ({sign.sanskrit}) · {sign.element} sign · {sign.modality} · Ruled by {sign.ruler}
      </p>
      <p className={cx('mb-6 text-sm', muted(theme))}>
        Daily Rashifal for <time dateTime={today}>{todayFormatted}</time> · Vedic (sidereal) system
        {state.status === 'ok' && state.date !== today ? ` · Latest published reading: ${formatLongDate(state.date)}` : ''}
      </p>

      <section aria-labelledby="today-h" className={cx('rounded-2xl border p-5 mb-8', panel(theme))}>
        <h2 id="today-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>{sign.name} prediction for today</h2>
        {state.status === 'loading' && <p className={muted(theme)} role="status">Loading today’s horoscope…</p>}
        {state.status === 'error' && (
          <p className={muted(theme)} role="status">
            Today’s reading for {sign.name} is not available right now, so we are not showing one. Please check back shortly. The sign profile below is always available.
          </p>
        )}
        {state.status === 'ok' && (
          <div className="space-y-5">
            {(state.luckyNumber != null || state.luckyColour) && (
              <p className={cx('text-sm font-medium', muted(theme))}>
                {state.luckyNumber != null && <><strong>Lucky number:</strong> {state.luckyNumber} </>}
                {state.luckyColour && <><strong>Lucky colour:</strong> {state.luckyColour}</>}
              </p>
            )}
            {state.items.map((it) => (
              <div key={it.category}>
                <h3 className={cx('text-lg font-semibold mb-1 text-[#C9A050]')}>{labelFor(it.category)}</h3>
                <p className={cx('leading-relaxed', muted(theme))}>{it.text}</p>
                {it.lucky_time && <p className={cx('text-sm mt-1', muted(theme))}><strong>Lucky time:</strong> {it.lucky_time}</p>}
                {it.lucky_number != null && <p className={cx('text-sm mt-1', muted(theme))}><strong>Lucky number:</strong> {it.lucky_number}</p>}
                {(it.lucky_colour || it.lucky_color) && <p className={cx('text-sm mt-1', muted(theme))}><strong>Lucky colour:</strong> {it.lucky_colour || it.lucky_color}</p>}
                {it.tip_for_the_day && <p className={cx('text-sm mt-1', muted(theme))}><strong>Advice for the day:</strong> {it.tip_for_the_day}</p>}
                {it.remedy && <p className={cx('text-sm mt-1', muted(theme))}><strong>Remedy:</strong> {it.remedy}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>About {sign.name} ({sign.sanskrit})</h2>
        <p className={cx('leading-relaxed mb-3', muted(theme))}>
          {sign.name} is a {sign.element.toLowerCase()} sign of {sign.modality.toLowerCase()} modality, ruled by {sign.ruler}. {sign.about}
        </p>
        <h3 className={cx('text-lg font-semibold mt-4 mb-1', heading(theme))}>Career</h3>
        <p className={cx('leading-relaxed', muted(theme))}>{sign.career}</p>
        <h3 className={cx('text-lg font-semibold mt-4 mb-1', heading(theme))}>Money</h3>
        <p className={cx('leading-relaxed', muted(theme))}>{sign.money}</p>
        <h3 className={cx('text-lg font-semibold mt-4 mb-1', heading(theme))}>Love</h3>
        <p className={cx('leading-relaxed', muted(theme))}>{sign.love}</p>
        <h3 className={cx('text-lg font-semibold mt-4 mb-1', heading(theme))}>Health</h3>
        <p className={cx('leading-relaxed', muted(theme))}>{sign.health}</p>
      </section>

      <nav aria-label="Other zodiac signs" className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Today’s horoscope for the other 11 signs</h2>
        <ul className="flex flex-wrap gap-2.5">
          {otherSigns.map((r) => (
            <li key={r.id}>
              <a
                className="inline-block rounded-full border border-[#C9A050]/60 px-3.5 py-1.5 text-sm text-[#C9A050] hover:bg-[#C9A050]/10"
                href={zodiacPath(r.id)}
              >
                {r.symbol} {r.name} horoscope today
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Astrology tools" className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Go deeper with your chart</h2>
        <ul className={cx('list-disc pl-6 space-y-1', muted(theme))}>
          <li><a className="underline text-[#C9A050]" href="/free-kundli">Free Kundli online</a> – find your Moon sign (Rashi), which Vedic horoscopes are based on.</li>
          <li><a className="underline text-[#C9A050]" href="/kundli-matching">Free Kundli matching</a> – compare two charts for marriage.</li>
          <li><a className="underline text-[#C9A050]" href="/marriage-horoscope">Free marriage horoscope</a> – inspect 7th-house and Venus indicators.</li>
          <li><a className="underline text-[#C9A050]" href="/panjika">Today’s Panjika</a> – Tithi and auspicious timings.</li>
        </ul>
      </nav>

      <ConsultCta heading={`Personal guidance for ${sign.name}`} text="A daily sign horoscope is general. An astrologer can read your own chart and current planetary period." theme={theme} />
      <Disclaimer theme={theme} />
    </article>
  );
};
