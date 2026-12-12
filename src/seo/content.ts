/**
 * Editorial content registry for indexable SEO pages.
 * Rendered by React (src/components/seo/*) and also written into the
 * prerendered HTML at build time (vite.config.ts) so crawlers receive the
 * text without executing JavaScript.
 *
 * Editorial rule: explanatory text only. No calculated astrological values
 * (scores, positions, panchang data) may be hard-coded here - those come from
 * the Swiss-Ephemeris backend at run time.
 */
import type { FaqItem } from './site';

export interface TextTable { caption: string; headers: string[]; rows: string[][] }

export interface TextSection {
  h2: string;
  table?: TextTable;
  paragraphs?: string[];
  items?: string[];
  subsections?: { h3: string; paragraphs: string[] }[];
}

export interface RelatedLink { label: string; path: string; blurb: string }

export type ToolKind = 'matching' | 'compatibility' | 'chart' | 'marriage-horoscope';

export interface ToolPageContent {
  kind: ToolKind;
  path: string;
  title: string;
  description: string;
  h1: string;
  breadcrumbLabel: string;
  appName: string;
  keywords: string[];
  intro: string[];
  steps: string[];
  sections: TextSection[];
  faqs: FaqItem[];
  related: RelatedLink[];
  ctaHeading: string;
  ctaText: string;
  lastModified: string; // ISO date of last editorial change
}

export const CONSULT_PATH = '/consultations';

/* ------------------------------------------------------------------ */
/* 1. Kundli matching                                                  */
/* ------------------------------------------------------------------ */
export const KUNDLI_MATCHING: ToolPageContent = {
  kind: 'matching',
  path: '/kundli-matching',
  title: 'Free Kundli Matching for Marriage – 36 Gun Milan Online',
  description:
    'Match kundli by name and date of birth for free. Get your 36-guna Ashtakoot score, manglik check and compatibility report instantly. Try Astro Junction.',
  h1: 'Free Kundli Matching for Marriage (36 Gun Milan)',
  breadcrumbLabel: 'Kundli Matching',
  appName: 'Astro Junction Kundli Matching',
  keywords: ['free kundli matching', 'kundli matching online', 'gun milan online', '36 gun milan', 'marriage kundli matching'],
  intro: [
    'Kundli matching, also called Kundli Milan or Gun Milan, is the traditional Vedic method of comparing two birth charts before marriage. This free tool compares the Moon positions of both partners and scores the match out of 36 points using the eight Ashtakoota factors.',
    'Enter the date, time and place of birth for both people below. The positions are computed with the Swiss Ephemeris on our server, so the result reflects real planetary data rather than an approximation.',
  ],
  steps: [
    'Enter the name, gender, date of birth, time of birth and place of birth for Person 1 (for example the groom).',
    'Enter the same details for Person 2 (for example the bride). Use the exact birth time from the birth certificate if you have it.',
    'Choose “Find place” beside the place field so the latitude and longitude are set, check the time zone, then press “Match Kundli”.',
    'Read the total Gun Milan score, the eight koota scores, and the Manglik, Nadi and Bhakoot dosha notes. Use the explanation under each result to understand what it means.',
  ],
  sections: [
    {
      h2: 'What is Gun Milan in Kundli matching?',
      paragraphs: [
        'Gun Milan is the scoring part of Kundli matching. The system used across most of North and East India is called Ashtakoota, meaning “eight factors”. Each factor looks at a different area of compatibility and carries a fixed maximum number of points. Together they add up to 36, which is why people speak of “36 Gun Milan”.',
        'The scores are calculated from the Moon sign (Rashi) and Moon nakshatra of each partner, because in Vedic astrology the Moon represents the mind, emotions and everyday temperament. This is why an accurate birth time matters: the Moon moves through one nakshatra roughly every day, and a wrong time or date can change the result.',
      ],
    },
    {
      h2: 'The eight Ashtakoota factors (8 kootas) and their points',
      paragraphs: [
        'Each of the eight kootas evaluates a specific dimension of marital harmony and contributes a fixed weight toward the 36-point total.',
      ],
      table: {
        caption: 'Ashtakoota 36 Gun Milan breakdown across the 8 kootas',
        headers: ['Koota', 'Max Points', 'What it evaluates'],
        rows: [
          ['Varna', '1', 'Spiritual and temperamental alignment, ego balance, and mutual respect.'],
          ['Vashya', '2', 'Mutual attraction, adaptability, and natural influence between partners.'],
          ['Tara', '3', 'Birth nakshatra harmony linked to health, fortune, and long-term well-being.'],
          ['Yoni', '4', 'Physical, instinctive, and intimate compatibility based on nakshatra symbolism.'],
          ['Graha Maitri', '5', 'Friendship between the Moon-sign lords, shaping mental bonding and communication.'],
          ['Gana', '6', 'Temperament match across Deva (gentle), Manushya (balanced), and Rakshasa (intense) natures.'],
          ['Bhakoot', '7', 'Relative Moon-sign placement; 2/12, 5/9, and 6/8 positions can create Bhakoot dosha.'],
          ['Nadi', '8', 'Highest-weighted factor for constitution, health, and progeny; same Nadi creates Nadi dosha.'],
        ],
      },
    },
    {
      h2: 'How to read your Gun Milan score (18+ / 24+)',
      paragraphs: [
        'Traditional guidance treats a score below 18 as weak, 18+ (18 to 24 points) as acceptable, 24+ / 25 to 32 points as good, and above 32 as very good. These bands are a rule of thumb, not a final verdict: a high score does not guarantee a happy marriage, and a lower score does not automatically rule one out.',
        'Pay attention to which factors lost points, not only the total. A couple can score 28 and still have Nadi dosha, because eight points are lost in a single factor. Equally, many astrologers recognise cancellation conditions (parihara) that reduce the effect of a dosha, for example when the Moon-sign lords are the same or are friends.',
      ],
    },
    {
      h2: 'Manglik dosha, Nadi dosha and Bhakoot dosha',
      paragraphs: [
        'Along with the 36-point score, this tool reports three commonly examined doshas. Manglik (Kuja) dosha is assessed from the house position of Mars; the houses usually considered are the 1st, 4th, 7th, 8th and 12th (some traditions also include the 2nd). When both partners are Manglik, the effect is generally regarded as balanced.',
        'Nadi dosha and Bhakoot dosha are read from the Ashtakoota factors described above. Where the calculation shows a cancellation rule applies, the result will say so. Treat the notes as informed starting points for a conversation with a qualified astrologer who can look at both complete charts.',
      ],
    },
    {
      h2: 'Why accurate birth details matter',
      paragraphs: [
        'The Moon changes sign about every two and a half days and nakshatra about every day, so a different birth date, a time zone error or a wrong place can shift the Rashi or Nakshatra used for matching. Always enter local birth time (not UTC) and choose the correct city. If the exact time is unknown, treat the result as indicative and consult an astrologer who can rectify the time.',
      ],
    },
    {
      h2: 'What Kundli matching cannot tell you',
      paragraphs: [
        'Gun Milan compares only one aspect of two charts. A thorough reading also considers the seventh house and its lord, Venus and Jupiter, the Navamsa (D9) chart, current planetary periods (dashas) and the people involved. Astrology should support, not replace, conversation, family guidance and good judgement. Nothing on this page is a guarantee or a medical, legal or financial recommendation.',
      ],
    },
  ],
  faqs: [
    { q: 'How many Gunas are needed for marriage?', a: 'Traditionally at least 18 out of 36 Gunas are considered acceptable. Scores of 25 to 32 are viewed as good and above 32 as very good. Astrologers also look at doshas and cancellation rules, so the total score alone is not decisive.' },
    { q: 'Is this Kundli matching really free?', a: 'Yes. You can match two kundlis and read the koota-wise score, Manglik, Nadi and Bhakoot notes without paying. A personal consultation with an astrologer is optional and separate.' },
    { q: 'What happens if the birth time is not known exactly?', a: 'Because the Moon moves about 13 degrees a day, an error of a few hours can sometimes change the nakshatra. Use the time on the birth certificate if available. If it is only approximate, treat the result as indicative and ask an astrologer about birth-time rectification.' },
    { q: 'What is Nadi dosha and does it always stop a marriage?', a: 'Nadi dosha arises when both partners share the same Nadi, so the eight-point Nadi factor scores zero. Traditional texts list cancellation conditions, and many families consult an astrologer for remedies or exceptions rather than treating it as an automatic rejection.' },
    { q: 'Does it work for love marriages and second marriages?', a: 'The calculation is the same for any couple. How much weight to give the result is a personal and family decision, and an astrologer can advise on timing and other factors in the charts.' },
    { q: 'Are my birth details stored?', a: 'The details you type are sent only to calculate the match and are not shown to other users. Please read our Privacy Policy for how data is handled.' },
  ],
  related: [
    { label: 'Marriage horoscope', path: '/marriage-horoscope', blurb: 'Explore 7th-house factors, Venus and marriage timing in your chart.' },
    { label: 'Consult a marriage astrologer', path: '/marriage-astrologer', blurb: 'Review doshas, cancellation rules and timing with a Vedic astrologer.' },
    { label: 'Free Kundli online', path: '/free-kundli', blurb: 'Generate the complete Janam Kundli for either partner.' },
  ],
  ctaHeading: 'Want a human opinion on your match?',
  ctaText: 'Book a consultation with a Vedic astrologer to review both charts, doshas and cancellation rules in detail.',
  lastModified: '2026-12-12',
};

