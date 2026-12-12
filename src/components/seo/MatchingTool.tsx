import React, { useState } from 'react';
import { calculateMatchReportBackend } from '../../services/matchmakingApi';
import { BirthFields, emptyPerson, PersonInput, validatePerson } from './BirthFields';
import { cx, goldButton, heading, muted, panel, Theme } from './ui';

/**
 * Kundli matching / marriage compatibility tool.
 * Calculation is done ONLY by the Swiss-Ephemeris backend. The client-side
 * astroEngine fallback (seeded approximations) is deliberately never used here.
 */

interface Koota { id?: string; name: string; maxPoints: number; obtainedPoints: number; p1Value?: string; p2Value?: string; area?: string; description?: string; details?: string; verdict?: string }
interface Normalized {
  total: number; max: number; kootas: Koota[];
  manglik?: { p1?: boolean; p2?: boolean };
  nadi?: { dosha: boolean; cancelled: boolean; note?: string };
  bhakoot?: { dosha: boolean; cancelled: boolean; note?: string };
}

const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

function normalize(res: any): Normalized | null {
  const rep = res?.report || res;
  const total = num(rep?.totalPoints) ?? num(rep?.totalScore) ?? num(res?.totalScore);
  if (total === undefined) return null;
  const max = num(rep?.maxPoints) ?? num(rep?.maxScore) ?? num(res?.maxScore) ?? 36;
  const kootas: Koota[] = (Array.isArray(rep?.kootas) ? rep.kootas : [])
    .filter((k: any) => k && typeof k.name === 'string' && num(k.maxPoints) !== undefined && num(k.obtainedPoints) !== undefined);

  const isM = (p: any): boolean | undefined => {
    if (!p) return undefined;
    if (typeof p.fromLagna?.isManglik === 'boolean') return p.fromLagna.isManglik;
    const h = num(p.marsHouseFromLagna);
    return h === undefined ? undefined : [1, 2, 4, 7, 8, 12].includes(h);
  };
  const bm = rep?.manglik;
  const manglik = bm ? { p1: isM(bm.partner1), p2: isM(bm.partner2) } : undefined;

  const nadiK = kootas.find((k) => k.id === 'nadi' || /nadi/i.test(k.name));
  const bn = rep?.ashtaKoota?.nadi;
  const nadi = bn || nadiK
    ? { dosha: Boolean(bn?.sameNadi ?? (nadiK && nadiK.obtainedPoints === 0)), cancelled: Boolean(bn?.cancellationApplied), note: bn?.note || bn?.reason }
    : undefined;
  const bhK = kootas.find((k) => k.id === 'bhakoot' || /bhakoot|bhakut/i.test(k.name));
  const bb = rep?.ashtaKoota?.bhakoot;
  const bhakoot = bb || bhK
    ? { dosha: Boolean(bb?.dosha ?? (bhK && bhK.obtainedPoints === 0)), cancelled: Boolean(bb?.cancellationApplied), note: bb?.note }
    : undefined;

  return { total, max, kootas, manglik, nadi, bhakoot };
}

function band(total: number, max: number): { label: string; text: string } {
  const t = max === 36 ? total : (total / max) * 36;
  if (t < 18) return { label: 'Below the traditional minimum', text: 'The score is under the 18-point level that tradition treats as acceptable. Many families would ask an astrologer to review the doshas and the full charts before deciding.' };
  if (t < 25) return { label: 'Acceptable', text: 'The score is in the traditional “acceptable” range (18–24). Look at which factors lost points, and at any doshas, rather than at the total alone.' };
  if (t <= 32) return { label: 'Good', text: 'The score is in the traditional “good” range (25–32). The areas where points were lost are worth discussing.' };
  return { label: 'Very good', text: 'The score is above 32, which tradition regards as very good. Doshas and the rest of the chart are still worth a look.' };
}

const yesNo = (b?: boolean) => (b === undefined ? 'Not reported' : b ? 'Manglik' : 'Not Manglik');

function manglikNote(m?: Normalized['manglik']): string {
  if (!m || (m.p1 === undefined && m.p2 === undefined)) return 'Manglik status was not returned for this calculation.';
  if (m.p1 === m.p2) return m.p1 ? 'Both partners are Manglik, which tradition generally treats as balanced.' : 'Neither partner is Manglik.';
  return 'Only one partner is Manglik. Astrologers usually check the exact Mars placement and cancellation conditions in both charts.';
}

