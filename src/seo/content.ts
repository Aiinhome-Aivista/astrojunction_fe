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

export type ToolKind = 'matching' | 'chart' | 'marriage-horoscope' | 'astrologer';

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
    'Free Kundli matching for marriage with 36 Gun Milan (Ashtakoota): koota-wise score, Manglik, Nadi and Bhakoot dosha status, with clear explanations.',
  h1: 'Free Kundli Matching for Marriage (36 Gun Milan)',
  breadcrumbLabel: 'Kundli Matching',
  appName: 'Astro Junction Kundli Matching',
  keywords: ['kundli matching for marriage', 'gun milan', 'marriage matching online free', '36 gun milan', 'kundli milan online'],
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
      h2: 'The eight Ashtakoota categories and their points',
      paragraphs: ['Each of the eight koota (factor) examines a different area of compatibility and carries a fixed maximum. The maximums add up to 36.'],
      table: {
        caption: 'The eight Ashtakoota categories, their maximum points and what each one examines',
        headers: ['Koota', 'Max points', 'What it examines', 'Life area'],
        rows: [
          ['Varna', '1', 'Spiritual and temperamental “class” of the two Moon signs; traditionally linked to ego and mutual respect.', 'Ego and work ethic'],
          ['Vashya', '2', 'Mutual attraction and influence – how easily one partner can understand and adapt to the other.', 'Mutual control and attraction'],
          ['Tara', '3', 'Comparison of the two birth nakshatras to judge general fortune and well-being together.', 'Health and destiny'],
          ['Yoni', '4', 'Instinctive and physical compatibility; each nakshatra has a symbolic animal and the pairing is judged for harmony.', 'Physical and intimate compatibility'],
          ['Graha Maitri', '5', 'Friendship between the lords of the two Moon signs.', 'Mental compatibility and communication'],
          ['Gana', '6', 'Temperament type of each nakshatra: Deva (gentle), Manushya (balanced) or Rakshasa (intense).', 'Nature and behaviour'],
          ['Bhakoot', '7', 'Relative positions of the two Moon signs. The 2/12, 5/9 and 6/8 pairings are called Bhakoot dosha.', 'Emotional bond, family welfare and prosperity'],
          ['Nadi', '8', 'Constitution type of each partner. Both partners having the same Nadi scores zero (Nadi dosha).', 'Health and progeny'],
        ],
      },
    },
    {
      h2: 'How to read your Gun Milan score (18+ and 24+)',
      paragraphs: [
        'Traditional guidance uses these bands, which are a rule of thumb and not a verdict.',
      ],
      items: [
        'Below 18 of 36: the match is traditionally considered weak. Astrologers usually look closely at the doshas and at the rest of both charts before advising.',
        '18 and above: the minimum generally regarded as acceptable for marriage.',
        '24 and above: considered a good match. Scores of 25 to 32 are viewed as good, and above 32 as very good.',
      ],
      subsections: [
        { h3: 'Look at which koota lost points, not only the total', paragraphs: ['A couple can score 28 and still have Nadi dosha, because eight points are lost in a single factor. Equally, many astrologers recognise cancellation conditions (parihara) that reduce the effect of a dosha, for example when the Moon-sign lords are the same or are friends.'] },
        { h3: 'A high score is not a guarantee', paragraphs: ['A high score does not guarantee a happy marriage and a lower score does not rule one out. Use the result as one input alongside the full charts, family guidance and the couple’s own judgement.'] },
      ],
    },
    {
      h2: 'Manglik analysis, Nadi dosha and Bhakoot dosha',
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
    { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'See the 7th house and Venus in your own chart.' },
    { label: 'Talk to a marriage astrologer', path: '/marriage-astrologer', blurb: 'Get both charts reviewed by a person.' },
    { label: 'Free Kundli', path: '/free-kundli', blurb: 'Generate the Janam Kundli for one person.' },
    { label: 'Manglik Dosha guide', path: '/blogs/manglik-dosha', blurb: 'Meaning, how to check it and traditional remedies.' },
  ],
  ctaHeading: 'Want a human opinion on your match?',
  ctaText: 'Book a consultation with a Vedic astrologer to review both charts, doshas and cancellation rules in detail.',
  lastModified: '2026-12-12',
};