/* ------------------------------------------------------------------ */
/* 2. Marriage compatibility                                           */
/* ------------------------------------------------------------------ */
export const MARRIAGE_COMPATIBILITY: ToolPageContent = {
  kind: 'compatibility',
  path: '/marriage-compatibility',
  title: 'Free Marriage Compatibility Calculator – Vedic Astrology | Astro Junction',
  description:
    'Check marriage compatibility by date of birth using Vedic astrology. See strengths, areas to watch, Manglik status and practical guidance based on a Swiss-Ephemeris Ashtakoota calculation.',
  h1: 'Marriage Compatibility Based on Vedic Astrology',
  breadcrumbLabel: 'Marriage Compatibility',
  appName: 'Astro Junction Marriage Compatibility Calculator',
  keywords: ['marriage compatibility', 'marriage compatibility by date of birth', 'marriage horoscope', 'online marriage matching', 'Vedic astrology compatibility'],
  intro: [
    'Marriage compatibility in Vedic astrology is about how two people’s temperaments, values and life rhythms fit together. This calculator uses the Ashtakoota method and presents the outcome as strengths, areas that need attention and practical suggestions, instead of only a single number.',
    'Enter birth details for both partners. If you only want the traditional 36-point score table, use the dedicated Kundli matching page linked below the form.',
  ],
  steps: [
    'Fill in the first partner’s name, gender, date, time and place of birth.',
    'Fill in the second partner’s details in the same way. Use “Find place” so the coordinates are set correctly, and check the time zone.',
    'Press “Check compatibility”. The server calculates both Moon positions and the eight Ashtakoota factors.',
    'Review the overall rating, the factors that support the match, the factors to discuss, and the dosha notes. Follow the link to Kundli matching for the full score table.',
  ],
  sections: [
    {
      h2: 'What does marriage compatibility mean in Vedic astrology?',
      paragraphs: [
        'In the Vedic tradition a marriage is seen as a long partnership between two families as well as two individuals. Astrologers therefore study several layers: the temperament shown by the Moon, the state of the seventh house of partnership, the condition of Venus and Jupiter, and the planetary periods running for each person.',
        'The Ashtakoota system is the most accessible layer, because it can be computed from just the Moon sign and nakshatra of each partner. This calculator uses that layer and explains each result in plain language.',
      ],
    },
    {
      h2: 'Important factors that influence compatibility',
      subsections: [
        { h3: 'Mental and emotional match', paragraphs: ['Graha Maitri (friendship of the Moon-sign lords) and Gana (temperament) describe how naturally two people think and react. A strong result here suggests easier communication; a weak one suggests the couple should agree on how to handle disagreements.'] },
        { h3: 'Physical and instinctive harmony', paragraphs: ['Yoni and Vashya describe attraction, comfort and the way partners influence each other. They are traditionally linked with intimacy and day-to-day ease.'] },
        { h3: 'Health, family and prosperity', paragraphs: ['Nadi and Bhakoot carry the most weight (8 and 7 points) because classical texts connect them with health, children and the stability of the household. For this reason Nadi dosha and Bhakoot dosha are examined carefully.'] },
        { h3: 'Mars and Manglik dosha', paragraphs: ['The house placement of Mars is checked for both partners. Where both or neither are Manglik, the placement is generally treated as balanced. If only one partner is Manglik, astrologers often suggest looking at cancellation conditions and the rest of the chart before drawing a conclusion.'] },
        { h3: 'Beyond the Moon', paragraphs: ['Strong compatibility also depends on the seventh house and its lord, Venus for harmony and Jupiter for wisdom and growth, the Navamsa chart, and the planetary periods of each partner. A consultation can cover these aspects; the calculator on this page does not.'] },
      ],
    },
    {
      h2: 'How the results are presented',
      paragraphs: [
        'The overall rating uses the same Ashtakoota total as the Kundli matching tool. Each factor is labelled as a strength when it scores well, or as an area to discuss when it scores low. Doshas are shown separately with the reason and any cancellation noted by the calculation.',
        'The suggestions are general, practical pointers such as talking openly about expectations or seeking an astrologer’s opinion where a dosha is present. They are not predictions, and they never replace professional advice.',
      ],
    },
    {
      h2: 'Using the result sensibly',
      paragraphs: [
        'Treat the result as one input among many. Shared values, finances, family circumstances, health and the way two people communicate matter at least as much as the chart. If a result worries you, speak to an experienced astrologer and to the people you trust before making any decision. Astro Junction does not claim that any astrological result guarantees success or failure in marriage.',
      ],
    },
  ],
  faqs: [
    { q: 'How do I check marriage compatibility by date of birth?', a: 'Enter the date, time and place of birth for both partners. The calculator finds each Moon sign and nakshatra and applies the eight Ashtakoota factors. A time and place are needed because the date alone cannot fix the Moon’s nakshatra reliably.' },
    { q: 'What is the difference between this page and Kundli matching?', a: 'Both use the same Ashtakoota calculation. This page summarises the outcome as strengths, points to discuss and dosha notes. The Kundli matching page shows the traditional 36-point score table factor by factor.' },
    { q: 'Is a low score a reason not to marry?', a: 'Not by itself. Traditional guidance uses scores as a rough guide, and astrologers consider doshas, cancellation rules, the full charts and the circumstances of the couple. Please use the result as a basis for discussion, not a final decision.' },
    { q: 'What if only one partner is Manglik?', a: 'Many astrologers examine the exact Mars placement, its strength and the cancellation conditions in both charts. A consultation can clarify whether any remedy is traditionally advised.' },
    { q: 'Can the same result be used for different traditions?', a: 'This tool follows the Ashtakoota system in common use across North and East India. South Indian traditions use a related Dasha Koota system, so regional customs may differ and an astrologer from your tradition can advise.' },
  ],
  related: [
    { label: 'Kundli matching (36 Gun Milan)', path: '/kundli-matching', blurb: 'See the traditional factor-wise score table.' },
    { label: 'Free birth chart', path: '/birth-chart', blurb: 'View each partner’s planetary positions.' },
    { label: 'Astrology blog', path: '/blogs', blurb: 'Read guides on doshas and compatibility.' },
  ],
  ctaHeading: 'Discuss your compatibility with an astrologer',
  ctaText: 'An astrologer can review the seventh house, Navamsa and planetary periods that a calculator cannot cover.',
  lastModified: '2026-12-12',
};