interface Props { mode: 'matching' | 'compatibility'; theme: Theme }

export const MatchingTool: React.FC<Props> = ({ mode, theme }) => {
  const [p1, setP1] = useState<PersonInput>(emptyPerson('male'));
  const [p2, setP2] = useState<PersonInput>(emptyPerson('female'));
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');
  const [result, setResult] = useState<Normalized | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = [...validatePerson(p1, 'Person 1'), ...validatePerson(p2, 'Person 2')];
    setErrors(errs); setFailure(''); setResult(null);
    if (errs.length) return;
    setLoading(true);
    try {
      const res = await calculateMatchReportBackend(
        { fullName: p1.name || 'Person 1', birthDate: p1.date, birthTime: p1.time, birthPlace: p1.place, latitude: p1.latitude, longitude: p1.longitude, timezone: p1.timezone, gender: p1.gender },
        { fullName: p2.name || 'Person 2', birthDate: p2.date, birthTime: p2.time, birthPlace: p2.place, latitude: p2.latitude, longitude: p2.longitude, timezone: p2.timezone, gender: p2.gender },
      );
      const n = res ? normalize(res) : null;
      if (!n) setFailure('The astrology calculation service did not return a result. Please try again in a few minutes. No estimated score is shown.');
      else setResult(n);
    } catch {
      setFailure('The astrology calculation service is unreachable right now. Please try again later.');
    } finally { setLoading(false); }
  };

  const verdict = result ? band(result.total, result.max) : null;
  const strengths = result?.kootas.filter((k) => k.obtainedPoints / k.maxPoints >= 0.7) || [];
  const watch = result?.kootas.filter((k) => k.obtainedPoints / k.maxPoints <= 0.4) || [];

  return (
    <section aria-labelledby="tool-heading" className={cx('rounded-2xl border p-4 sm:p-6 mb-10', panel(theme))}>
      <h2 id="tool-heading" className={cx('text-2xl font-serif font-bold mb-4', heading(theme))}>
        {mode === 'matching' ? 'Match two Kundlis' : 'Check marriage compatibility'}
      </h2>
      <form onSubmit={submit} noValidate className="space-y-6">
        <BirthFields idPrefix="p1" legend="Person 1" value={p1} onChange={setP1} theme={theme} />
        <BirthFields idPrefix="p2" legend="Person 2" value={p2} onChange={setP2} theme={theme} />
        {errors.length > 0 && (
          <ul role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500 list-disc pl-6">
            {errors.map((er) => <li key={er}>{er}</li>)}
          </ul>
        )}
        <button type="submit" disabled={loading} className={goldButton}>
          {loading ? 'Calculating…' : mode === 'matching' ? 'Match Kundli' : 'Check compatibility'}
        </button>
        <p className={cx('text-xs', muted(theme))}>
          Birth details are sent to our calculation server only to compute this result. See the <a className="underline" href="/privacy-policy">Privacy Policy</a>.
          Place search uses OpenStreetMap Nominatim.
        </p>
      </form>

      {failure && <p role="alert" className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-500">{failure}</p>}

      {result && verdict && (
        <div id="match-result" className="mt-8" aria-live="polite">
          <h3 className={cx('text-xl font-serif font-bold mb-2', heading(theme))}>
            {mode === 'matching' ? 'Gun Milan result' : 'Compatibility summary'}
          </h3>
          <p className="text-4xl font-bold text-[#C9A050]">{result.total} <span className={cx('text-lg font-normal', muted(theme))}>/ {result.max} Gunas</span></p>
          <p className={cx('font-semibold mt-1', heading(theme))}>{verdict.label}</p>
          <p className={cx('mt-1 mb-4', muted(theme))}>{verdict.text}</p>

          {mode === 'matching' && result.kootas.length > 0 && (
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-sm border-collapse">
                <caption className="sr-only">Ashtakoota score by factor</caption>
                <thead>
                  <tr className={cx('text-left border-b', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-200')}>
                    <th scope="col" className="py-2 pr-3">Factor</th><th scope="col" className="py-2 pr-3">Person 1</th>
                    <th scope="col" className="py-2 pr-3">Person 2</th><th scope="col" className="py-2 pr-3">Score</th><th scope="col" className="py-2">What it means</th>
                  </tr>
                </thead>
                <tbody>
                  {result.kootas.map((k) => (
                    <tr key={k.name} className={cx('border-b align-top', theme === 'dark' ? 'border-[#2A2A2E]' : 'border-gray-100')}>
                      <th scope="row" className="py-2 pr-3 text-left font-semibold">{k.name}</th>
                      <td className="py-2 pr-3">{k.p1Value || '–'}</td>
                      <td className="py-2 pr-3">{k.p2Value || '–'}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{k.obtainedPoints} / {k.maxPoints}</td>
                      <td className={cx('py-2', muted(theme))}>{k.description || k.area || ''}{k.details ? ` ${k.details}` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {mode === 'compatibility' && result.kootas.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              <div className={cx('rounded-xl border p-4', panel(theme))}>
                <h4 className="font-semibold mb-2 text-[#C9A050]">Supporting factors</h4>
                {strengths.length ? <ul className={cx('list-disc pl-5 text-sm space-y-1', muted(theme))}>
                  {strengths.map((k) => <li key={k.name}>{k.name}: {k.obtainedPoints}/{k.maxPoints}{k.area ? ` – ${k.area}` : ''}</li>)}
                </ul> : <p className={cx('text-sm', muted(theme))}>No factor scored strongly in this calculation.</p>}
              </div>
              <div className={cx('rounded-xl border p-4', panel(theme))}>
                <h4 className="font-semibold mb-2 text-[#C9A050]">Areas to discuss</h4>
                {watch.length ? <ul className={cx('list-disc pl-5 text-sm space-y-1', muted(theme))}>
                  {watch.map((k) => <li key={k.name}>{k.name}: {k.obtainedPoints}/{k.maxPoints}{k.area ? ` – ${k.area}` : ''}</li>)}
                </ul> : <p className={cx('text-sm', muted(theme))}>No factor scored notably low.</p>}
              </div>
            </div>
          )}

          <div className={cx('rounded-xl border p-4 mb-4', panel(theme))}>
            <h4 className="font-semibold mb-2 text-[#C9A050]">Dosha check</h4>
            <ul className={cx('text-sm space-y-2', muted(theme))}>
              <li><strong>Manglik:</strong> Person 1 – {yesNo(result.manglik?.p1)}; Person 2 – {yesNo(result.manglik?.p2)}. {manglikNote(result.manglik)}</li>
              {result.nadi && <li><strong>Nadi dosha:</strong> {result.nadi.dosha ? (result.nadi.cancelled ? 'Present but marked as cancelled by the calculation.' : 'Present – both share the same Nadi (0 of 8 points).') : 'Not present.'}{result.nadi.note ? ` ${result.nadi.note}` : ''}</li>}
              {result.bhakoot && <li><strong>Bhakoot dosha:</strong> {result.bhakoot.dosha ? (result.bhakoot.cancelled ? 'Present but marked as cancelled by the calculation.' : 'Present (0 of 7 points).') : 'Not present.'}{result.bhakoot.note ? ` ${result.bhakoot.note}` : ''}</li>}
            </ul>
          </div>

          <div className={cx('rounded-xl border p-4', panel(theme))}>
            <h4 className="font-semibold mb-2 text-[#C9A050]">{mode === 'matching' ? 'What to do next' : 'Practical pointers'}</h4>
            <ul className={cx('text-sm list-disc pl-5 space-y-1', muted(theme))}>
              {watch.length > 0 && <li>Talk openly about the areas listed above before drawing conclusions from the score.</li>}
              {(result.nadi?.dosha && !result.nadi.cancelled) || (result.bhakoot?.dosha && !result.bhakoot.cancelled) || (result.manglik && result.manglik.p1 !== result.manglik.p2)
                ? <li>Ask a qualified astrologer to check cancellation conditions and any traditional remedies for the doshas shown.</li>
                : <li>No uncancelled dosha was reported, but a full chart reading can still add useful context.</li>}
              <li>Treat this as one input alongside shared values, family circumstances and personal judgement.</li>
              {mode === 'compatibility'
                ? <li>See the full factor-by-factor table on <a className="underline text-[#C9A050]" href="/kundli-matching">Kundli matching (36 Gun Milan)</a>.</li>
                : <li>For a broader overview see <a className="underline text-[#C9A050]" href="/marriage-compatibility">marriage compatibility</a>.</li>}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