/* ------------------------------------------------------------------ */
/* 2. Marriage horoscope                                               */
/* ------------------------------------------------------------------ */
export const MARRIAGE_HOROSCOPE: ToolPageContent = {
  kind: 'marriage-horoscope',
  path: '/marriage-horoscope',
  title: 'Free Marriage Horoscope – When Will I Get Married?',
  description:
    'Free marriage horoscope from your birth details: your 7th house, its lord, Venus and Mars, what delays marriage in Vedic astrology and how timing is read.',
  h1: 'Free Marriage Horoscope & Marriage Prediction',
  breadcrumbLabel: 'Marriage Horoscope',
  appName: 'Astro Junction Marriage Horoscope',
  keywords: ['marriage horoscope', 'when will I get married', 'marriage prediction by date of birth', '7th house marriage', 'Vedic marriage astrology'],
  intro: [
    'Many people ask the same question: when will I get married? In Vedic astrology the answer is not a single number. It is read from the 7th house of the birth chart, the planets that influence it, Venus and Jupiter as the natural significators of marriage, and the planetary period (dasha) that is running.',
    'Enter your birth details below and the tool calculates your Vedic chart with the Swiss Ephemeris. It then shows the facts that matter most for marriage: your 7th house sign, its ruling planet, any planets sitting in the 7th house, the position of Venus and the house of Mars. We do not generate a date of marriage, because a date cannot be calculated honestly from a form; the sections below explain how an astrologer reads timing.',
  ],
  steps: [
    'Enter your name, gender, date of birth, time of birth and place of birth.',
    'Choose “Find place” so latitude and longitude are set, check the time zone, then press “Show marriage chart”.',
    'Review the 7th house, its lord, Venus and Mars placement shown from your own chart.',
    'Read the explanations below to understand each factor, and use Kundli matching or a consultation for the next step.',
  ],
  sections: [
    {
      h2: 'The 7th house: the house of marriage',
      paragraphs: [
        'The 7th house (Saptama Bhava) is counted from your ascendant (Lagna) and represents the spouse, committed partnership and marriage itself. Three things are examined: the sign that occupies the 7th house, the planet that rules that sign (the 7th lord) and any planets placed in or aspecting the house.',
        'A well-placed 7th lord, supportive planets in the house and a calm Venus are traditionally read as favourable for a stable partnership. Planets such as Saturn, Rahu, Ketu or Mars associated with the 7th house are read as adding delay, intensity or the need for patience, which is why the full chart should be reviewed rather than one planet alone.',
      ],
    },
    {
      h2: 'Venus and Jupiter: the significators of marriage',
      paragraphs: [
        'Venus (Shukra) is the natural significator of love, attraction and marriage, and is the main planet examined for male charts. Jupiter (Guru) is the traditional significator of the husband and of blessings in marriage for a woman’s chart. In both cases astrologers look at the sign, house, strength and aspects of these planets.',
        'Venus close to the Sun (combust), or joined with Saturn, Rahu or Ketu, is described in classical texts as a source of delay or complications. These are tendencies, not verdicts, and the rest of the chart can balance them.',
      ],
    },
    {
      h2: 'Doshas that are commonly examined',
      subsections: [
        { h3: 'Manglik (Kuja) dosha', paragraphs: ['Mars in the 1st, 4th, 7th, 8th or 12th house from the Lagna is traditionally called Manglik. Some schools also count the 2nd house. It is read together with cancellation rules and with the partner’s chart. Read more in our guide to Manglik Dosha.'] },
        { h3: 'Saturn’s influence on the 7th house', paragraphs: ['Saturn in or aspecting the 7th house is classically linked with a later or more deliberate marriage and a partner who is mature or serious, rather than with a denial of marriage.'] },
        { h3: 'Rahu and Ketu on the 1st–7th axis', paragraphs: ['When the lunar nodes fall on the Lagna and 7th house, relationships can feel unconventional or intense. Astrologers examine the nodes’ dispositors and the dasha before drawing conclusions.'] },
      ],
    },
    {
      h2: 'How marriage timing is read in Vedic astrology',
      paragraphs: [
        'Timing is judged mainly from the Vimshottari dasha system. The main period (Mahadasha) and sub-period (Antardasha) of the 7th lord, Venus, Jupiter or planets connected with the 7th house are classically seen as the windows in which marriage becomes more likely. Transits of Jupiter and Saturn over the 7th house or its lord are then used to refine the timing.',
        'This requires the complete chart, the exact birth time and, ideally, a conversation about your life circumstances. For that reason this page does not display a predicted marriage date. If you want timing analysis, an astrologer can read your dasha sequence and transits directly.',
      ],
    },
    {
      h2: 'What affects marriage beyond the horoscope',
      paragraphs: [
        'Astrology describes tendencies. Education, career stability, family circumstances and personal readiness all influence when and whom a person marries. Treat the chart as a guide for reflection, and use Kundli matching to compare it with a prospective partner’s chart.',
      ],
    },
  ],
  faqs: [
    { q: 'Can astrology tell me the exact date of my marriage?', a: 'No reliable method gives an exact date. Astrologers read favourable periods from the dasha of the 7th lord, Venus or Jupiter together with planetary transits. Treat any exact date promised by a website or a person with caution.' },
    { q: 'Which house is the marriage house in a horoscope?', a: 'The 7th house counted from the ascendant (Lagna) is the house of spouse and marriage. Its sign, its ruling planet and the planets placed in or aspecting it are all examined.' },
    { q: 'Does a Manglik dosha mean I cannot get married?', a: 'No. Manglik dosha is a traditional indicator that is assessed with cancellation rules and with the partner’s chart. Many astrologers consider it balanced when both partners are Manglik.' },
    { q: 'Why is marriage delayed in some horoscopes?', a: 'Classical texts associate delay with Saturn, Rahu, Ketu or Mars influencing the 7th house or its lord, or with an afflicted Venus. Delay is a tendency and usually reflects timing and maturity rather than denial.' },
    { q: 'Do I need an exact birth time?', a: 'Yes for the 7th house. The ascendant changes sign about every two hours, so a wrong time can change which sign is in the 7th house. Use the time on the birth certificate if you have it.' },
    { q: 'Is the marriage horoscope tool free?', a: 'Yes. The chart-based factors are free to view. A personal consultation with an astrologer is optional and separate.' },
  ],
  related: [
    { label: 'Free Kundli matching', path: '/kundli-matching', blurb: 'Compare your chart with a prospective partner’s using 36 Gun Milan.' },
    { label: 'Talk to a marriage astrologer', path: '/marriage-astrologer', blurb: 'Discuss timing and doshas with an astrologer.' },
    { label: 'Free Kundli', path: '/free-kundli', blurb: 'View your full Janam Kundli.' },
    { label: 'Manglik Dosha guide', path: '/blogs/manglik-dosha', blurb: 'Meaning, how to check it, cancellation and remedies.' },
  ],
  ctaHeading: 'Want timing and remedies read from your chart?',
  ctaText: 'Book a consultation so an astrologer can examine your 7th house, dasha sequence and transits together.',
  lastModified: '2026-12-12',
};