/* ------------------------------------------------------------------ */
/* 3. Birth chart                                                      */
/* ------------------------------------------------------------------ */
export const BIRTH_CHART: ToolPageContent = {
  kind: 'chart',
  path: '/birth-chart',
  title: 'Free Birth Chart Online – Vedic Astrology Kundli | Astro Junction',
  description:
    'Generate your free Vedic birth chart (Janam Kundli) online. See your Lagna, Moon sign, nakshatra and planet positions by house, calculated with the Swiss Ephemeris.',
  h1: 'Free Birth Chart & Vedic Kundli Online',
  breadcrumbLabel: 'Birth Chart',
  appName: 'Astro Junction Birth Chart Calculator',
  keywords: ['free birth chart', 'online kundli', 'birth chart calculator', 'Vedic birth chart', 'Janam Kundli online'],
  intro: [
    'A birth chart, known in India as a Janam Kundli or Janma Patrika, is a map of the sky at the exact moment and place you were born. This free tool calculates your Vedic (sidereal) chart and shows your ascendant, Moon sign, nakshatra and the position of each planet in the twelve houses.',
    'Enter your date, time and place of birth. The calculation runs on our server with the Swiss Ephemeris, so the planetary positions are astronomical data and not estimates.',
  ],
  steps: [
    'Enter your date of birth and your time of birth in local time, as written on your birth record.',
    'Type your birth city and press “Find place” so the latitude and longitude are filled in, then confirm the time zone.',
    'Press “Generate birth chart”. The server computes the ascendant and the sidereal positions of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu.',
    'Read the summary, the planet table and the explanations below to understand what each part means.',
  ],
  sections: [
    {
      h2: 'What is a Vedic birth chart?',
      paragraphs: [
        'Vedic astrology (Jyotish) uses the sidereal zodiac, which is anchored to the fixed stars, whereas Western astrology normally uses the tropical zodiac anchored to the seasons. The two differ today by roughly 24 degrees, which is why your Vedic Sun sign is often the sign before your Western one. Vedic charts conventionally use the Lahiri ayanamsha, the standard in India.',
        'The Kundli divides the sky into twelve houses (bhavas) starting from the ascendant (Lagna), the zodiac sign rising on the eastern horizon at birth. Each planet is then placed in a sign and a house, and each sign and house describes an area of life.',
      ],
    },
    {
      h2: 'The key parts of your chart',
      subsections: [
        { h3: 'Lagna (ascendant)', paragraphs: ['The rising sign sets the first house and the structure of the whole chart. It is the most time-sensitive element: it changes about every two hours, so an accurate birth time matters most here.'] },
        { h3: 'Rashi (Moon sign)', paragraphs: ['In Vedic astrology the Moon sign is as important as the ascendant. It describes your mind and emotional nature and is the basis for Kundli matching and for many predictive techniques.'] },
        { h3: 'Nakshatra', paragraphs: ['The Moon’s position is further divided into 27 nakshatras of 13°20′ each, and each nakshatra into four padas. Your birth nakshatra determines your starting Vimshottari dasha and is used for naming and compatibility.'] },
        { h3: 'Planets in houses', paragraphs: ['The house a planet occupies shows the life area it influences — for example the 2nd house relates to resources and speech, the 7th to partnership, and the 10th to career. A planet marked retrograde (R) appears to move backwards from Earth’s viewpoint.'] },
        { h3: 'Rahu and Ketu', paragraphs: ['These are the lunar nodes, mathematical points where the Moon’s orbit crosses the ecliptic. They are always opposite each other and are treated as shadow planets in Jyotish.'] },
      ],
    },
    {
      h2: 'How to read the results',
      paragraphs: [
        'Start with the Lagna and Moon sign, then look at which houses hold the most planets. A cluster of planets in one house usually emphasises that area of life. Next, note the retrograde marks and the nakshatra of the Moon.',
        'A birth chart describes tendencies and timing, not fixed outcomes. Interpretation depends on aspects, planetary strength, divisional charts such as the Navamsa and the running dasha, which an astrologer reviews together. Use the table as a reliable starting point rather than a prediction.',
      ],
    },
    {
      h2: 'Why accurate birth details are essential',
      paragraphs: [
        'A difference of a few minutes can move the ascendant degree, and a difference of a few hours can change the Lagna sign altogether. Use the local time of birth and the correct birth city. If you only know the approximate time, an astrologer can use life events to rectify it.',
      ],
    },
  ],
  faqs: [
    { q: 'Is the birth chart calculator free?', a: 'Yes. You can generate and read your Vedic birth chart without paying. Consultations with an astrologer are optional and separate.' },
    { q: 'What is the difference between a Janam Kundli and a Western birth chart?', a: 'A Janam Kundli uses the sidereal zodiac with an ayanamsha correction and is read with houses, nakshatras and dashas. A Western chart uses the tropical zodiac. The planets are the same, but signs differ by about 24 degrees today.' },
    { q: 'Why is my birth time so important?', a: 'The ascendant changes sign roughly every two hours and the house positions of all planets depend on it. Even a small error can shift house placements.' },
    { q: 'Does the tool show dashas and yogas?', a: 'This page focuses on the core chart: ascendant, Moon sign, nakshatra and planet positions. Detailed dasha periods and divisional charts are part of the full report available after signing in, or in a consultation.' },
    { q: 'Can I generate a chart without knowing my exact birth time?', a: 'You can try an approximate time, but the ascendant and house positions may be wrong. Planet signs are less sensitive, except for the Moon, which can change sign in a few hours. An astrologer can help rectify an uncertain birth time.' },
  ],
  related: [
    { label: 'Kundli matching', path: '/kundli-matching', blurb: 'Compare two charts for marriage.' },
    { label: 'Marriage compatibility', path: '/marriage-compatibility', blurb: 'Understand the factors that shape a marriage.' },
    { label: 'Daily horoscope', path: '/horoscope/aries-today', blurb: 'Read today’s horoscope for your Moon sign.' },
  ],
  ctaHeading: 'Get your chart interpreted by an astrologer',
  ctaText: 'Book a consultation to understand your dashas, yogas and the next favourable periods in your chart.',
  lastModified: '2026-12-12',
};

