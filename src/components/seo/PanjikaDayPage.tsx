import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { PANJIKA_PAGE, PANJIKA_TERMS } from '../../seo/content';
import PanjikaCalendarView from '../PanjikaCalendarView';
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

const BN_LABELS: Record<string, string> = {
  Tithi: 'তিথি',
  Nakshatra: 'নক্ষত্র',
  Yoga: 'যোগ',
  Karana: 'করণ',
  'Moon sign (Rashi)': 'চন্দ্র রাশি',
  'Ritu (season)': 'ঋতু',
  Sunrise: 'সূর্যোদয়',
  Sunset: 'সূর্যাস্ত',
  Moonrise: 'চন্দ্রোদয়',
  Moonset: 'চন্দ্রাস্ত',
};

const BN_TERMS: { term: string; text: string }[] = [
  { term: 'তিথি (Tithi)', text: 'সূর্য ও চন্দ্রের কৌণিক দূরত্বের ওপর ভিত্তি করে চান্দ্র মাসের ৩০টি দিনের একটি।' },
  { term: 'নক্ষত্র (Nakshatra)', text: 'রাশিচক্রের ২৭টি নক্ষত্রমণ্ডলীর মধ্যে যে নক্ষত্রে চন্দ্র অবস্থান করে।' },
  { term: 'যোগ (Yoga)', text: 'সূর্য ও চন্দ্রের সম্মিলিত দ্রাঘিমাংশের ভিত্তিতে গণনাকৃত ২৭টি যোগ।' },
  { term: 'করণ (Karana)', text: 'একটি তিথির অর্ধাংশ; শুভ ও দৈনন্দিন কাজের সময় নির্ধারণে ব্যবহৃত হয়।' },
  { term: 'রাহুকাল (Rahu Kaal)', text: 'প্রতিদিন প্রায় ৯০ মিনিটের অশুভ সময়, যেখানে নতুন শুভ কাজ শুরু করা এড়িয়ে চলা হয়।' },
  { term: 'অভিজিৎ মুহূর্ত (Abhijit Muhurat)', text: 'মধ্যাহ্নের কাছাকাছি অত্যন্ত শুভ সময়, যেকোনো ভালো কাজের জন্য অনুকূল।' },
];