/* ------------------------------------------------------------------ */
/* 3. Marriage astrologer                                              */
/* ------------------------------------------------------------------ */
export const MARRIAGE_ASTROLOGER: ToolPageContent = {
  kind: 'astrologer',
  path: '/marriage-astrologer',
  title: 'Talk to a Marriage Astrologer Online – Astro Junction',
  description:
    'Talk to a marriage astrologer online about Kundli matching, Manglik dosha, delayed marriage and timing. Learn what to prepare, how consultations work and what they cost.',
  h1: 'Talk to a Marriage Astrologer Online',
  breadcrumbLabel: 'Marriage Astrologer',
  appName: 'Astro Junction Marriage Astrologer Consultation',
  keywords: ['marriage astrologer', 'marriage astrologer online', 'talk to astrologer for marriage', 'delayed marriage astrology'],
  intro: [
    'A marriage astrologer reads two things together: your own birth chart and, where relevant, the chart of a prospective partner. A software score is a useful start, but a person can weigh doshas, cancellation rules, the running dasha and your real circumstances in a way a form cannot.',
    'Astro Junction offers online consultations through the Consultations section of the app. This page explains what a marriage consultation covers, how to prepare, and how booking and payment work, so you can decide before you commit.',
  ],
  steps: [
    'Run the free Kundli matching or marriage horoscope tool first, so you know which questions to ask.',
    'Open the Consultations section and choose the plan that suits your question.',
    'Enter your birth details (and your partner’s for a matching question) and complete payment through the online payment gateway.',
    'Receive your guidance as described in the plan you selected.',
  ],
  sections: [
    {
      h2: 'What a marriage consultation can cover',
      items: [
        'Review of Gun Milan scores and the koota-wise breakdown for a couple.',
        'Manglik, Nadi and Bhakoot dosha analysis and the cancellation rules that apply.',
        'The 7th house, its lord and Venus in your own chart.',
        'Dasha periods in which marriage is more likely, and the effect of Jupiter and Saturn transits.',
        'Traditional remedies, explained in plain language and without pressure to purchase anything.',
        'Questions about timing, delay, second marriage or compatibility with a specific person.',
      ],
    },
    {
      h2: 'How to prepare for your consultation',
      paragraphs: [
        'Keep the exact date, time and place of birth for the person (or both people) ready, and use the time on the birth certificate if you have it. Write down two or three specific questions in advance, and note any earlier astrologers’ opinions so they can be compared with a fresh reading.',
      ],
    },
    {
      h2: 'What you should expect, and what you should not',
      paragraphs: [
        'You should expect a reasoned explanation of what the chart shows, the reasons behind it and the limits of the method. You should not expect guarantees of marriage, a promised date or fear-based advice. If any astrologer pressures you into expensive rituals, step back and seek another opinion.',
      ],
    },
    {
      h2: 'How booking and payment work',
      paragraphs: [
        'Prices are shown in the Consultations section before you pay. Payment is completed through the online payment gateway at checkout. Read our Terms & Conditions and Privacy Policy for how consultations, refunds and your birth data are handled.',
      ],
    },
  ],
  faqs: [
    { q: 'What does a marriage astrologer actually look at?', a: 'The 7th house and its lord, Venus and Jupiter, any Manglik or other doshas, the Navamsa chart and the running dasha. For a couple, the Gun Milan score and the cancellation rules are examined as well.' },
    { q: 'Can a marriage astrologer guarantee a marriage date?', a: 'No. A responsible astrologer can identify favourable periods and tendencies from the chart, but cannot guarantee a date or an outcome.' },
    { q: 'What details do I need to provide?', a: 'Date of birth, exact time of birth and place of birth. For a matching question, provide the same details for both people.' },
    { q: 'Is my birth data kept private?', a: 'Birth details are used to prepare your reading. Please read our Privacy Policy for how personal and astrological data are collected and protected.' },
    { q: 'How do I pay for a consultation?', a: 'Prices are shown in the Consultations section before you pay, and payment is completed through the online payment gateway at checkout.' },
    { q: 'Should I run Kundli matching before booking?', a: 'It helps. The free Kundli matching tool shows the score and doshas, so you can ask the astrologer focused questions.' },
  ],
  related: [
    { label: 'Free Kundli matching', path: '/kundli-matching', blurb: 'Get the 36-point score and doshas first.' },
    { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'See your 7th house and Venus.' },
    { label: 'Shani Sade Sati guide', path: '/blogs/navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation', blurb: 'How Saturn’s transit affects relationships and decisions.' },
    { label: 'Manglik Dosha guide', path: '/blogs/manglik-dosha', blurb: 'Meaning, cancellation and remedies.' },
  ],
  ctaHeading: 'Book a 1-on-1 consultation with an astrologer',
  ctaText: 'Open the Consultations section, choose Marriage as your focus area and schedule your session.',
  lastModified: '2026-12-12',
};