export const MARRIAGE_HOROSCOPE: ToolPageContent = {
  kind: 'marriage-horoscope',
  path: '/marriage-horoscope',
  title: 'Free Marriage Horoscope – When Will I Get Married?',
  description:
    'Get a free marriage prediction from your birth chart: likely marriage timing, 7th-house analysis and doshas to check. Ask our astrologers for details.',
  h1: 'Free Marriage Horoscope & Marriage Prediction',
  breadcrumbLabel: 'Marriage Horoscope',
  appName: 'Astro Junction Marriage Horoscope',
  keywords: ['marriage horoscope', 'marriage astrology free', 'when will i get married astrology', 'marriage prediction by date of birth'],
  intro: [
    'Your Vedic marriage horoscope looks beyond surface sun signs to examine the 7th house (Kalatra Bhava), Venus (Shukra), Jupiter (Guru), and the planetary periods (dashas) active in your Janam Kundli.',
    'Enter your birth date, time and place below to compute your sidereal chart with the Swiss Ephemeris and see the key planetary placements connected to marriage and partnership.',
  ],
  steps: [
    'Enter your date, exact local time and place of birth, then select “Find place” so your coordinates and time zone are set.',
    'Press “Check marriage chart” to calculate your Lagna, Moon sign, 7th-house planets, Venus, Jupiter and Mars placement.',
    'Review the 7th-house, Venus and Manglik notes below, then compare two charts with Kundli matching or book a marriage astrologer for Dasha timing.',
  ],
  sections: [
    {
      h2: 'The 7th house and Venus in marriage astrology',
      paragraphs: [
        'In Vedic astrology, the 7th house from the Lagna (ascendant) governs marriage, committed partnership, and the nature of your spouse. Astrologers inspect the sign in the 7th house, any planets occupying or aspecting it, and the strength and house placement of the 7th-house lord.',
        'Venus (Shukra) is the natural significator (karaka) of love, romance, marital harmony, and comfort, while Jupiter (Guru) traditionally signifies wisdom, stability, and family growth (especially in female charts). A well-placed Venus and supportive 7th lord point to smoother partnership dynamics, whereas afflictions often call for patience and conscious communication.',
      ],
    },
    {
      h2: 'How marriage timing is read from Dashas and transits',
      paragraphs: [
        'To estimate when marriage is most likely, Jyotish combines the Vimshottari Mahadasha and Antardasha (planetary periods) with the slow transits of Jupiter and Saturn. Periods ruled by the 7th lord, Venus, Jupiter, or planets strongly linked to the 2nd, 7th, or 11th houses are classically favourable windows.',
        'Because Dasha timing depends on your exact Lagna degree and Navamsa (D9) chart, an automated chart overview shows your natal placements while a qualified marriage astrologer interprets the exact timing window.',
      ],
    },
    {
      h2: 'Common marriage doshas to check',
      subsections: [
        { h3: 'Manglik (Kuja) dosha', paragraphs: ['Occurs when Mars occupies the 1st, 4th, 7th, 8th, or 12th house from the Lagna (some traditions also check the 2nd and Moon chart). It can indicate strong energy or friction in partnership unless balanced by the partner’s chart or natural cancellation rules.'] },
        { h3: 'Saturn or Rahu-Ketu influence on the 7th house', paragraphs: ['Saturn’s aspect or placement in the 7th house is classically linked with delayed or mature, steady marriages, while Rahu or Ketu along the 1st–7th axis can bring unconventional timing or lessons in expectations.'] },
        { h3: 'Nadi and Bhakoot doshas in partner matching', paragraphs: ['Once you have a prospective partner, Kundli matching checks Nadi (8 points) and Bhakoot (7 points) between both Moon signs to catch compatibility or health concerns early.'] },
      ],
    },
  ],
  faqs: [
    { q: 'Can my birth chart show when I will get married?', a: 'Your chart highlights the 7th house, Venus, Jupiter and the Nakshatra-based Vimshottari dasha sequence. Combining these with Jupiter and Saturn transits helps an astrologer identify likely marriage windows, though astrology indicates tendencies rather than fixed dates.' },
    { q: 'Why do both the 7th house and Venus matter?', a: 'The 7th house and its lord describe the partnership contract and spouse characteristics in your specific chart, while Venus reflects affection, harmony and attraction across every chart.' },
    { q: 'Does Manglik dosha mean marriage will fail?', a: 'No. Manglik dosha is very common and has several classical cancellation rules (parihara), including when both partners carry it or when benefic planets aspect Mars.' },
    { q: 'Should I check Kundli matching as well as my marriage horoscope?', a: 'Yes. Your individual marriage horoscope shows your own relationship themes and timing, while Kundli matching compares both partners’ Moon signs and doshas together.' },
  ],
  related: [
    { label: 'Kundli matching (36 Gun Milan)', path: '/kundli-matching', blurb: 'Compare two birth charts across all 8 Ashtakoota factors and doshas.' },
    { label: 'Talk to a marriage astrologer', path: '/marriage-astrologer', blurb: 'Get a 1-on-1 reading on marriage timing, delays and compatibility.' },
    { label: 'Free Kundli online', path: '/free-kundli', blurb: 'Generate your complete Janam Kundli and planetary table.' },
  ],
  ctaHeading: 'Want personal timing from a marriage astrologer?',
  ctaText: 'An experienced Vedic astrologer can examine your 7th lord, Navamsa (D9) chart and running Mahadasha to explain likely timing and remedies.',
  lastModified: '2026-12-12',
};

