import React, { useState } from 'react';
import { api, ApiError } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { BirthFields, emptyPerson, PersonInput, validatePerson } from './BirthFields';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/**
 * Birth chart tool. Uses the Swiss-Ephemeris backend only (/birth-chart/generate).
 * The browser-side approximation in astroEngine.calculateVedicChart is never used.
 */
interface ChartPlanet {
  id?: string; name: string; signName?: string; signSanskrit?: string; degree?: number; house?: number;
  isRetrograde?: boolean; nakshatra?: string; pada?: number; dignity?: string;
}
interface ChartData {
  ascendant: { signName?: string; signSanskrit?: string; degree?: number; nakshatra?: string };
  planets: ChartPlanet[];
}

function parseChart(data: any): ChartData | null {
  if (!data || !Array.isArray(data.planets) || !data.ascendant || !data.houses) return null;
  const planets: ChartPlanet[] = data.planets.filter((p: any) => p && typeof p.name === 'string' && typeof p.signName === 'string');
  if (planets.length < 7) return null;
  return { ascendant: data.ascendant, planets };
}

const deg = (d?: number) => (typeof d === 'number' && Number.isFinite(d) ? `${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, '0')}′` : '–');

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
    try {
      const data = await api.post<any>(API_ENDPOINTS.BIRTH_CHART.GENERATE, {
        id: 'public-birth-chart',
        fullName: p.name || 'Guest',
        gender: p.gender,
        birthDate: p.date,
        birthTime: p.time,
        birthPlace: p.place,
        latitude: p.latitude,
        longitude: p.longitude,
        timezone: p.timezone,
        focusAreas: [],
        notes: '',
        createdAt: new Date().toISOString(),
        isPremium: false,
        horoscopeSystem: 'vedic',
      });
      const parsed = parseChart(data);
      if (!parsed) setFailure('The calculation service returned an incomplete chart. Please try again later. No estimated chart is shown.');
      else setChart(parsed);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setFailure('The chart service asked for a signed-in account. Please log in from the home page and open your Kundli dashboard.');
      } else {
        setFailure('The astrology calculation service is unreachable right now. Please try again later.');
      }
    } finally { setLoading(false); }
  };

  const moon = chart?.planets.find((x) => (x.id || x.name).toLowerCase() === 'moon');
  const sun = chart?.planets.find((x) => (x.id || x.name).toLowerCase() === 'sun');

  return (
    <section aria-labelledby="tool-heading" className={cx('rounded-2xl border p-4 sm:p-6 mb-10', panel(theme))}>
      <h2 id="tool-heading" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>Generate your birth chart</h2>
      <form onSubmit={submit} noValidate className="space-y-6">
        <BirthFields idPrefix="bc" legend="Birth details" value={p} onChange={setP} theme={theme} />
        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 list-disc pl-6">
            {errors.map((er) => <li key={er}>{er}</li>)}
          </ul>
        )}
        <button type="submit" disabled={loading} className={goldButton}>{loading ? 'Calculating…' : 'Generate birth chart'}</button>
        <p className={cx('text-xs', muted(theme))}>
          Birth details are sent to our calculation server only to compute this chart. See the <a className="underline" href="/privacy-policy">Privacy Policy</a>.
          Place search uses OpenStreetMap Nominatim.
        </p>
      </form>

      {failure && <p role="alert" className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500">{failure}</p>}

      {chart && (
        <div className="mt-8" aria-live="polite">
          <h3 className={cx('text-xl font-serif font-bold mb-3', heading(theme))}>Your Vedic birth chart</h3>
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
          <p className={cx('text-sm mt-4', muted(theme))}>
            The table gives sidereal positions. To see how a chart is used, read <a className="underline text-[#C9A050]" href="/kundli-matching">Kundli matching</a> or{' '}
            <a className="underline text-[#C9A050]" href="/blogs">our astrology guides</a>.
          </p>
        </div>
      )}
    </section>
  );
};
