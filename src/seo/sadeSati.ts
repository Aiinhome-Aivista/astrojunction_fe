/**
 * SEO overrides and supplementary content for the existing article
 * /blogs/navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation
 * (the article body itself comes from the blog backend and is not changed).
 *
 * Saturn's sidereal sign changes used in the table were calculated on
 * 2026-12-12 with the astronomy-engine ephemeris (geocentric, true ecliptic of
 * date) and the Lahiri ayanamsa, and agree with published Vedic transit
 * tables to the day:
 *   Kumbha -> Meena  29 Mar 2025 · Meena -> Mesha  3 Jun 2027
 *   Mesha -> Meena (retrograde) 20 Oct 2027 · Meena -> Mesha 23 Feb 2028
 * Times are IST; a sign change near midnight can fall on an adjacent date elsewhere.
 */
import type { TextSection } from './content';

export const SADE_SATI_SLUG = 'navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation';
export const SADE_SATI_ALIASES = [
  SADE_SATI_SLUG,
  'navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-transformation',
];
export const SADE_SATI_PATH = `/blogs/${SADE_SATI_SLUG}`;

export function isSadeSatiSlug(slug?: string | number | null): boolean {
  if (typeof slug !== 'string') return false;
  return SADE_SATI_ALIASES.includes(slug.trim().toLowerCase());
}

export const SADE_SATI_SEO = {
  title: 'Shani Sade Sati: Effects, 3 Phases & Remedies (2026–27)',
  description:
    'What is Shani Sade Sati? Learn its 3 phases, effects by moon sign, which rashis are under it in 2026–27 and simple Vedic remedies that help.',
  h1: 'Shani Sade Sati: Effects, Phases & Remedies',
  /** Date the supplementary section below was added. */
  lastmod: '2026-12-12',
};

export const SADE_SATI_SECTIONS: TextSection[] = [
  {
    h2: 'Which Rashis are under Sade Sati in 2026–27?',
    paragraphs: [
      'Sade Sati (“seven and a half years”) runs while Saturn transits the sign before your natal Moon sign, the Moon sign itself and the sign after it – about two and a half years in each. It is read from the Moon sign (Rashi), not the Sun sign.',
      'In the sidereal zodiac Saturn entered Meena (Pisces) on 29 March 2025. It enters Mesha (Aries) on 3 June 2027, turns retrograde and moves back into Meena on 20 October 2027, and re-enters Mesha on 23 February 2028. The table shows what this means for each affected Moon sign.',
    ],
    table: {
      caption: 'Sade Sati phase by Moon sign (Rashi), 2026–27, from Saturn’s sidereal transits',
      headers: ['Moon sign (Rashi)', '1 Jan 2026 – 3 Jun 2027 (Saturn in Meena)', '3 Jun – 20 Oct 2027 (Saturn in Mesha)', '20 Oct 2027 – 23 Feb 2028 (Saturn back in Meena)'],
      rows: [
        ['Kumbha (Aquarius)', 'Third (final) phase', 'Sade Sati ends', 'Final phase briefly resumes'],
        ['Meena (Pisces)', 'Second (peak) phase', 'Third (final) phase', 'Peak phase again'],
        ['Mesha (Aries)', 'First phase', 'Second (peak) phase', 'First phase again'],
        ['Vrishabha (Taurus)', 'Not in Sade Sati', 'First phase begins', 'Paused until 23 Feb 2028'],
      ],
    },
  },
  {
    h2: 'The three phases of Sade Sati and their effects',
    subsections: [
      { h3: 'First phase – Saturn in the 12th from the Moon', paragraphs: ['Traditionally linked with rising expenses, disturbed sleep, travel or distance from home and a sense of pressure building. It is a time to plan, save and let go of habits that no longer help.'] },
      { h3: 'Second (peak) phase – Saturn over the Moon sign', paragraphs: ['The most intense phase, because Saturn acts directly on the Moon, the significator of the mind. Workload, health routines, emotional endurance and important relationship and career decisions come into focus. Patience and steady effort are emphasised over quick decisions.'] },
      { h3: 'Third phase – Saturn in the 2nd from the Moon', paragraphs: ['Associated with money, family and speech. Pressure usually eases gradually and the results of earlier discipline begin to show. Careful budgeting and measured words in family matters are the classic advice.'] },
    ],
    paragraphs: ['Sade Sati is not uniformly difficult. Its effect depends on Saturn’s strength and house in your own chart, the running dasha and the other planets influencing your Moon, and many people see career growth and maturity during it.'],
  },
  {
    h2: 'Simple Vedic remedies for Sade Sati',
    paragraphs: ['These are traditional practices. They are not guarantees, and none of them requires an expensive ritual.'],
    items: [
      'Visit a Shani or Hanuman temple on Saturdays and light a sesame-oil lamp.',
      'Chant the Shani mantra “Om Sham Shanaishcharaya Namah”, or recite the Hanuman Chalisa.',
      'Donate food, a blanket, black sesame or mustard oil to people in need on Saturdays.',
      'Treat elders, workers and employees fairly; Saturn is traditionally said to reward honest work and discipline.',
      'Keep regular sleep, exercise and finances in order – the practical side of Saturn’s lessons.',
      'Wear a gemstone such as blue sapphire only after a qualified astrologer has examined your chart.',
    ],
  },
];
