import { api, ApiError } from '../../services/api';
import { API_ENDPOINTS } from '../../config/api_config';
import type { PersonInput } from './BirthFields';

/**
 * Shared birth-chart request for the public Kundli pages. Uses only the
 * Swiss-Ephemeris backend (/birth-chart/generate). The browser-side
 * approximation in astroEngine.calculateVedicChart is never used here.
 */
export interface ChartPlanet {
  id?: string; name: string; signName?: string; signSanskrit?: string; degree?: number; house?: number;
  isRetrograde?: boolean; nakshatra?: string; pada?: number; dignity?: string;
}
export interface ChartDasha { planet: string; sanskrit?: string; startDate: string; endDate: string }
export interface ChartData {
  ascendant: { signName?: string; signSanskrit?: string; degree?: number; nakshatra?: string };
  planets: ChartPlanet[];
  dashas: ChartDasha[];
}

export function parseChart(data: any): ChartData | null {
  if (!data || !Array.isArray(data.planets) || !data.ascendant || !data.houses) return null;
  const planets: ChartPlanet[] = data.planets.filter((p: any) => p && typeof p.name === 'string' && typeof p.signName === 'string');
  if (planets.length < 7) return null;
  const dashas: ChartDasha[] = Array.isArray(data.dashas)
    ? data.dashas.filter((d: any) => d && typeof d.planet === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d.startDate || '') && /^\d{4}-\d{2}-\d{2}/.test(d.endDate || ''))
    : [];
  return { ascendant: data.ascendant, planets, dashas };
}

export type ChartResult = { chart: ChartData } | { error: string };

export async function requestChart(p: PersonInput): Promise<ChartResult> {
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
    const chart = parseChart(data);
    return chart ? { chart } : { error: 'The calculation service returned an incomplete chart. Please try again later. No estimated chart is shown.' };
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      return { error: 'The chart service asked for a signed-in account. Please log in from the home page and open your Kundli dashboard.' };
    }
    return { error: 'The astrology calculation service is unreachable right now. Please try again later.' };
  }
}

export const deg = (d?: number) => (typeof d === 'number' && Number.isFinite(d) ? `${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, '0')}′` : '–');

/* ---- deterministic zodiac helpers (sign order and lords are fixed by tradition) ---- */
export const SIGNS: { name: string; sanskrit: string; lord: string }[] = [
  { name: 'Aries', sanskrit: 'Mesha', lord: 'Mars' }, { name: 'Taurus', sanskrit: 'Vrishabha', lord: 'Venus' },
  { name: 'Gemini', sanskrit: 'Mithuna', lord: 'Mercury' }, { name: 'Cancer', sanskrit: 'Karka', lord: 'Moon' },
  { name: 'Leo', sanskrit: 'Simha', lord: 'Sun' }, { name: 'Virgo', sanskrit: 'Kanya', lord: 'Mercury' },
  { name: 'Libra', sanskrit: 'Tula', lord: 'Venus' }, { name: 'Scorpio', sanskrit: 'Vrischika', lord: 'Mars' },
  { name: 'Sagittarius', sanskrit: 'Dhanu', lord: 'Jupiter' }, { name: 'Capricorn', sanskrit: 'Makara', lord: 'Saturn' },
  { name: 'Aquarius', sanskrit: 'Kumbha', lord: 'Saturn' }, { name: 'Pisces', sanskrit: 'Meena', lord: 'Jupiter' },
];
export const signIndex = (name?: string) => SIGNS.findIndex((s) => s.name.toLowerCase() === (name || '').toLowerCase());
export const planetOf = (c: ChartData, name: string) => c.planets.find((p) => (p.id || p.name).toLowerCase() === name.toLowerCase() || p.name.toLowerCase() === name.toLowerCase());