export const FREE_KUNDLI: ToolPageContent = {
  kind: 'chart',
  path: '/free-kundli',
  title: 'Free Kundli Online – Janam Kundli by Date of Birth',
  description:
    'Create your free janam kundli online with date, time and place of birth. Get your birth chart, planetary positions, dasha and doshas instantly.',
  h1: 'Free Janam Kundli Online',
  breadcrumbLabel: 'Free Kundli',
  appName: 'Astro Junction Free Kundli Generator',
  keywords: ['free kundli online', 'janam kundli by date of birth', 'birth chart online free', 'vedic kundli generator'],
  intro: [
    'Create your free Janam Kundli (Vedic birth chart) using your date, time and place of birth. Powered by the Swiss Ephemeris and Lahiri ayanamsha, this tool computes your Lagna (ascendant), Moon sign (Rashi), birth nakshatra and planetary house positions.',
    'Use the chart below to understand your core planetary placements, learn how Vimshottari Dasha works, and jump directly to Kundli matching or marriage horoscope analysis.',
  ],
  steps: [
    'Enter your date of birth and local time of birth as recorded on your birth certificate.',
    'Type your birth city and click “Find place” to auto-fill latitude, longitude and time zone.',
    'Click “Generate birth chart” to view your Lagna, Rashi, Nakshatra and all nine Vedic grahas across the twelve houses.',
  ],
  sections: [
    {
      h2: 'How to read your Janam Kundli',
      subsections: [
        { h3: 'Start with Lagna (1st house) and Moon sign (Rashi)', paragraphs: ['Your Lagna sets the entire 12-house map of your life, from self (1st) and wealth (2nd) to partnership (7th) and career (10th). Your Moon sign (Rashi) shows emotional temperament and forms the anchor for Ashtakoota Kundli matching.'] },
        { h3: 'Check planetary houses, signs and retrograde motion', paragraphs: ['Each planet brings its natural energy into the house it occupies. Planets marked (R) are retrograde—appearing to move backward from Earth—which Jyotish associates with deeper inward review of that planet’s themes.'] },
        { h3: 'Review Rahu, Ketu and key doshas', paragraphs: ['The lunar nodes Rahu and Ketu always sit opposite each other (180° apart) and highlight karmic growth areas. Astrologers also inspect Mars placement (for Manglik dosha) and Saturn’s position relative to your Moon (for Sade Sati).'] },
      ],
    },
    {
      h2: 'Vimshottari Dasha explained',
      paragraphs: [
        'In Vedic astrology, a birth chart shows your lifelong potential, while Dashas show when those themes activate. The Vimshottari Dasha system divides a 120-year cycle across nine planetary rulers (Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury).',
        'Your starting Mahadasha is determined directly by the Moon’s exact degree and nakshatra at birth, and each Mahadasha is subdivided into Antardashas (sub-periods). Even a short difference in birth time can shift your Lagna or Moon nakshatra, which is why accurate birth details are essential.',
      ],
    },
    {
      h2: 'From Janam Kundli to marriage compatibility',
      paragraphs: [
        'Once you know your Moon sign, nakshatra and Mars placement from your Janam Kundli, you can evaluate marriage timing on our marriage horoscope page or compare two charts side by side with 36 Gun Milan.',
      ],
    },
  ],
  faqs: [
    { q: 'What details do I need to make a free Janam Kundli online?', a: 'You need your date of birth, exact local time of birth, and birth city/town so the server can resolve coordinates and time zone.' },
    { q: 'Which ayanamsha does Astro Junction use?', a: 'Astro Junction calculates sidereal planetary positions with the Swiss Ephemeris using the standard Lahiri ayanamsha.' },
    { q: 'How is Dasha calculated in a Janam Kundli?', a: 'The starting Vimshottari Mahadasha and balance of years at birth are calculated from the Moon’s exact nakshatra longitude at the moment of birth.' },
    { q: 'Can I use this Kundli for marriage matching?', a: 'Yes. Knowing your Moon sign, nakshatra and Manglik status helps you understand your chart, and our Kundli matching tool lets you compare two partners’ charts directly.' },
  ],
  related: [
    { label: 'Kundli matching (36 Gun Milan)', path: '/kundli-matching', blurb: 'Match two Janam Kundlis for marriage compatibility and doshas.' },
    { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'Inspect your 7th house, Venus and marriage timing indicators.' },
    { label: 'Talk to a marriage astrologer', path: '/marriage-astrologer', blurb: 'Book a detailed Dasha, Yoga and compatibility consultation.' },
  ],
  ctaHeading: 'Need a full Dasha and Dosha reading?',
  ctaText: 'Consult an Astro Junction astrologer for a complete analysis of your Vimshottari Mahadasha, divisional charts (D9/D10) and remedies.',
  lastModified: '2026-12-12',
};

export const MARRIAGE_ASTROLOGER_PAGE = {
  path: '/marriage-astrologer',
  title: 'Talk to a Marriage Astrologer Online – Astro Junction',
  description:
    'Consult an experienced Vedic marriage astrologer online for kundli matching, delays in marriage and compatibility. Chat or call – book in minutes.',
  h1: 'Consult a Marriage Astrologer Online',
  breadcrumbLabel: 'Marriage Astrologer',
  lastModified: '2026-12-12',
};

export const TOOL_PAGES: ToolPageContent[] = [KUNDLI_MATCHING, MARRIAGE_HOROSCOPE, FREE_KUNDLI, MARRIAGE_COMPATIBILITY, BIRTH_CHART];

/* ------------------------------------------------------------------ */
/* 4. Zodiac profiles (evergreen text only; daily text comes from API) */
/* ------------------------------------------------------------------ */
export interface ZodiacProfile {
  id: string;            // api sign id, url slug prefix
  name: string;
  sanskrit: string;      // Vedic Rashi name
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
  ruler: string;
  about: string;
  career: string;
  money: string;
  love: string;
  health: string;
}