export const PanjikaDayPage: React.FC<{ date: string; theme: Theme; onStatus?: (ok: boolean) => void; isToday?: boolean }> = ({ date, theme, onStatus, isToday = false }) => {
  const [cityName, setCityName] = useState<string>(() => {
    try { return localStorage.getItem('aj_panjika_city') || 'Kolkata'; } catch { return 'Kolkata'; }
  });
  const [lang, setLang] = useState<'en' | 'bn'>('en');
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
  const weekDates = [-3, -2, -1, 0, 1, 2, 3].map((offset) => addDays(date, offset)).filter(isValidPanjikaDate);
  const isBn = lang === 'bn';

  const rows: [string, string | undefined][] = d ? [
    ['Tithi', d.tithi ? `${d.tithi}${d.paksha ? ` (${d.paksha} Paksha)` : ''}` : undefined],
    ['Nakshatra', d.nakshatra], ['Yoga', d.yoga], ['Karana', d.karana], ['Moon sign (Rashi)', d.rashi], ['Ritu (season)', d.ritu],
    ['Sunrise', d.sunrise], ['Sunset', d.sunset], ['Moonrise', d.moonrise], ['Moonset', d.moonset],
  ] : [];

  return (
    <article>
      <Breadcrumbs theme={theme} crumbs={isToday ? [{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }] : [{ name: 'Home', path: '/' }, { name: 'Panjika', path: '/panjika' }, { name: long, path: `/panjika/${date}` }]} />
      <h1 className={cx('text-3xl sm:text-4xl font-serif font-bold mb-2', heading(theme))}>
        {isToday
          ? <>{isBn ? 'আজকের পঞ্জিকা' : PANJIKA_PAGE.h1} – <time dateTime={date}>{long}</time></>
          : <>{isBn ? 'পঞ্জিকা' : 'Panjika for'} <time dateTime={date}>{long}</time></>}
      </h1>
      {isToday && (
        <p className={cx('mb-3 leading-relaxed max-w-3xl', muted(theme))}>
          {isBn
            ? 'আজকের পঞ্জিকা (বাংলা পঞ্জিকা) – তিথি, নক্ষত্র, যোগ, করণ, সূর্যোদয়, সূর্যাস্ত, অভিজিৎ শুভ মুহূর্ত এবং রাহুকালের সঠিক সময় দেখুন।'
            : PANJIKA_PAGE.intro}
        </p>
      )}
      <p className={cx('mb-4', muted(theme))}>
        {isBn
          ? <>আপনার নির্বাচিত শহরের জন্য <time dateTime={date}>{long}</time> তারিখের তিথি, নক্ষত্র, সূর্যোদয়, সূর্যাস্ত ও শুভ মুহূর্ত।</>
          : <>Tithi, Nakshatra, sunrise, sunset and auspicious timings for <time dateTime={date}>{long}</time>, calculated for the selected city.</>}
      </p>

      <div className="flex flex-wrap items-end gap-4 mb-5">
        <div>
          <label htmlFor="pj-city" className={cx('block text-sm font-semibold mb-1', muted(theme))}>
            {isBn ? 'শহর (Location)' : 'Location'}
          </label>
          <select id="pj-city" className={cx(inputCls(theme), 'min-w-[12rem]')} value={city.name}
            onChange={(e) => { setCityName(e.target.value); try { localStorage.setItem('aj_panjika_city', e.target.value); } catch { /* ignore */ } }}>
            {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <span className={cx('block text-sm font-semibold mb-1', muted(theme))}>Language / ভাষা</span>
          <div className="inline-flex rounded-lg border border-[#C9A050]/40 overflow-hidden" role="group" aria-label="Panjika language">
            <button type="button" onClick={() => setLang('en')}
              className={cx('px-3 py-2 text-sm font-semibold cursor-pointer', !isBn ? 'bg-[#C9A050] text-[#0D0D0F]' : muted(theme))}>
              English
            </button>
            <button type="button" onClick={() => setLang('bn')}
              className={cx('px-3 py-2 text-sm font-semibold cursor-pointer', isBn ? 'bg-[#C9A050] text-[#0D0D0F]' : muted(theme))}>
              বাংলা (Bengali)
            </button>
          </div>
        </div>
        <nav aria-label="Adjacent days" className="flex flex-wrap gap-3 text-sm pb-2">
          {isValidPanjikaDate(prev) && <a className="underline text-[#C9A050]" href={`/panjika/${prev}`}>← {formatLongDate(prev)}</a>}
          {isToday && isValidPanjikaDate(date) && <a className="underline text-[#C9A050]" href={`/panjika/${date}`}>{long} permalink</a>}
          {isValidPanjikaDate(next) && <a className="underline text-[#C9A050]" href={`/panjika/${next}`}>{formatLongDate(next)} →</a>}
        </nav>
      </div>

      <nav aria-label="Daily Panjika dates" className="mb-6">
        <p className={cx('text-xs font-semibold uppercase tracking-wider mb-2', muted(theme))}>
          {isBn ? 'তারিখ অনুযায়ী পঞ্জিকা দেখুন' : 'Browse Panjika by date'}
        </p>
        <ul className="flex flex-wrap gap-2 text-xs">
          {weekDates.map((iso) => (
            <li key={iso}>
              <a
                href={`/panjika/${iso}`}
                className={cx(
                  'inline-block rounded-full border px-3 py-1 transition-colors',
                  iso === date
                    ? 'border-[#C9A050] bg-[#C9A050]/15 text-[#C9A050] font-semibold'
                    : 'border-[#C9A050]/40 text-[#C9A050] hover:bg-[#C9A050]/10',
                )}
              >
                {iso}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="pj-data" className={cx('rounded-2xl border p-5 mb-8', panel(theme))}>
        <h2 id="pj-data" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>
          {isBn ? `${city.name}-এর পঞ্জিকা বিবরণ` : `Panchang details for ${city.name}`}
        </h2>
        {state.status === 'loading' && <p role="status" className={muted(theme)}>{isBn ? 'পঞ্জিকা লোড হচ্ছে…' : 'Loading Panjika…'}</p>}
        {state.status === 'error' && (
          <p role="status" className={muted(theme)}>
            {isBn
              ? 'এই তারিখের পঞ্জিকা তথ্য এই মুহূর্তে পাওয়া যাচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন অথবা নিচের ক্যালেন্ডারটি দেখুন।'
              : 'The Panjika for this date could not be calculated right now, so none is shown. Please try again later or use the Panjika calendar below.'}
          </p>
        )}
        {d && (
          <>
            <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-dashed border-[#C9A050]/20 py-1">
                  <dt className={muted(theme)}>{isBn ? (BN_LABELS[k] || k) : k}</dt><dd className="font-semibold text-right">{v}</dd>
                </div>
              ))}
            </dl>
            {derived && (
              <div className="mt-5">
                <h3 className={cx('text-lg font-semibold mb-2', heading(theme))}>
                  {isBn ? 'শুভ মুহূর্ত ও অশুভ সময়' : 'Shubh Muhurat and inauspicious timings'}
                </h3>
                <ul className={cx('space-y-1', muted(theme))}>
                  <li><strong>{isBn ? 'শুভ মুহূর্ত – অভিজিৎ মুহূর্ত:' : 'Shubh Muhurat – Abhijit Muhurat:'}</strong> {derived.abhijit}</li>
                  <li><strong>{isBn ? 'রাহুকাল (বর্জনীয়):' : 'Rahu Kaal (traditionally avoided):'}</strong> {derived.rahu}</li>
                </ul>
                <p className={cx('text-xs mt-2', muted(theme))}>
                  {isBn
                    ? 'সূর্যোদয় ও সূর্যাস্তের সময় থেকে প্রচলিত নিয়ম অনুযায়ী রাহুকাল ও অভিজিৎ মুহূর্ত নির্ণয় করা হয়েছে।'
                    : 'Rahu Kaal and Abhijit Muhurat are derived from the sunrise and sunset above using the standard weekday formula.'}
                </p>
              </div>
            )}
            {Array.isArray(d.festivals) && d.festivals.length > 0 && (
              <div className="mt-5">
                <h3 className={cx('text-lg font-semibold mb-2', heading(theme))}>
                  {isBn ? 'উৎসব ও ব্রত' : 'Festivals and observances'}
                </h3>
                <ul className={cx('list-disc pl-6', muted(theme))}>{d.festivals.map((f: string) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
          </>
        )}
      </section>

      <section className="mb-8" aria-labelledby="pj-cal">
        <h2 id="pj-cal" className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>
          {isBn ? 'পঞ্জিকা ক্যালেন্ডার – অন্যান্য তারিখ' : 'Panjika calendar – other dates'}
        </h2>
        <p className={cx('mb-4 text-sm', muted(theme))}>
          {isBn ? 'বাংলা, হিন্দি ও ইংরেজি পঞ্জিকার সম্পূর্ণ বিবরণ দেখতে যেকোনো তারিখে ক্লিক করুন।' : 'Open any day in the calendar to see its full Panjika, festivals and Bengali and Hindu calendar dates.'}
        </p>
        <PanjikaCalendarView theme={theme} />
      </section>

      <section className="mb-8">
        <h2 className={cx('text-2xl font-serif font-bold mb-3', heading(theme))}>
          {isBn ? 'পঞ্জিকার মূল পরিভাষা' : 'Panjika terms explained'}
        </h2>
        <dl className="space-y-3">
          {(isBn ? BN_TERMS : PANJIKA_TERMS).map((t) => (
            <div key={t.term}><dt className="font-semibold text-[#C9A050]">{t.term}</dt><dd className={muted(theme)}>{t.text}</dd></div>
          ))}
        </dl>
        <p className={cx('mt-3 text-sm', muted(theme))}>
          {isBn ? 'সব সময় নির্বাচিত শহরের স্থানীয় সময় অনুযায়ী প্রদর্শিত।' : 'Times depend on the location and are shown in local time. Select your nearest city above.'}
        </p>
      </section>

      <ConsultCta heading="Choosing an auspicious date?" text="An astrologer can check a muhurat against your own chart, not only the day’s Panchang." theme={theme} />
      <Disclaimer theme={theme} />
    </article>
  );
};
