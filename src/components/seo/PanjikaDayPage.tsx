import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { PANJIKA_TERMS, PANJIKA_LABELS, type PanjikaLang } from '../../seo/content';
import { panjikaNearbyDates } from '../../seo/staticHtml';
import { formatLongDate, isValidPanjikaDate } from '../../seo/routes';
import { Breadcrumbs, cx, ConsultCta, Disclaimer, heading, inputCls, muted, panel, Theme } from './ui';

const CITIES = [
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
  { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { name: 'Hyderabad', lat: 17.385, lon: 78.4867 },
  { name: 'Guwahati', lat: 26.1445, lon: 91.7362 },
  { name: 'Patna', lat: 25.5941, lon: 85.1376 },
];

/** "06:12 AM" | "6:12am" | "18:05" | "06:12:30" -> minutes after midnight, or null. */
function parseClock(s: unknown): number | null {
  if (typeof s !== 'string') return null;
  const m = /(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?/.exec(s);
  if (!m) return null;
  let h = parseInt(m[1], 10); const min = parseInt(m[2], 10);
  if (min > 59 || h > 23) return null;
  if (m[3]) { const pm = m[3].toLowerCase() === 'pm'; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
  return h * 60 + min;
}
function fmt(mins: number): string {
  const t = Math.round(mins);
  const h24 = Math.floor(t / 60) % 24; const m = t % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM'; const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`;
}
/** Standard, deterministic derivations from local sunrise and sunset. */
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3]; // Sunday..Saturday
function derivedTimings(iso: string, sunrise: unknown, sunset: unknown) {
  const sr = parseClock(sunrise); const ss = parseClock(sunset);
  if (sr === null || ss === null || ss <= sr) return null;
  const day = ss - sr;
  const dow = new Date(`${iso}T00:00:00Z`).getUTCDay();
  const seg = RAHU_SEGMENT[dow];
  const rs = sr + ((seg - 1) * day) / 8;
  const muh = day / 15;
  return {
    rahu: `${fmt(rs)} – ${fmt(rs + day / 8)}`,
    abhijit: `${fmt(sr + 7 * muh)} – ${fmt(sr + 8 * muh)}`,
  };
}

const addDays = (iso: string, n: number) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: any };

export const PanjikaDayPage: React.FC<{ date: string; theme: Theme; onStatus?: (ok: boolean) => void; isToday?: boolean; lang?: PanjikaLang }> = ({ date, theme, onStatus, isToday = false, lang = 'en' }) => {
  const L = PANJIKA_LABELS[lang];
  const [cityName, setCityName] = useState<string>(() => {
    try { return localStorage.getItem('aj_panjika_city') || 'Kolkata'; } catch { return 'Kolkata'; }
  });
  const city = CITIES.find((c) => c.name === cityName) || CITIES[0];
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    api.post<any>(API_ENDPOINTS.CALENDAR.FULL_PANJIKA, { date, lat: city.lat, lon: city.lon })
      .then((res) => {
        const data = res && typeof res === 'object' && 'data' in res && res.data && !res.tithi ? res.data : res;
        const ok = data && typeof data.tithi === 'string' && typeof data.nakshatra === 'string';
        if (!live) return;
        setState(ok ? { status: 'ok', data } : { status: 'error' });
        onStatus?.(Boolean(ok));
      })
      .catch(() => { if (live) { setState({ status: 'error' }); onStatus?.(false); } });
    return () => { live = false; };
  }, [date, city.lat, city.lon]);

  const long = formatLongDate(date);
  const d = state.status === 'ok' ? state.data : null;
  const derived = d ? derivedTimings(date, d.sunrise, d.sunset) : null;
  const prev = addDays(date, -1); const next = addDays(date, 1);

  const rows: [string, string | undefined][] = d ? [
    [L.tithi, d.tithi ? `${d.tithi}${d.paksha ? ` (${d.paksha} Paksha)` : ''}` : undefined],
    [L.nakshatra, d.nakshatra], [L.yoga, d.yoga], [L.karana, d.karana], [L.rashi, d.rashi], [L.ritu, d.ritu],
    [L.sunrise, d.sunrise], [L.sunset, d.sunset], [L.moonrise, d.moonrise], [L.moonset, d.moonset],
  ] : [];

  return (
    <article>
      <Breadcrumbs theme={theme} crumbs={isToday ? [{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }] : [{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }, { name: long, path: `/panjika/${date}` }]} />
      <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-2', heading(theme))}>{isToday ? `Today’s Panjika – ${long}` : `Panjika for ${long}`}</h1>
      <p className={cx('mb-4', muted(theme))}>Tithi, Nakshatra, sunrise, sunset and auspicious timings for <time dateTime={date}>{long}</time>, calculated for the selected city.</p>

      <div className="flex flex-wrap items-end gap-4 mb-6">
        <div>
          <label htmlFor="pj-city" className={cx('block text-sm font-semibold mb-1', muted(theme))}>Location</label>
          <select id="pj-city" className={cx(inputCls(theme), 'min-w-[12rem]')} value={city.name}
            onChange={(e) => { setCityName(e.target.value); try { localStorage.setItem('aj_panjika_city', e.target.value); } catch { /* ignore */ } }}>
            {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <nav aria-label="Adjacent days" className="flex gap-3 text-sm">
          {isValidPanjikaDate(prev) && <a className="underline text-[#C9A050]" href={`/panjika/${prev}`}>← {formatLongDate(prev)}</a>}
          {isValidPanjikaDate(next) && <a className="underline text-[#C9A050]" href={`/panjika/${next}`}>{formatLongDate(next)} →</a>}
        </nav>
      </div>

      <section aria-labelledby="pj-data" className={cx('rounded-2xl border p-5 mb-8', panel(theme))}>
        <h2 id="pj-data" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Panchang details for {city.name}</h2>
        {state.status === 'loading' && <p role="status" className={muted(theme)}>Loading Panjika…</p>}
        {state.status === 'error' && (
          <p role="status" className={muted(theme)}>
            The Panjika for this date could not be calculated right now, so none is shown. Please try again later or try another date below.
          </p>
        )}
        {d && (
          <>
            <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-dashed border-[#C9A050]/20 py-1">
                  <dt className={muted(theme)}>{k}</dt><dd className="font-semibold text-right">{v}</dd>
                </div>
              ))}
            </dl>
            {derived && (
              <div className="mt-5">
                <h3 className={cx('text-lg font-semibold mb-2', heading(theme))}>Shubh Muhurat and inauspicious timings</h3>
                <ul className={cx('space-y-1', muted(theme))}>
                  <li><strong>{L.muhurat} – {L.abhijit}:</strong> {derived.abhijit}</li>
                  <li><strong>{L.rahu} (traditionally avoided):</strong> {derived.rahu}</li>
                </ul>
                <p className={cx('text-xs mt-2', muted(theme))}>Rahu Kaal and Abhijit Muhurat are derived from the sunrise and sunset above using the standard weekday formula.</p>
              </div>
            )}
            {Array.isArray(d.festivals) && d.festivals.length > 0 && (
              <div className="mt-5">
                <h3 className={cx('text-lg font-semibold mb-2', heading(theme))}>Festivals and observances</h3>
                <ul className={cx('list-disc pl-6', muted(theme))}>{d.festivals.map((f: string) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
          </>
        )}
      </section>

      <nav aria-label="Panjika by date" className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>{isToday ? 'Panjika for nearby dates' : 'More dates'}</h2>
        <ul className="flex flex-wrap gap-2">
          {panjikaNearbyDates(date).filter(isValidPanjikaDate).map((d) => (
            <li key={d}><a aria-current={d === date ? 'page' : undefined} className={cx('inline-block rounded-full border px-3 py-1 text-sm', d === date ? 'bg-[#C9A050] text-[#0D0D0F] border-[#C9A050]' : 'border-[#C9A050]/50 text-[#C9A050] hover:bg-[#C9A050]/10')} href={`/panjika/${d}`}>{formatLongDate(d)}</a></li>
          ))}
        </ul>
      </nav>

      <section className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>Panjika terms explained</h2>
        <dl className="space-y-3">
          {PANJIKA_TERMS.map((t) => (
            <div key={t.term}><dt className="font-semibold text-[#C9A050]">{t.term}</dt><dd className={muted(theme)}>{t.text}</dd></div>
          ))}
        </dl>
        <p className={cx('mt-3 text-sm', muted(theme))}>Times depend on the location and are shown in local time. Select your nearest city above.</p>
      </section>

      <ConsultCta heading="Choosing an auspicious date?" text="An astrologer can check a muhurat against your own chart, not only the day’s Panchang." theme={theme} />
      <Disclaimer theme={theme} />
    </article>
  );
};
