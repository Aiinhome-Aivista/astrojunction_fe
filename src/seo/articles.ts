/**
 * Locally authored articles and article add-ons.
 *
 *  - MANGLIK_ARTICLE is a full article served at /blogs/manglik-dosha.
 *  - SADE_SATI_* augments the existing backend article with a 2026–27 table,
 *    the three phases and remedies, and gives it its SEO title.
 *
 * Editorial rule: explanatory / traditional content only. Transit dates were
 * cross-checked against several published Vedic ephemeris summaries (Lahiri
 * ayanamsa, IST) and should be re-verified against an ephemeris before the
 * 2027 window is relied upon.
 */
import type { FaqItem } from './site';
import type { TextSection } from './content';

export const SADE_SATI_SLUG = 'navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation';
export const SADE_SATI_PATH = `/blogs/${SADE_SATI_SLUG}`;
export const SADE_SATI_SEO = {
  title: 'Shani Sade Sati: Effects, 3 Phases & Remedies (2026–27)',
  description:
    'Shani Sade Sati explained: which Moon signs are affected in 2026–27, the three phases and traditional remedies, with a Rashi-wise table of Saturn’s transit dates.',
};

export const SADE_SATI_SECTIONS: TextSection[] = [
  {
    h2: 'Which Rashis are affected by Sade Sati in 2026–27?',
    paragraphs: [
      'Sade Sati (“seven and a half years”) begins when Saturn enters the sign before your natal Moon sign and ends when it leaves the sign after it. Saturn spends about two and a half years in each sign. In sidereal (Vedic) reckoning Saturn entered Meena (Pisces) on 29 March 2025 and is due to enter Mesha (Aries) on 3 June 2027. It is then expected to turn retrograde and move back into Meena on about 20 October 2027 before returning to Mesha in February 2028.',
      'That means that throughout 2026 and until early June 2027 three Moon signs are in Sade Sati. Check your Moon sign (Rashi), not your Sun sign, with our free Kundli tool.',
    ],
    table: {
      caption: 'Sade Sati by Moon sign, with Saturn in Meena (29 March 2025 – 3 June 2027)',
      headers: ['Moon sign (Rashi)', 'Saturn’s position from your Moon', 'Sade Sati phase in 2026 – mid 2027', 'What changes on 3 June 2027'],
      rows: [
        ['Kumbha (Aquarius)', '2nd from the Moon', 'Third (final) phase', 'Sade Sati ends when Saturn enters Mesha; it may briefly touch Meena again from late October 2027.'],
        ['Meena (Pisces)', 'Over the Moon (1st)', 'Second (peak) phase', 'Moves to the third phase as Saturn enters Mesha.'],
        ['Mesha (Aries)', '12th from the Moon', 'First phase', 'Moves to the peak phase as Saturn enters Mesha.'],
        ['Vrishabha (Taurus)', '–', 'Not in Sade Sati', 'First phase begins when Saturn enters Mesha (12th from Taurus).'],
      ],
    },
  },
  {
    h2: 'The three phases of Sade Sati',
    subsections: [
      { h3: 'Phase 1: Saturn in the 12th from the Moon', paragraphs: ['Traditionally associated with higher expenses, disturbed sleep, distance from home and a sense of pressure building. Many people are asked to take on responsibility or to let go of habits that no longer serve them. Planning and saving ahead are the usual advice.'] },
      { h3: 'Phase 2: Saturn over the Moon sign', paragraphs: ['The most intense phase, because Saturn acts directly on the Moon, the significator of mind and emotions. Themes include workload, health routines, emotional endurance and re-examining relationships and career. Steady effort and patience are emphasised over quick decisions.'] },
      { h3: 'Phase 3: Saturn in the 2nd from the Moon', paragraphs: ['Associated with finances, family and speech. Pressure usually eases gradually and the results of earlier discipline begin to show. Careful budgeting and measured speech in family matters are the traditional recommendations.'] },
    ],
    paragraphs: ['Sade Sati is not uniformly bad. The effect depends on Saturn’s strength and house in your own chart, the running dasha and the other planets that influence your Moon. Many people report career growth and maturity during it.'],
  },
  {
    h2: 'Traditional remedies for Sade Sati',
    paragraphs: ['These are customary practices. They are not guarantees, and none requires an expensive purchase.'],
    items: [
      'Visit a Shani or Hanuman temple on Saturdays and light a sesame-oil lamp.',
      'Chant the Shani mantra “Om Sham Shanaishcharaya Namah”, or recite the Hanuman Chalisa.',
      'Donate food, a blanket, black sesame or oil to people in need on Saturdays.',
      'Serve elders, labourers and employees fairly; Saturn rewards honest work and discipline.',
      'Keep regular sleep, exercise and finances in order. These practical steps matter more than rituals.',
      'Wear a gemstone such as blue sapphire only after a qualified astrologer has examined your chart, since it can behave strongly.',
    ],
  },
  {
    h2: 'Sade Sati and marriage decisions',
    paragraphs: ['Sade Sati does not by itself forbid marriage, but many families prefer to review the full chart, the dasha and the partner’s horoscope first. If a wedding or an important commitment falls in your Sade Sati, run our free Kundli matching and consider a conversation with a marriage astrologer.'],
  },
];

