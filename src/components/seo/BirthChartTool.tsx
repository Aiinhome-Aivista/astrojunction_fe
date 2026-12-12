import React, { useState } from 'react';
import { BirthFields, emptyPerson, PersonInput, validatePerson } from './BirthFields';
import { requestChart, deg, type ChartData } from './chartApi';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/** Free Kundli tool: Swiss-Ephemeris backend only (see chartApi.ts). */
export const BirthChartTool: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [p, setP] = useState<PersonInput>(emptyPerson('male'));
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');
  const [chart, setChart] = useState<ChartData | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validatePerson(p, 'Birth details');
    setErrors(errs); setFailure(''); setChart(null);
    if (errs.length) return;
    setLoading(true);
    const res = await requestChart(p);
    if ('error' in res) setFailure(res.error); else setChart(res.chart);
    setLoading(false);
  };

  const moon = chart?.planets.find((x) => (x.id || x.name).toLowerCase() === 'moon');
  const sun = chart?.planets.find((x) => (x.id || x.name).toLowerCase() === 'sun');

  return (
    <section aria-labelledby="tool-heading" className={cx('rounded-2xl border p-4 sm:p-6 mb-10', panel(theme))}>
      <h2 id="tool-heading" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>Enter your birth details</h2>
      <form onSubmit={submit} noValidate className="space-y-6">
        <BirthFields idPrefix="bc" legend="Birth details" value={p} onChange={setP} theme={theme} />
        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 list-disc pl-6">
            {errors.map((er) => <li key={er}>{er}</li>)}
          </ul>
        )}
        <button type="submit" disabled={loading} className={goldButton}>{loading ? 'Calculating…' : 'Generate Kundli'}</button>
        <p className={cx('text-xs', muted(theme))}>
          Birth details are sent to our calculation server only to compute this chart. See the <a className="underline" href="/privacy-policy">Privacy Policy</a>.
          Place search uses OpenStreetMap Nominatim.
        </p>
      </form>

      {failure && <p role="alert" className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500">{failure}</p>}

      {chart && (
        <div className="mt-8" aria-live="polite">
          <h3 className={cx('text-xl font-serif font-bold mb-3', heading(theme))}>Your Janam Kundli</h3>
          <dl className="grid gap-3 sm:grid-cols-3 mb-6">
            {[
              ['Lagna (ascendant)', `${chart.ascendant.signName || '–'}${chart.ascendant.signSanskrit ? ` (${chart.ascendant.signSanskrit})` : ''} ${deg(chart.ascendant.degree)}`],
              ['Moon sign (Rashi)', moon ? `${moon.signName}${moon.signSanskrit ? ` (${moon.signSanskrit})` : ''}` : '–'],
              ['Birth nakshatra', moon?.nakshatra ? `${moon.nakshatra}${moon.pada ? `, pada ${moon.pada}` : ''}` : (chart.ascendant.nakshatra || '–')],
            ].map(([k, v]) => (
              <div key={k} className={cx('rounded-xl border p-4', panel(theme))}>
                <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>{k}</dt>
                <dd className="text-lg font-semibold text-[#C9A050]">{v}</dd>
              </div>
            ))}
          </dl>
          {sun && <p className={cx('mb-4 text-sm', muted(theme))}>Vedic Sun sign: {sun.signName}{sun.signSanskrit ? ` (${sun.signSanskrit})` : ''}.</p>}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">Planet positions</caption>
              <thead>
                <tr className={cx('text-left border-b', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-200')}>
                  <th scope="col" className="py-2 pr-3">Planet</th><th scope="col" className="py-2 pr-3">Sign</th>
                  <th scope="col" className="py-2 pr-3">Degree</th><th scope="col" className="py-2 pr-3">House</th>
                  <th scope="col" className="py-2 pr-3">Nakshatra</th><th scope="col" className="py-2">Motion</th>
                </tr>
              </thead>
              <tbody>
                {chart.planets.map((pl) => (
                  <tr key={pl.name} className={cx('border-b', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-100')}>
                    <th scope="row" className="py-2 pr-3 text-left font-semibold">{pl.name}</th>
                    <td className="py-2 pr-3">{pl.signName}</td>
                    <td className="py-2 pr-3">{deg(pl.degree)}</td>
                    <td className="py-2 pr-3">{pl.house ?? '–'}</td>
                    <td className="py-2 pr-3">{pl.nakshatra || '–'}{pl.pada ? ` (${pl.pada})` : ''}</td>
                    <td className="py-2">{pl.isRetrograde ? 'Retrograde (R)' : 'Direct'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {chart.dashas.length > 0 && (
            <div className="mt-8">
              <h3 className={cx('text-xl font-serif font-bold mb-3', heading(theme))}>Vimshottari dasha periods</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <caption className="sr-only">Vimshottari Mahadasha periods</caption>
                  <thead><tr className={cx('text-left border-b', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-200')}>
                    <th scope="col" className="py-2 pr-3">Mahadasha</th><th scope="col" className="py-2 pr-3">From</th><th scope="col" className="py-2">To</th>
                  </tr></thead>
                  <tbody>
                    {chart.dashas.map((d) => {
                      const now = new Date().toISOString().slice(0, 10);
                      const current = d.startDate.slice(0, 10) <= now && now < d.endDate.slice(0, 10);
                      return (
                        <tr key={d.planet + d.startDate} className={cx('border-b', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-100', current && 'bg-[#C9A050]/10')}>
                          <th scope="row" className="py-2 pr-3 text-left font-semibold">{d.planet}{d.sanskrit ? ` (${d.sanskrit})` : ''}{current ? ' – running now' : ''}</th>
                          <td className="py-2 pr-3">{d.startDate.slice(0, 10)}</td><td className="py-2">{d.endDate.slice(0, 10)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <p className={cx('text-sm mt-4', muted(theme))}>
            The table gives sidereal positions. To see how a chart is used, read <a className="underline text-[#C9A050]" href="/kundli-matching">Kundli matching</a> or{' '}
            <a className="underline text-[#C9A050]" href="/marriage-horoscope">the marriage horoscope</a>.
          </p>
        </div>
      )}
    </section>
  );
};