/* ------------------------------------------------------------------ */
/* 4. Free Kundli (birth chart)                                        */
/* ------------------------------------------------------------------ */
export const FREE_KUNDLI: ToolPageContent = {
  kind: 'chart',
  path: '/free-kundli',
  title: 'Free Kundli Online – Janam Kundli by Date of Birth',
  description:
    'Generate your free Vedic birth chart (Janam Kundli) online. See your Lagna, Moon sign, nakshatra and planet positions by house, calculated with the Swiss Ephemeris.',
  h1: 'Free Kundli Online – Janam Kundli by Date of Birth',
  breadcrumbLabel: 'Free Kundli',
  appName: 'Astro Junction Free Kundli',
  keywords: ['free kundli online', 'janam kundli by date of birth', 'birth chart calculator', 'Vedic birth chart'],
  intro: [
    'A birth chart, known in India as a Janam Kundli or Janma Patrika, is a map of the sky at the exact moment and place you were born. This free tool calculates your Vedic (sidereal) chart and shows your ascendant, Moon sign, nakshatra and the position of each planet in the twelve houses.',
    'Enter your date, time and place of birth. The calculation runs on our server with the Swiss Ephemeris, so the planetary positions are astronomical data and not estimates.',
  ],
  steps: [
    'Enter your date of birth and your time of birth in local time, as written on your birth record.',
    'Type your birth city and press “Find place” so the latitude and longitude are filled in, then confirm the time zone.',
    'Press “Generate Kundli”. The server computes the ascendant and the sidereal positions of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu.',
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
      h2: 'How to read a Kundli',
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
    { q: 'Does the tool show dashas and doshas?', a: 'The tool shows the ascendant, Moon sign, nakshatra and planet positions by house. Dasha periods and dosha results are displayed only when our calculation service returns them for your chart. Detailed dasha timelines and divisional charts are part of the full report after signing in, or in a consultation.' },
    { q: 'Can I generate a chart without knowing my exact birth time?', a: 'You can try an approximate time, but the ascendant and house positions may be wrong. Planet signs are less sensitive, except for the Moon, which can change sign in a few hours. An astrologer can help rectify an uncertain birth time.' },
  ],
  related: [
    { label: 'Kundli matching', path: '/kundli-matching', blurb: 'Compare two charts for marriage.' },
    { label: 'Free marriage horoscope', path: '/marriage-horoscope', blurb: 'Read the 7th house and Venus in your chart.' },
    { label: 'Daily horoscope', path: '/horoscope/aries-today', blurb: 'Read today’s horoscope for your Moon sign.' },
  ],
  ctaHeading: 'Get your chart interpreted by an astrologer',
  ctaText: 'Book a consultation to understand your dashas, yogas and the next favourable periods in your chart.',
  lastModified: '2026-12-12',
};

