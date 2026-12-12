import React, { useState } from 'react';
import { cx, inputCls, muted, Theme } from './ui';

export interface PersonInput {
  name: string;
  gender: 'male' | 'female';
  date: string;   // YYYY-MM-DD
  time: string;   // HH:MM
  place: string;
  latitude: number | null;
  longitude: number | null;
  timezone: number; // hours offset from UTC, e.g. 5.5
}

export const emptyPerson = (gender: 'male' | 'female' = 'male'): PersonInput => ({
  name: '', gender, date: '', time: '', place: '', latitude: null, longitude: null, timezone: 5.5,
});

const TIMEZONES: { v: number; label: string }[] = [
  { v: -8, label: 'UTC−08:00 (US Pacific)' }, { v: -7, label: 'UTC−07:00' }, { v: -6, label: 'UTC−06:00' },
  { v: -5, label: 'UTC−05:00 (US Eastern)' }, { v: -4, label: 'UTC−04:00' }, { v: 0, label: 'UTC±00:00 (UK, GMT)' },
  { v: 1, label: 'UTC+01:00' }, { v: 2, label: 'UTC+02:00' }, { v: 3, label: 'UTC+03:00' }, { v: 4, label: 'UTC+04:00 (UAE)' },
  { v: 5, label: 'UTC+05:00 (Pakistan)' }, { v: 5.5, label: 'UTC+05:30 (India, Sri Lanka)' }, { v: 5.75, label: 'UTC+05:45 (Nepal)' },
  { v: 6, label: 'UTC+06:00 (Bangladesh)' }, { v: 7, label: 'UTC+07:00' }, { v: 8, label: 'UTC+08:00 (Singapore, China)' },
  { v: 9, label: 'UTC+09:00 (Japan)' }, { v: 10, label: 'UTC+10:00 (Australia East)' },
];

/** Returns a list of human-readable problems; empty list means the input is valid. */
export function validatePerson(p: PersonInput, label: string): string[] {
  const errs: string[] = [];
  if (p.name.length > 80) errs.push(`${label}: name is too long.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) {
    errs.push(`${label}: enter a valid date of birth.`);
  } else {
    const d = new Date(`${p.date}T00:00:00Z`);
    const year = d.getUTCFullYear();
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== p.date) errs.push(`${label}: date of birth is not a real date.`);
    else if (year < 1900) errs.push(`${label}: date of birth must be 1900 or later.`);
    else if (d.getTime() > Date.now()) errs.push(`${label}: date of birth cannot be in the future.`);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)) errs.push(`${label}: enter the time of birth (HH:MM, 24-hour).`);
  if (!p.place.trim()) errs.push(`${label}: enter the place of birth.`);
  else if (p.latitude === null || p.longitude === null || Math.abs(p.latitude) > 90 || Math.abs(p.longitude) > 180) {
    errs.push(`${label}: press “Find place” to set the birth location.`);
  }
  return errs;
}

async function geocode(query: string): Promise<{ lat: number; lon: number; label: string } | null> {
  // Same provider the app already uses for profiles. Progressively shorten "Area, City, State".
  const parts = query.split(',').map((s) => s.trim()).filter(Boolean);
  while (parts.length) {
    const q = parts.join(', ');
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Location service unavailable');
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      const lat = parseFloat(data[0].lat); const lon = parseFloat(data[0].lon);
      if (Number.isFinite(lat) && Number.isFinite(lon)) return { lat, lon, label: String(data[0].display_name || q) };
    }
    parts.shift();
  }
  return null;
}

interface Props {
  idPrefix: string;
  legend: string;
  value: PersonInput;
  onChange: (p: PersonInput) => void;
  theme: Theme;
  showName?: boolean;
}

export const BirthFields: React.FC<Props> = ({ idPrefix, legend, value, onChange, theme, showName = true }) => {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>('');
  const set = (patch: Partial<PersonInput>) => onChange({ ...value, ...patch });
  const label = cx('block text-sm font-semibold mb-1', muted(theme));

  const findPlace = async () => {
    if (!value.place.trim()) { setMsg('Type a city first.'); return; }
    setBusy(true); setMsg('');
    try {
      const r = await geocode(value.place.trim());
      if (!r) { setMsg('Place not found. Try “City, State, Country”.'); set({ latitude: null, longitude: null }); }
      else { set({ latitude: r.lat, longitude: r.lon }); setMsg(`Located: ${r.label}`); }
    } catch {
      setMsg('Could not reach the location service. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <fieldset className="grid gap-4 sm:grid-cols-2 min-w-0 p-0 border-0">
      <legend className={cx('text-lg font-serif font-bold mb-2', theme === 'dark' ? 'text-[#F0ECE1]' : 'text-[#0D0D0F]')}>{legend}</legend>
      {showName && (
        <div>
          <label htmlFor={`${idPrefix}-name`} className={label}>Name (optional)</label>
          <input id={`${idPrefix}-name`} className={inputCls(theme)} value={value.name} maxLength={80}
            autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
        </div>
      )}
      <div>
        <label htmlFor={`${idPrefix}-gender`} className={label}>Gender</label>
        <select id={`${idPrefix}-gender`} className={inputCls(theme)} value={value.gender}
          onChange={(e) => set({ gender: e.target.value === 'female' ? 'female' : 'male' })}>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-date`} className={label}>Date of birth</label>
        <input id={`${idPrefix}-date`} type="date" required className={inputCls(theme)} value={value.date}
          min="1900-01-01" max={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ date: e.target.value })} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-time`} className={label}>Time of birth (local, 24-hour)</label>
        <input id={`${idPrefix}-time`} type="time" required className={inputCls(theme)} value={value.time}
          onChange={(e) => set({ time: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-place`} className={label}>Place of birth</label>
        <div className="flex gap-2">
          <input id={`${idPrefix}-place`} required className={inputCls(theme)} value={value.place} placeholder="City, State, Country"
            autoComplete="off" onChange={(e) => set({ place: e.target.value, latitude: null, longitude: null })}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); findPlace(); } }} />
          <button type="button" onClick={findPlace} disabled={busy}
            className="shrink-0 min-h-[44px] px-4 rounded-lg border border-[#C9A050] text-[#C9A050] font-semibold text-sm hover:bg-[#C9A050]/10 disabled:opacity-60">
            {busy ? 'Searching…' : 'Find place'}
          </button>
        </div>
        <p role="status" className={cx('text-xs mt-1 min-h-[1rem]', muted(theme))}>
          {msg || (value.latitude !== null && value.longitude !== null ? `Coordinates set: ${value.latitude.toFixed(3)}, ${value.longitude.toFixed(3)}` : 'Press “Find place” to set coordinates.')}
        </p>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-tz`} className={label}>Time zone at birth</label>
        <select id={`${idPrefix}-tz`} className={inputCls(theme)} value={value.timezone}
          onChange={(e) => set({ timezone: parseFloat(e.target.value) })}>
          {TIMEZONES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}
        </select>
      </div>
    </fieldset>
  );
};