export const SADE_SATI_NOTE =
  'Transit dates are based on the sidereal zodiac with Lahiri ayanamsa in Indian Standard Time. Because Saturn’s sign changes can fall close to midnight, check the exact date for your location.';

/* ------------------------------------------------------------------ */
/* Manglik Dosha                                                       */
/* ------------------------------------------------------------------ */
export interface LocalArticle {
  slug: string;
  path: string;
  title: string;          // SEO title
  description: string;
  h1: string;
  published: boolean;
  datePublished: string;  // ISO
  dateModified: string;   // ISO
  author: string;
  intro: string[];
  sections: TextSection[];
  faqs: FaqItem[];
  related: { label: string; path: string; blurb: string }[];
}

export const MANGLIK_ARTICLE: LocalArticle = {
  slug: 'manglik-dosha',
  path: '/blogs/manglik-dosha',
  title: 'Manglik Dosha: Meaning, How to Check & Remedies',
  description:
    'What is Manglik Dosha? Learn its meaning, how to check it in a birth chart, the cancellation rules, its effect on marriage and traditional remedies, with FAQs.',
  h1: 'Manglik Dosha: Meaning, How to Check & Remedies',
  published: true,
  datePublished: '2026-12-12',
  dateModified: '2026-12-12',
  author: 'Astro Junction Editorial Team',
  intro: [
    'Few words cause as much worry before an Indian wedding as “Manglik”. A horoscope marked Manglik is often assumed to be a barrier to marriage, yet the classical rules are more nuanced than the rumours. This guide explains what Manglik Dosha means, how an astrologer checks for it, when it is cancelled, what it can mean for marriage and which remedies are traditionally recommended.',
    'It is written for readers who are comparing horoscopes for marriage. You can test your own chart with our free Kundli matching tool, which reports Manglik status for both partners.',
  ],
  sections: [
    {
      h2: 'What is Manglik Dosha?',
      paragraphs: [
        'Manglik (also Mangal Dosha or Kuja Dosha) is a traditional astrological condition in which Mars (Mangal or Kuja) occupies certain houses of the birth chart. Mars is the planet of energy, assertion and passion. Classical texts say that when it influences the houses connected with the self, home and marriage, it can add heat, impatience or friction to the partnership.',
        'It is important to read Manglik as a tendency to be examined, not a curse. The same Mars placement can also give courage, drive and protectiveness, and most astrologers weigh it against many other factors before reaching a conclusion.',
      ],
    },
    {
      h2: 'How to check Manglik Dosha in a birth chart',
      paragraphs: ['You need an accurate birth chart, which depends on the exact date, time and place of birth. Then look at the house that Mars occupies.'],
      items: [
        'Find the Lagna (ascendant) and count the houses from it. Mars in the 1st, 4th, 7th, 8th or 12th house is the commonly used rule.',
        'Some traditions also include Mars in the 2nd house.',
        'Many astrologers repeat the same count from the Moon sign, and some from Venus, as a secondary check. A chart that is Manglik from the Lagna only is usually considered milder than one that is Manglik from several reference points.',
        'Note the strength of Mars: its sign, its aspects and whether other planets are with it.',
      ],
      subsections: [
        { h3: 'What each house placement is said to affect', paragraphs: ['1st house: temperament and assertiveness. 4th house: domestic peace. 7th house: the partnership directly. 8th house: shared life and longevity concerns. 12th house: bedroom harmony and expenses. These descriptions are classical associations, not predictions for any individual.'] },
      ],
    },
    {
      h2: 'Manglik Dosha cancellation rules',
      paragraphs: ['Classical texts and later commentaries list several conditions that reduce or cancel the dosha. Astrologers differ on the details, so treat this as a summary and not a substitute for a chart reading.'],
      items: [
        'Both partners are Manglik: the effects are generally regarded as balancing each other.',
        'Mars is in its own sign (Aries or Scorpio) or exalted (Capricorn), where it is considered strong and dignified rather than troublesome.',
        'Mars is aspected or accompanied by a benefic, most often Jupiter.',
        'Mars is in a sign or house combination that the texts specifically name as cancelling the dosha for that house.',
        'The partner’s chart has Saturn or another malefic in a corresponding position, which many astrologers treat as an equalising factor.',
        'Some traditions consider the dosha to reduce with age, commonly after the late twenties, once Mars’s influence on the chart matures.',
      ],
    },
    {
      h2: 'Manglik Dosha and marriage',
      paragraphs: [
        'In popular belief a Manglik person must marry another Manglik person. Astrologers are more careful: they examine whether the dosha is actually present from several reference points, whether it is cancelled, how strong Mars is and what the rest of the chart and the partner’s chart show.',
        'When a Manglik match is considered, families typically also look at the full Gun Milan score, including Nadi and Bhakoot, the 7th house and its lord, and the running dasha. A Manglik chart can lead to a harmonious marriage when the partners communicate openly and manage conflict calmly; a non-Manglik chart can still have difficulties. Use the horoscope as a prompt for informed conversation.',
      ],
    },
    {
      h2: 'Traditional remedies for Manglik Dosha',
      paragraphs: ['The following are customary practices, offered as traditions and not as guarantees. None of them requires a costly ritual.'],
      items: [
        'Worship Lord Hanuman or Kartikeya (Mangal’s associated deities) on Tuesdays and recite the Hanuman Chalisa.',
        'Chant the Mars mantra “Om Kraam Kreem Kraum Sah Bhaumaya Namah” on Tuesdays.',
        'Fast on Tuesdays and donate red lentils (masoor dal), jaggery or red cloth to those in need.',
        'Perform a Mangal Shanti puja at an established temple, with the family’s priest.',
        'Some families perform a symbolic Kumbh Vivah ritual before marriage as a customary pacification.',
        'Wear red coral only after a qualified astrologer has examined your chart, since the stone is strong.',
        'Practise patience, physical exercise and calm communication, which are the practical counterparts to the symbolism.',
      ],
    },
    {
      h2: 'Check Manglik status in your own chart',
      paragraphs: ['Enter both partners’ birth details in our free Kundli matching tool to see the Manglik status together with the 36-point Gun Milan score. For timing and remedies tailored to a couple, a marriage astrologer can read both charts together.'],
    },
  ],
  faqs: [
    { q: 'Is Manglik Dosha always bad for marriage?', a: 'No. It is a tendency that astrologers evaluate with cancellation rules, Mars’s strength and the partner’s chart. Many Manglik people have successful marriages.' },
    { q: 'Which houses make a person Manglik?', a: 'Mars in the 1st, 4th, 7th, 8th or 12th house from the ascendant is the commonly used rule. Some traditions add the 2nd house and repeat the count from the Moon or Venus.' },
    { q: 'Can two Manglik people marry each other?', a: 'Yes. Traditional guidance holds that when both partners are Manglik the effect is balanced, though astrologers still review the full charts.' },
    { q: 'Does Manglik Dosha reduce with age?', a: 'Some traditions say its intensity reduces after the late twenties. Opinions differ, so ask an astrologer who can examine your chart.' },
    { q: 'How can I check if I am Manglik?', a: 'Use a birth chart calculated from your exact date, time and place of birth and check which house Mars occupies. Our free Kundli matching tool reports Manglik status for both partners.' },
    { q: 'Are Manglik remedies necessary?', a: 'Remedies are optional customs. If a dosha is cancelled or mild, many astrologers do not recommend any. Be wary of anyone who pressures you into expensive rituals.' },
  ],
  related: [
    { label: 'Free Kundli matching', path: '/kundli-matching', blurb: 'Check Manglik status and the 36-point Gun Milan score for both partners.' },
    { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'See your 7th house and Venus.' },
    { label: 'Talk to a marriage astrologer', path: '/marriage-astrologer', blurb: 'Have both charts read by an astrologer.' },
    { label: 'Free Kundli', path: '/free-kundli', blurb: 'Find the house Mars occupies in your chart.' },
  ],
};

export const LOCAL_ARTICLES: LocalArticle[] = [MANGLIK_ARTICLE];
export const localArticleByPath = (p: string) => LOCAL_ARTICLES.find((a) => a.path === p && a.published);
