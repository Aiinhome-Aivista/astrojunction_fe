import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { horoscopeCategoryLabel, otherZodiac, traditionalLucky, zodiacPath, type ZodiacProfile } from '../../seo/content';
import { horoscopeCrumbs } from '../../seo/staticHtml';
import { formatLongDate, todayIST } from '../../seo/routes';
import { Breadcrumbs, cx, ConsultCta, Disclaimer, heading, muted, panel, Theme } from './ui';

interface Item { category: string; text: string; lucky_time?: string; remedy?: string; tip_for_the_day?: string }
interface Lucky { number?: string; colour?: string }

const labelFor = horoscopeCategoryLabel;

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; items: Item[]; date: string; lucky: Lucky };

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
        // Daily lucky values are shown only if the API returns them.
        const pick = (...keys: string[]) => {
          for (const src of [data, ...items]) for (const k of keys) { const v = (src as any)?.[k]; if (typeof v === 'string' || typeof v === 'number') return String(v); }
          return undefined;
        };
        const lucky: Lucky = { number: pick('lucky_number', 'luckyNumber'), colour: pick('lucky_colour', 'lucky_color', 'luckyColor', 'luckyColour') };
        setState({ status: 'ok', items, date: start || todayIST(), lucky });
      })
      .catch(() => { if (!ctrl.signal.aborted) setState({ status: 'error' }); });
    return () => ctrl.abort();
  }, [sign.id]);

  const path = zodiacPath(sign.id);
  const others = otherZodiac(sign.id);
  const trad = traditionalLucky(sign);
  const today = todayIST();

  return (
    <article>
      <Breadcrumbs crumbs={horoscopeCrumbs(sign.name, path)} theme={theme} />
      <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-2', heading(theme))}>{sign.name} Horoscope Today – <time dateTime={today}>{formatLongDate(today)}</time></h1>
      <p className={cx('mb-1', muted(theme))}>
        {sign.symbol} {sign.name} ({sign.sanskrit}) · {sign.element} sign · {sign.modality} · Ruled by {sign.ruler}
      </p>
      {state.status === 'ok' && (
        <p className={cx('mb-6 text-sm', muted(theme))}>Horoscope for <time dateTime={state.date}>{formatLongDate(state.date)}</time> · Vedic (sidereal) system</p>
      )}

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
            {state.items.map((it) => (
              <div key={it.category}>
                <h3 className={cx('text-lg font-semibold mb-1 text-[#C9A050]')}>{labelFor(it.category)}</h3>
                <p className={cx('leading-relaxed', muted(theme))}>{it.text}</p>
                {it.lucky_time && <p className={cx('text-sm mt-1', muted(theme))}><strong>Lucky time:</strong> {it.lucky_time}</p>}
                {it.tip_for_the_day && <p className={cx('text-sm mt-1', muted(theme))}><strong>Advice for the day:</strong> {it.tip_for_the_day}</p>}
                {it.remedy && <p className={cx('text-sm mt-1', muted(theme))}><strong>Remedy:</strong> {it.remedy}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="lucky-h" className={cx('rounded-2xl border p-5 mb-8', panel(theme))}>
        <h2 id="lucky-h" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Lucky number and colour for {sign.name}</h2>
        {state.status === 'ok' && (state.lucky.number || state.lucky.colour) && (
          <p className={cx('mb-2', muted(theme))}><strong>Today:</strong> {state.lucky.number ? `lucky number ${state.lucky.number}` : ''}{state.lucky.number && state.lucky.colour ? ' · ' : ''}{state.lucky.colour ? `lucky colour ${state.lucky.colour}` : ''}</p>
        )}
        <p className={muted(theme)}><strong>Traditional association:</strong> number {trad.number}, colour {trad.colour.toLowerCase()} – the classical number and colour of {sign.ruler}, the ruler of {sign.name}. These are fixed associations of the sign, not a prediction for today.</p>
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
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Other zodiac signs</h2>
        <ul className="flex flex-wrap gap-3">
          {others.map((r) => (
            <li key={r.id}><a className="inline-block rounded-full border border-[#C9A050]/60 px-4 py-2 text-[#C9A050] hover:bg-[#C9A050]/10" href={zodiacPath(r.id)}>{r.symbol} {r.name} horoscope today</a></li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Astrology tools" className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Go deeper with your chart</h2>
        <ul className={cx('list-disc pl-6 space-y-1', muted(theme))}>
          <li><a className="underline text-[#C9A050]" href="/free-kundli">Free Kundli</a> – find your Moon sign (Rashi), which Vedic horoscopes are based on.</li>
          <li><a className="underline text-[#C9A050]" href="/kundli-matching">Free Kundli matching</a> – compare two charts for marriage.</li>
          <li><a className="underline text-[#C9A050]" href="/marriage-horoscope">Marriage horoscope</a> – read the 7th house and Venus in your chart.</li>
          <li><a className="underline text-[#C9A050]" href="/panjika">Today’s Panjika</a> – Tithi and Shubh Muhurat.</li>
        </ul>
      </nav>

      <ConsultCta heading={`Personal guidance for ${sign.name}`} text="A daily sign horoscope is general. An astrologer can read your own chart and current planetary period." theme={theme} />
      <Disclaimer theme={theme} />
    </article>
  );
};