export const TOOL_PAGES: ToolPageContent[] = [KUNDLI_MATCHING, MARRIAGE_HOROSCOPE, MARRIAGE_ASTROLOGER, FREE_KUNDLI];

/** Retired URLs that were replaced by the canonical pages above. Served as 301 redirects. */
export const LEGACY_REDIRECTS: Record<string, string> = {
  '/marriage-compatibility': '/kundli-matching',
  '/birth-chart': '/free-kundli',
};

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
    'Astro Junction: free Kundli matching (Gun Milan), Janam Kundli, marriage horoscope, daily horoscope and Panjika, plus online astrologer consultations.',
  h1: 'Astro Junction – Vedic Astrology, Kundli Matching & Horoscopes',
  intro:
    'Astro Junction is an online Vedic astrology platform that brings classical Jyotish and Swiss Ephemeris calculations together in one place. Match two Kundlis for marriage, generate your Janam Kundli, read your daily horoscope for every Rashi, check today’s Panjika, or talk to an astrologer.',
  features: [
    { h2: 'Free Kundli matching and Gun Milan', text: 'Compare two birth charts with the 36-point Ashtakoota system and see Manglik, Nadi and Bhakoot dosha notes.', path: '/kundli-matching', label: 'Match Kundli online' },
    { h2: 'Free Kundli by date of birth', text: 'Generate your Janam Kundli with Lagna, Moon sign, nakshatra and the position of every planet.', path: '/free-kundli', label: 'Get your free Kundli' },
    { h2: 'Marriage horoscope', text: 'See your 7th house, its lord, Venus and Mars from your own chart, and learn how marriage timing is read.', path: '/marriage-horoscope', label: 'Read your marriage horoscope' },
    { h2: 'Marriage astrologer consultation', text: 'Discuss Kundli matching, Manglik dosha and delayed marriage with an astrologer in a 1-on-1 consultation.', path: '/marriage-astrologer', label: 'Talk to a marriage astrologer' },
    { h2: 'Daily horoscope and Rashifal', text: 'Read today’s horoscope for each of the twelve zodiac signs, with career, money, love and health guidance.', path: '/horoscope/aries-today', label: 'Read daily horoscope' },
    { h2: 'Today’s Panjika', text: 'Check the day’s Tithi, Nakshatra, Yoga, Karana, sunrise, sunset and auspicious timings.', path: '/panjika', label: 'See today’s Panjika' },
  ],
};