export const ZODIAC_PROFILES: ZodiacProfile[] = [
  { id: 'aries', name: 'Aries', sanskrit: 'Mesha', symbol: '♈', element: 'Fire', modality: 'Cardinal', ruler: 'Mars',
    about: 'Mesha is the first sign of the zodiac. Ruled by Mars, it is associated with initiative, courage and a direct style.',
    career: 'Aries thrives where it can start things and lead. Roles with targets, competition or independence suit the sign, while long approval chains can frustrate it.',
    money: 'Mars-ruled impulse can lead to quick spending decisions. Pausing before large purchases is the classic advice for this sign.',
    love: 'Aries is open and enthusiastic in relationships and values honesty. Patience with a partner’s slower pace helps avoid friction.',
    health: 'Head, muscles and energy levels are traditionally linked to Mesha. Balanced exercise and rest matter more than bursts of effort.' },
  { id: 'taurus', name: 'Taurus', sanskrit: 'Vrishabha', symbol: '♉', element: 'Earth', modality: 'Fixed', ruler: 'Venus',
    about: 'Vrishabha is ruled by Venus and associated with stability, comfort and steady persistence.',
    career: 'Taurus does well in work that rewards consistency: finance, the arts, food, property and craft. Sudden change tends to be unwelcome.',
    money: 'The sign prefers saving and building assets slowly. Comfort spending is its main temptation.',
    love: 'Loyal and sensual, Taurus values security and gestures of care. Stubbornness during disagreements is the area to watch.',
    health: 'Throat, neck and metabolism are classically associated with Vrishabha. Regular routines and moderate eating support well-being.' },
  { id: 'gemini', name: 'Gemini', sanskrit: 'Mithuna', symbol: '♊', element: 'Air', modality: 'Mutable', ruler: 'Mercury',
    about: 'Mithuna is ruled by Mercury and linked with communication, curiosity and adaptability.',
    career: 'Writing, teaching, media, sales and technology fit Gemini’s love of information. Variety keeps the sign engaged.',
    money: 'Multiple small income streams are typical. Scattered focus can make long-term planning harder.',
    love: 'Conversation is central to Gemini’s relationships. Clear, consistent communication builds trust.',
    health: 'Lungs, nerves and hands are associated with Mithuna. Mental rest and sleep are important for the restless mind.' },
  { id: 'cancer', name: 'Cancer', sanskrit: 'Karka', symbol: '♋', element: 'Water', modality: 'Cardinal', ruler: 'Moon',
    about: 'Karka is ruled by the Moon and tied to emotion, care and home life.',
    career: 'Caring professions, hospitality, education and family business suit Cancer. A supportive workplace brings out its best.',
    money: 'The sign tends to save for family security. Emotional spending can occur during stressful phases.',
    love: 'Deeply devoted, Cancer needs emotional safety. Moodiness is eased by open conversation.',
    health: 'Digestion and the chest are traditionally associated with Karka, and emotional state strongly influences well-being.' },
  { id: 'leo', name: 'Leo', sanskrit: 'Simha', symbol: '♌', element: 'Fire', modality: 'Fixed', ruler: 'Sun',
    about: 'Simha is ruled by the Sun and associated with leadership, generosity and visibility.',
    career: 'Management, performance, politics and entrepreneurship suit Leo. Recognition motivates the sign.',
    money: 'Leo spends generously on people and status. A fixed budget keeps generosity sustainable.',
    love: 'Warm and loyal, Leo values appreciation. Pride can delay apologies, so humility strengthens bonds.',
    health: 'Heart, spine and vitality are linked to Simha. Regular activity and stress management are emphasised.' },
  { id: 'virgo', name: 'Virgo', sanskrit: 'Kanya', symbol: '♍', element: 'Earth', modality: 'Mutable', ruler: 'Mercury',
    about: 'Kanya is ruled by Mercury and associated with analysis, service and attention to detail.',
    career: 'Healthcare, accounting, research, editing and quality-focused work suit Virgo. Over-criticism of self and others is the common pitfall.',
    money: 'Careful budgeting comes naturally. Worry about small expenses can overshadow larger opportunities.',
    love: 'Virgo shows love through practical help. Accepting imperfection in a partner supports harmony.',
    health: 'Digestion and the intestines are associated with Kanya, and anxiety often shows up physically.' },
  { id: 'libra', name: 'Libra', sanskrit: 'Tula', symbol: '♎', element: 'Air', modality: 'Cardinal', ruler: 'Venus',
    about: 'Tula is ruled by Venus and linked with balance, fairness and partnership.',
    career: 'Law, design, diplomacy, counselling and partnerships suit Libra. Indecision under pressure is the usual hurdle.',
    money: 'Libra enjoys refined purchases. Joint finances work best with clear agreements.',
    love: 'Relationship-oriented and gracious, Libra values harmony. Avoiding conflict can delay needed conversations.',
    health: 'Kidneys and lower back are traditionally associated with Tula. Balanced routines help.' },
  { id: 'scorpio', name: 'Scorpio', sanskrit: 'Vrischika', symbol: '♏', element: 'Water', modality: 'Fixed', ruler: 'Mars',
    about: 'Vrischika is ruled by Mars and associated with intensity, research and transformation.',
    career: 'Investigation, medicine, finance, psychology and strategic roles suit Scorpio. The sign prefers depth over breadth.',
    money: 'Scorpio is private and strategic about money. Shared resources and inheritance matters are themes of the sign.',
    love: 'Passionate and loyal, Scorpio needs trust. Jealousy and secrecy are the areas to work on.',
    health: 'Reproductive and excretory systems are classically linked to Vrischika. Emotional release supports health.' },
  { id: 'sagittarius', name: 'Sagittarius', sanskrit: 'Dhanu', symbol: '♐', element: 'Fire', modality: 'Mutable', ruler: 'Jupiter',
    about: 'Dhanu is ruled by Jupiter and associated with learning, optimism and travel.',
    career: 'Teaching, law, publishing, travel and advisory roles suit Dhanu. Restriction of freedom reduces motivation.',
    money: 'Optimism can lead to over-commitment. Planning for long-term goals balances the sign’s generosity.',
    love: 'Honest and adventurous, Sagittarius values freedom and shared ideals. Bluntness may need softening.',
    health: 'Hips and thighs are associated with Dhanu. Outdoor activity suits the sign.' },
  { id: 'capricorn', name: 'Capricorn', sanskrit: 'Makara', symbol: '♑', element: 'Earth', modality: 'Cardinal', ruler: 'Saturn',
    about: 'Makara is ruled by Saturn and associated with discipline, structure and long-term ambition.',
    career: 'Administration, engineering, government and business building suit Makara. Progress is typically steady and earned.',
    money: 'The sign is prudent and plans for the future. Work-life balance is the common challenge.',
    love: 'Reserved but committed, Makara shows care through responsibility. Expressing feelings openly deepens relationships.',
    health: 'Knees, bones and skin are traditionally linked to Makara. Consistent rest and joint care are emphasised.' },
  { id: 'aquarius', name: 'Aquarius', sanskrit: 'Kumbha', symbol: '♒', element: 'Air', modality: 'Fixed', ruler: 'Saturn',
    about: 'Kumbha is ruled by Saturn and associated with originality, community and independent thinking.',
    career: 'Technology, research, social causes and unconventional fields suit Kumbha. Teamwork with shared vision works well.',
    money: 'Aquarius is practical with long-term plans and open to new financial tools, though emotional detachment can hide risk.',
    love: 'Friendship is the base of Aquarius relationships. Space and intellectual connection matter.',
    health: 'Circulation and ankles are associated with Kumbha. Varied routines and social activity support well-being.' },
  { id: 'pisces', name: 'Pisces', sanskrit: 'Meena', symbol: '♓', element: 'Water', modality: 'Mutable', ruler: 'Jupiter',
    about: 'Meena is ruled by Jupiter and associated with intuition, compassion and imagination.',
    career: 'Healing, arts, music, spirituality and service roles suit Meena. Clear boundaries prevent burnout.',
    money: 'The sign can be generous to a fault. A simple savings habit protects against drift.',
    love: 'Romantic and empathetic, Pisces gives deeply. Idealising a partner can lead to disappointment, so grounded expectations help.',
    health: 'Feet and the immune system are traditionally linked with Meena. Sleep and calm routines are central.' },
];

