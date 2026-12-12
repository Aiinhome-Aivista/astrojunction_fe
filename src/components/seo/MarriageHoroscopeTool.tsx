import React, { useState } from 'react';
import { api, ApiError } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import { BirthFields, emptyPerson, PersonInput, validatePerson } from './BirthFields';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/**
 * Marriage horoscope tool. Uses the Swiss-Ephemeris backend only (/birth-chart/generate)
 * and extracts 7th-house, Venus, Jupiter, Mars (Manglik) and Moon/Nakshatra indicators
 * without fabricating timing predictions.
 */
interface ChartPlanet {
  id?: string;
  name: string;
  signName?: string;
  signSanskrit?: string;
  degree?: number;
  house?: number;
  isRetrograde?: boolean;
  nakshatra?: string;
  pada?: number;
}

interface ChartData {
  ascendant: { signName?: string; signSanskrit?: string; degree?: number; nakshatra?: string };
  planets: ChartPlanet[];
  houses?: any[];
}

function parseChart(data: any): ChartData | null {
  if (!data || !Array.isArray(data.planets) || !data.ascendant || !data.houses) return null;
  const planets: ChartPlanet[] = data.planets.filter((p: any) => p && typeof p.name === 'string' && typeof p.signName === 'string');
  if (planets.length < 7) return null;
  return { ascendant: data.ascendant, planets, houses: data.houses };
}

const deg = (d?: number) =>
  typeof d === 'number' && Number.isFinite(d) ? `${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, '0')}′` : '–';

const MANGLIK_HOUSES = [1, 4, 7, 8, 12];

export const MarriageHoroscopeTool: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [p, setP] = useState<PersonInput>(emptyPerson('male'));
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');
  const [chart, setChart] = useState<ChartData | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validatePerson(p, 'Birth details');
    setErrors(errs);
    setFailure('');
    setChart(null);
    if (errs.length) return;
    setLoading(true);
    try {
      const data = await api.post<any>(API_ENDPOINTS.BIRTH_CHART.GENERATE, {
        id: 'public-marriage-horoscope',
        fullName: p.name || 'Guest',
        gender: p.gender,
        birthDate: p.date,
        birthTime: p.time,
        birthPlace: p.place,
        latitude: p.latitude,
        longitude: p.longitude,
        timezone: p.timezone,
        focusAreas: ['marriage'],
        notes: '',
        createdAt: new Date().toISOString(),
        isPremium: false,
        horoscopeSystem: 'vedic',
      });
      const parsed = parseChart(data);
      if (!parsed) {
        setFailure('The calculation service returned an incomplete chart. Please try again later. No estimated marriage prediction is shown.');
      } else {
        setChart(parsed);
      }
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setFailure('The birth chart service asked for a signed-in account. Please log in from the home page or consult a marriage astrologer below.');
      } else {
        setFailure('The astrology calculation service is unreachable right now. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const findPlanet = (key: string) => chart?.planets.find((x) => (x.id || x.name).toLowerCase() === key);
  const moon = findPlanet('moon');
  const venus = findPlanet('venus');
  const jupiter = findPlanet('jupiter');
  const mars = findPlanet('mars');
  const seventhHousePlanets = chart?.planets.filter((x) => x.house === 7) || [];
  const seventhHouseObj = Array.isArray(chart?.houses) ? chart?.houses.find((h: any) => h?.houseNumber === 7 || h?.number === 7) : undefined;
  const marsHouse = mars?.house;
  const isManglikFromLagna = typeof marsHouse === 'number' ? MANGLIK_HOUSES.includes(marsHouse) : undefined;

  return (
    <section aria-labelledby="tool-heading" className={cx('rounded-2xl border p-4 sm:p-6 mb-10', panel(theme))}>
      <h2 id="tool-heading" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>
        Check your marriage horoscope chart
      </h2>
      <form onSubmit={submit} noValidate className="space-y-6">
        <BirthFields idPrefix="mh" legend="Your birth details" value={p} onChange={setP} theme={theme} />
        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 list-disc pl-6">
            {errors.map((er) => (
              <li key={er}>{er}</li>
            ))}
          </ul>
        )}
        <button type="submit" disabled={loading} className={goldButton}>
          {loading ? 'Calculating…' : 'Check marriage chart'}
        </button>
        <p className={cx('text-xs', muted(theme))}>
          Birth details are sent to our calculation server only to compute this chart. See the{' '}
          <a className="underline" href="/privacy-policy">Privacy Policy</a>. Place search uses OpenStreetMap Nominatim.
        </p>
      </form>

      {failure && (
        <p role="alert" className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500">
          {failure}
        </p>
      )}

      {chart && (
        <div className="mt-8" aria-live="polite">
          <h3 className={cx('text-xl font-serif font-bold mb-3', heading(theme))}>Key marriage indicators in your chart</h3>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div className={cx('rounded-xl border p-4', panel(theme))}>
              <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>7th House (Kalatra)</dt>
              <dd className="text-base font-semibold text-[#C9A050] mt-1">
                {seventhHouseObj?.signName || 'Computed in chart'}
                {seventhHousePlanets.length > 0
                  ? ` · ${seventhHousePlanets.map((pl) => pl.name).join(', ')}`
                  : ' · Unoccupied'}
              </dd>
            </div>
            <div className={cx('rounded-xl border p-4', panel(theme))}>
              <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>Venus (Shukra)</dt>
              <dd className="text-base font-semibold text-[#C9A050] mt-1">
                {venus ? `${venus.signName} · House ${venus.house ?? '–'} (${deg(venus.degree)})` : '–'}
              </dd>
            </div>
            <div className={cx('rounded-xl border p-4', panel(theme))}>
              <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>Jupiter (Guru)</dt>
              <dd className="text-base font-semibold text-[#C9A050] mt-1">
                {jupiter ? `${jupiter.signName} · House ${jupiter.house ?? '–'} (${deg(jupiter.degree)})` : '–'}
              </dd>
            </div>
            <div className={cx('rounded-xl border p-4', panel(theme))}>
              <dt className={cx('text-xs uppercase tracking-wider', muted(theme))}>Mars (Manglik Check)</dt>
              <dd className="text-base font-semibold text-[#C9A050] mt-1">
                {isManglikFromLagna === undefined
                  ? '–'
                  : isManglikFromLagna
                    ? `House ${marsHouse} (Manglik indication)`
                    : `House ${marsHouse} (Non-Manglik from Lagna)`}
              </dd>
            </div>
          </dl>
          {moon && (
            <p className={cx('text-sm mb-4', muted(theme))}>
              Moon sign (Rashi): <strong>{moon.signName}</strong>
              {moon.nakshatra ? ` · Birth Nakshatra: ${moon.nakshatra}${moon.pada ? ` (Pada ${moon.pada})` : ''}` : ''}.
              Compare this chart with a partner using{' '}
              <a className="underline text-[#C9A050]" href="/kundli-matching">36 Gun Milan Kundli matching</a> or{' '}
              <a className="underline text-[#C9A050]" href="/marriage-astrologer">consult a marriage astrologer</a> for Dasha timing.
            </p>
          )}
        </div>
      )}
    </section>
  );
};