/* ------------------------------------------------------------------ */
/* 7. FAQ page (single source for visible list + FAQPage JSON-LD)     */
/* ------------------------------------------------------------------ */
export const FAQ_PAGE = {
  path: '/faq',
  title: 'FAQ – Kundli, Consultations & Payments | Astro Junction',
  description:
    'Answers about Astro Junction Kundli accuracy, birth details, 36 Gun matching, payments, data privacy and booking consultations with Vedic astrologers.',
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
];

/* ------------------------------------------------------------------ */
/* 8. Panjika main page + language-ready labels                        */
/* ------------------------------------------------------------------ */
export const PANJIKA_PAGE = {
  path: '/panjika',
  title: 'Today’s Panjika – Tithi, Nakshatra & Shubh Muhurat',
  description:
    'Today’s Panjika with Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal and Abhijit Muhurat for your city, plus links to the Panjika of nearby dates.',
  /** Static H1 used in prerendered HTML; the live H1 appends the current date. */
  h1: 'Today’s Panjika',
};

export type PanjikaLang = 'en' | 'bn';
/**
 * Label sets for Panjika pages. Only 'en' is routed today. Bengali strings are
 * ready so a /bn/... route can be added later; hreflang must only be emitted
 * once those URLs exist and carry translated content.
 */
export const PANJIKA_LABELS: Record<PanjikaLang, Record<string, string>> = {
  en: { tithi: 'Tithi', nakshatra: 'Nakshatra', yoga: 'Yoga', karana: 'Karana', sunrise: 'Sunrise', sunset: 'Sunset', moonrise: 'Moonrise', moonset: 'Moonset', rashi: 'Moon sign (Rashi)', ritu: 'Ritu (season)', muhurat: 'Shubh Muhurat', rahu: 'Rahu Kaal', abhijit: 'Abhijit Muhurat' },
  bn: { tithi: 'তিথি', nakshatra: 'নক্ষত্র', yoga: 'যোগ', karana: 'করণ', sunrise: 'সূর্যোদয়', sunset: 'সূর্যাস্ত', moonrise: 'চন্দ্রোদয়', moonset: 'চন্দ্রাস্ত', rashi: 'চন্দ্র রাশি', ritu: 'ঋতু', muhurat: 'শুভ মুহূর্ত', rahu: 'রাহুকাল', abhijit: 'অভিজিৎ মুহূর্ত' },
};

/* ------------------------------------------------------------------ */
/* 9. Traditional number / colour associations (evergreen)             */
/* ------------------------------------------------------------------ */
/**
 * Vedic numerology links each planet with a number and colour. These are
 * traditional, fixed associations of the sign’s ruling planet, not daily
 * predictions, and the page labels them that way. Daily values are shown only
 * when the horoscope API supplies them.
 */
const RULER_LUCKY: Record<string, { number: number; colour: string }> = {
  Sun: { number: 1, colour: 'Gold and copper-orange' },
  Moon: { number: 2, colour: 'White and cream' },
  Jupiter: { number: 3, colour: 'Yellow' },
  Mercury: { number: 5, colour: 'Green' },
  Venus: { number: 6, colour: 'White and soft pink' },
  Saturn: { number: 8, colour: 'Dark blue' },
  Mars: { number: 9, colour: 'Red' },
};
export function traditionalLucky(z: ZodiacProfile): { number: number; colour: string } {
  return RULER_LUCKY[z.ruler] || { number: 1, colour: 'Gold' };
}

/** All eleven other signs, in zodiac order starting after the given sign. */
export function otherZodiac(id: string): ZodiacProfile[] {
  const idx = ZODIAC_PROFILES.findIndex((z) => z.id === id);
  if (idx < 0) return [];
  return [...ZODIAC_PROFILES.slice(idx + 1), ...ZODIAC_PROFILES.slice(0, idx)];
}