const HOROSCOPE_CATEGORY_LABELS: [RegExp, string][] = [
  [/cosmic|general|overall|daily|pulse/i, 'Today at a glance'],
  [/career|work|job|profession/i, 'Career'],
  [/financ|money|wealth/i, 'Money'],
  [/love|relation|romanc|marriage/i, 'Love and relationships'],
  [/health|wellness|well-being/i, 'Health and wellness'],
];
export function horoscopeCategoryLabel(c: string): string {
  return HOROSCOPE_CATEGORY_LABELS.find(([re]) => re.test(c))?.[1] || c.replace(/[_-]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

export function zodiacSlug(id: string): string { return `${id}-today`; }
export function zodiacPath(id: string): string { return `/horoscope/${zodiacSlug(id)}`; }
export function zodiacFromSlug(slug: string): ZodiacProfile | undefined {
  const m = /^([a-z]+)-today$/.exec(slug);
  return m ? ZODIAC_PROFILES.find((z) => z.id === m[1]) : undefined;
}

/** Signs of the same element plus the next sign, used for "related signs" links. */
export function relatedZodiac(id: string): ZodiacProfile[] {
  const me = ZODIAC_PROFILES.find((z) => z.id === id);
  if (!me) return [];
  const idx = ZODIAC_PROFILES.indexOf(me);
  const sameElement = ZODIAC_PROFILES.filter((z) => z.element === me.element && z.id !== id);
  const next = ZODIAC_PROFILES[(idx + 1) % 12];
  return [...sameElement, next].slice(0, 3);
}

/* ------------------------------------------------------------------ */
/* 5. Panjika glossary (static explanations)                           */
/* ------------------------------------------------------------------ */
export const PANJIKA_TERMS: { term: string; text: string }[] = [
  { term: 'Tithi', text: 'A lunar day, one of 30 in a lunar month, defined by the Moon’s angular distance from the Sun. It can begin and end at any time of the day.' },
  { term: 'Nakshatra', text: 'The lunar mansion the Moon occupies. There are 27, each spanning 13°20′ of the zodiac.' },
  { term: 'Yoga', text: 'One of 27 divisions based on the combined longitudes of the Sun and Moon.' },
  { term: 'Karana', text: 'Half of a Tithi. There are 11 karanas, four fixed and seven repeating.' },
  { term: 'Rahu Kaal', text: 'A period of about 90 minutes each day traditionally avoided for starting new ventures. Its timing depends on the weekday and local sunrise and sunset.' },
  { term: 'Abhijit Muhurat', text: 'The auspicious interval around local midday, generally the eighth of the 15 daytime muhurtas.' },
];

/* ------------------------------------------------------------------ */
/* 6. Homepage copy                                                    */
/* ------------------------------------------------------------------ */
export const HOME = {
  title: 'Astro Junction – Online Astrology, Kundli & Horoscope',
  description:
    'Astro Junction offers Vedic astrology online – free kundli matching, daily horoscope, panjika and consultations with experienced astrologers.',
  h1: 'Astro Junction – Vedic Astrology, Kundli Matching & Horoscopes',
  intro:
    'Astro Junction brings classical Vedic astrology and Swiss-Ephemeris calculations together in one place. Use free tools for Kundli matching and your birth chart, read your daily horoscope and Rashifal, check the Panjika, or speak to an astrologer.',
  features: [
    { h2: 'Free Kundli matching and Gun Milan', text: 'Compare two birth charts with the 36-point Ashtakoota system and see Manglik, Nadi and Bhakoot dosha notes.', path: '/kundli-matching', label: 'Match Kundli online' },
    { h2: 'Free marriage horoscope and timing', text: 'Examine your 7th house, Venus, Jupiter, doshas and likely marriage timing directly from your birth chart.', path: '/marriage-horoscope', label: 'Check marriage horoscope' },
    { h2: 'Free Janam Kundli online', text: 'Generate your Vedic birth chart with Lagna, Moon sign, nakshatra, planetary positions and Dasha insights.', path: '/free-kundli', label: 'Create free Kundli' },
    { h2: 'Talk to a marriage astrologer', text: 'Consult an experienced Vedic astrologer online for kundli matching, marriage delays and compatibility.', path: '/marriage-astrologer', label: 'Consult a marriage astrologer' },
    { h2: 'Daily horoscope and Rashifal', text: 'Read today’s horoscope for each of the twelve zodiac signs, with career, money, love and health guidance.', path: '/horoscope/aries-today', label: 'Read daily horoscope' },
    { h2: 'Today’s Panjika and Shubh Muhurat', text: 'Check the day’s Tithi, Nakshatra, Yoga, Karana, sunrise-sunset and auspicious timings by city.', path: '/panjika', label: 'Open today’s Panjika' },
  ],
};

/* ------------------------------------------------------------------ */
/* 7. FAQ page (single source for visible list + FAQPage JSON-LD)     */
/* ------------------------------------------------------------------ */
export const FAQ_PAGE = {
  path: '/faq',
  title: 'FAQ – Kundli, Consultations & Payments | Astro Junction',
  description:
    'Answers to common questions about Astro Junction – how consultations work, kundli accuracy, payments, refunds and privacy.',
  h1: 'Frequently Asked Questions',
};

export const FAQ_ITEMS_EN: FaqItem[] = [
  { q: 'How accurate are the horoscope and planetary calculations on AstroJunction?', a: 'AstroJunction leverages the world-renowned Swiss Ephemeris engine integrated with high-precision sidereal algorithms (Lahiri / Krishnamurti / Raman ayanamshas). Calculations have an astronomical precision down to 0.001 arcseconds, replicating the gold standard used by NASA astronomical tables and canonical Vedic scholars.' },
  { q: 'What birth information is necessary to generate a complete Kundli?', a: 'To calculate an accurate Janma Kundli (natal chart), you need your exact Date of Birth, Time of Birth (including minutes), and Place of Birth (City/State/Country). Exact coordinates and timezone offsets are automatically resolved by our planetary geocoding engine.' },
  { q: 'How does the 36-Gunas Ashta Koota Matchmaking algorithm work?', a: 'Our matchmaking module computes the 8 classical Vedic Kootas: Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8), adding up to 36 points. It also checks for Manglik Dosha and provides specific Shanti remedies and cancelation exceptions (Pariharas).' },
  { q: 'What is the 25-Year Vedic Destiny Roadmap?', a: 'The 25-Year Roadmap analyzes your active and upcoming Vimshottari Mahadasha and Antardasha periods. It projects career inflection points, wealth accumulation phases, relationship transitions, and health vigilance windows across customizable 1 to 25-year horizons.' },
  { q: 'Are my birth details and personal consultations private?', a: 'Yes, 100%. We employ 256-bit TLS encryption in transit and secure database hashing at rest. Your birth time, chart details, and astrological questions are never sold, rented, or shared with third-party advertisers.' },
  { q: 'How do I book a personalized consultation with a certified Daivajna?', a: 'Visit the Consultations tab from the navigation bar. You can choose from our experienced panel of certified Vedic astrologers, select your focus area (Career, Marriage, Wealth, Health), and schedule an encrypted 1-on-1 session.' },
  { q: 'How do payments for consultations and premium plans work?', a: 'Prices are shown in the Consultations section before you pay, and payment is completed through our online payment gateway at checkout. A confirmation and invoice reference are shown after a successful payment. If a payment fails or you have a billing question, contact us through the Contact option in the footer.' },
  { q: 'Can I get a refund for a consultation or plan?', a: 'Refund eligibility is governed by our Terms & Conditions, which you should read before paying. Keep the payment reference shown on your confirmation; if a payment was taken but the service was not delivered, contact us through the Contact option in the footer with that reference so it can be reviewed.' },
];

/* ------------------------------------------------------------------ */
/* 8. About page (English copy; also used by LegalInfoPage for 'en')  */
/* ------------------------------------------------------------------ */
export const ABOUT_EN = {
  title: 'About Astro Junction',
  p1: "Welcome to Astro Junction, your trusted partner in deciphering celestial wisdom and navigating life's transformative milestones. We are more than just an astrology website — we are a dedicated platform bridging ancient Vedic Jyotish shastra with state-of-the-art astronomical computations. At Astro Junction, we believe that understanding your celestial blueprint should empower you with clarity, purpose, growth, and inner peace.",
  p2: 'With our easy-to-use platform, tailored planetary recommendations, and transparent calculations, we aim to make the journey of self-discovery seamless, reliable, and deeply rewarding. Whether you are seeking daily Panchang timings, in-depth Janma Kundli divisional charts, 36-Gunas matchmaking, or long-term destiny roadmaps — Astro Junction is here to support you every step of the way.',
  missionTitle: 'Our Mission',
  missionP1: 'At Astro Junction, our mission is to redefine the way seekers approach Vedic astrology by eliminating superstition and prioritizing authentic, mathematical precision. We aspire to go beyond generic horoscopes by fostering an intuitive environment where timeless Vedic wisdom meets modern analytical clarity. Our focus is on creating lasting value for our users, transforming astrological consultation into a journey of conscious decision-making.',
  missionP2: 'We are committed to delivering:',
  bullets: [
    { bold: 'Swiss Ephemeris Precision:', text: ' Sub-arcsecond astronomical calculations aligned with NASA Jet Propulsion Laboratory standards and verified sidereal ayanamshas.' },
    { bold: 'Authentic Canonical Jyotish:', text: ' Faithful adherence to Brihat Parashara Hora Shastra, Jaimini Sutras, KP System, and classical Panchang algorithms.' },
    { bold: 'Comprehensive Kundli & Milestones:', text: ' In-depth divisional charts (D1 to D60), Vimshottari Mahadasha forecasting, and 25-Year Vedic Destiny Roadmaps.' },
    { bold: 'Privacy & Ethical Integrity:', text: ' 100% zero data monetization, strict confidential encryption, and ethical advisory practices without fear-mongering.' },
  ],
  visionTitle: 'Our Vision',
  visionText: 'We envision a world where ancient Eastern astronomy and Western computational rigor work harmoniously. Every human deserves effortless access to their authentic stellar blueprint with complete transparency, verified planetary positions, and practical Vedic remedies.',
};

/** Astrologers & Vedic approach section (English). No named profiles: none have been supplied. */
export const ABOUT_APPROACH = {
  h2: 'Our astrologers and Vedic approach',
  paragraphs: [
    'Astro Junction follows the classical Vedic (Jyotish) method. Charts use the sidereal zodiac, planetary positions are calculated with the Swiss Ephemeris, and readings are built around the Lagna, Moon sign, nakshatra, the twelve houses and the Vimshottari dasha. When a calculation is unavailable, our tools say so instead of showing an estimate.',
    'Our astrologers use these charts as the starting point for 1-on-1 consultations. A person can weigh doshas, cancellation rules, the running dasha and your real circumstances in a way software cannot, whether your question is about marriage, career or another life decision. We explain the reasoning behind a reading and do not promise outcomes, exact dates or costly remedies.',
  ],
  ctaText: 'Book a consultation',
  ctaPath: '/consultations',
};

/* ------------------------------------------------------------------ */
/* 9. Panjika (/panjika)                                               */
/* ------------------------------------------------------------------ */
export const PANJIKA_PAGE = {
  path: '/panjika',
  title: "Today's Panjika – Tithi, Nakshatra & Shubh Muhurat",
  description:
    "Today's panjika with tithi, nakshatra, yoga, karana, sunrise-sunset and auspicious muhurat times. Updated daily – check before any important work.",
  /** Static H1 used in prerendered HTML; per-request HTML and the app append the current date. */
  h1: "Today's Panjika",
  intro:
    "Today's Panjika (aajker panjika, আজকের পঞ্জিকা) gives the Tithi, Nakshatra, Yoga and Karana for the day, local sunrise and sunset, and the auspicious Shubh Muhurat and Rahu Kaal for your city. Like a traditional Bengali panjika, it is meant to be checked before starting important work, travel or a ceremony.",
};
