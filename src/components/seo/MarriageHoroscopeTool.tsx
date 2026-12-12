import React, { useState } from 'react';
import { BirthFields, emptyPerson, PersonInput, validatePerson } from './BirthFields';
import { requestChart, SIGNS, signIndex, planetOf, type ChartData } from './chartApi';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/**
 * Marriage horoscope: every value shown is read from, or deterministically
 * derived from, the backend chart (sign order and sign lords are fixed by
 * tradition). No marriage date or score is invented.
 */
const ord = (n: number) => { const sx = ['th', 'st', 'nd', 'rd']; const v = n % 100; return n + (sx[(v - 20) % 10] || sx[v] || sx[0]); };
const MANGLIK_HOUSES = [1, 4, 7, 8, 12];

interface Facts {
  lagna: string; seventhSign: string; seventhSanskrit: string; seventhLord: string;
  lordPlacement?: string; occupants: string[]; venus?: string; jupiter?: string;
  marsHouse?: number; marsFromMoon?: number;
}

function derive(chart: ChartData): Facts | null {
  const li = signIndex(chart.ascendant.signName);
  if (li < 0) return null;
  const si = (li + 6) % 12;
  const seventh = SIGNS[si];
  const place = (name: string) => {
    const pl = planetOf(chart, name);
    return pl ? `${pl.signName}${pl.house ? `, ${ord(pl.house)} house` : ''}${pl.isRetrograde ? ' (retrograde)' : ''}` : undefined;
  };
  const occupants = chart.planets.filter((p) => p.house === 7).map((p) => p.name);
  const mars = planetOf(chart, 'Mars'); const moon = planetOf(chart, 'Moon');
  const mi = signIndex(mars?.signName); const moi = signIndex(moon?.signName);
  return {
    lagna: chart.ascendant.signName || '–',
    seventhSign: seventh.name, seventhSanskrit: seventh.sanskrit, seventhLord: seventh.lord,
    lordPlacement: place(seventh.lord), occupants,
    venus: place('Venus'), jupiter: place('Jupiter'),
    marsHouse: typeof mars?.house === 'number' ? mars.house : undefined,
    marsFromMoon: mi >= 0 && moi >= 0 ? ((mi - moi + 12) % 12) + 1 : undefined,
  };
}

export const MarriageHoroscopeTool: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [p, setP] = useState<PersonInput>(emptyPerson('male'));
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');
  const [facts, setFacts] = useState<Facts | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validatePerson(p, 'Birth details');
    setErrors(errs); setFailure(''); setFacts(null);
    if (errs.length) return;
    setLoading(true);
    const res = await requestChart(p);
    if ('error' in res) setFailure(res.error);
    else {
      const f = derive(res.chart);
      if (f) setFacts(f); else setFailure('The chart did not include a usable ascendant, so the 7th house cannot be determined. No estimate is shown.');
    }
    setLoading(false);
  };

  const manglikLine = (h?: number) => (h === undefined ? undefined
    : MANGLIK_HOUSES.includes(h) ? `Mars is in the ${ord(h)} house from the Lagna, one of the houses (1, 4, 7, 8, 12) commonly used to identify Manglik dosha.`
      : h === 2 ? 'Mars is in the 2nd house from the Lagna, which only some traditions count for Manglik dosha.'
        : `Mars is in the ${ord(h)} house from the Lagna, which is not among the houses commonly used to identify Manglik dosha.`);

  return (
    <section aria-labelledby="tool-heading" className={cx('rounded-2xl border p-4 sm:p-6 mb-10', panel(theme))}>
      <h2 id="tool-heading" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>Enter your birth details</h2>
      <form onSubmit={submit} noValidate className="space-y-6">
        <BirthFields idPrefix="mh" legend="Birth details" value={p} onChange={setP} theme={theme} />
        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 list-disc pl-6">
            {errors.map((er) => <li key={er}>{er}</li>)}
          </ul>
        )}
        <button type="submit" disabled={loading} className={goldButton}>{loading ? 'Calculating…' : 'Show marriage chart'}</button>
        <p className={cx('text-xs', muted(theme))}>
          Birth details are sent to our calculation server only to compute this chart. See the <a className="underline" href="/privacy-policy">Privacy Policy</a>.
          Place search uses OpenStreetMap Nominatim.
        </p>
      </form>

      {failure && <p role="alert" className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500">{failure}</p>}

      {facts && (
        <div className="mt-8" aria-live="polite">
          <h3 className={cx('text-xl font-serif font-bold mb-3', heading(theme))}>Marriage factors in your chart</h3>
          <dl className="grid gap-3 sm:grid-cols-2 mb-4">
            {([
              ['Lagna (ascendant)', facts.lagna],
              ['7th house sign', `${facts.seventhSign} (${facts.seventhSanskrit})`],
              ['7th house lord', `${facts.seventhLord}${facts.lordPlacement ? ` in ${facts.lordPlacement}` : ''}`],
              ['Planets in the 7th house', facts.occupants.length ? facts.occupants.join(', ') : 'None'],
              ['Venus (love and marriage)', facts.venus || 'Not returned'],
              ['Jupiter (blessings in marriage)', facts.jupiter || 'Not returned'],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className={cx('rounded-xl border p-4', panel(theme))}>
                <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>{k}</dt>
                <dd className="text-lg font-semibold text-[#C9A050]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className={cx('rounded-xl border p-4 mb-4', panel(theme))}>
            <h4 className={cx('font-semibold mb-1', heading(theme))}>Mars and Manglik indication</h4>
            <p className={cx('text-sm', muted(theme))}>{manglikLine(facts.marsHouse) || 'Mars position was not returned for this chart.'}</p>
            {facts.marsFromMoon !== undefined && <p className={cx('text-sm mt-1', muted(theme))}>Counted from the Moon, Mars is in the {ord(facts.marsFromMoon)} house.</p>}
            <p className={cx('text-xs mt-2', muted(theme))}>This is an indication only. Cancellation rules and the partner’s chart decide whether the dosha matters. Use <a className="underline text-[#C9A050]" href="/kundli-matching">Kundli matching</a> for both charts.</p>
          </div>
          <p className={cx('text-sm', muted(theme))}>
            Marriage timing depends on the dasha of the 7th lord, Venus and Jupiter plus transits, and is not predicted here. To discuss timing, speak with a{' '}
            <a className="underline text-[#C9A050]" href="/marriage-astrologer">marriage astrologer</a>, or view your full <a className="underline text-[#C9A050]" href="/free-kundli">Kundli</a>.
          </p>
        </div>
      )}
    </section>
  );
};
