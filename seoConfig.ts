/**
 * SEO Route Metadata Configuration
 * 
 * Manage title, meta description, and H1 tags for all indexed routes here.
 * Any route present in this file (or added via sitemap) will be pre-rendered
 * with its own unique Title, Description, Canonical link, and H1 tag.
 */

export interface RouteMetaData {
  title: string;
  description: string;
  h1?: string; // Optional custom H1 tag. If omitted, title is used as H1.
}

export const ROUTE_META: Record<string, RouteMetaData> = {
  '/': {
    title: 'ASTROJUNCTION • Vedic Astrology, Kundli & Daily Horoscope',
    description: 'Ancient Knowledge • Modern Intelligence. Accurate Vedic Janam Kundli, Daily Panchang & Horoscope, Kundli Milan (Matchmaking), Numerology, and Life Counselling.',
    h1: 'ASTROJUNCTION • Vedic Astrology, Kundli & Daily Horoscope',
  },
  '/about-us': {
    title: 'About Us • ASTROJUNCTION',
    description: "Discover AstroJunction's mission to bridge ancient Vedic Jyotish shastra with state-of-the-art computational astrology.",
    h1: 'About Us • ASTROJUNCTION',
  },
  '/privacy-policy': {
    title: 'Privacy Policy • ASTROJUNCTION',
    description: 'Read our privacy policy outlining how personal and astrological data is collected, protected, and safeguarded.',
    h1: 'Privacy Policy • ASTROJUNCTION',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions • ASTROJUNCTION',
    description: 'Review the terms and conditions governing the use of AstroJunction services, predictions, and consultations.',
    h1: 'Terms & Conditions • ASTROJUNCTION',
  },
  '/faq': {
    title: 'Frequently Asked Questions • ASTROJUNCTION',
    description: 'Find answers to common questions regarding Vedic astrological calculations, Kundli, and platform features.',
    h1: 'Frequently Asked Questions • ASTROJUNCTION',
  },
  '/cookie-policy': {
    title: 'Cookie Policy • ASTROJUNCTION',
    description: 'Information on cookies and local storage usage on AstroJunction.',
    h1: 'Cookie Policy • ASTROJUNCTION',
  },
  '/blogs': {
    title: 'Vedic Astrology Blogs, Articles & Ancient Wisdom • ASTROJUNCTION',
    description: 'Explore authentic Vedic astrology, planetary yogas, kundli matching, and spiritual wisdom directly from our masters.',
    h1: 'Vedic Astrology Blogs, Articles & Ancient Wisdom',
  },

  // ---------------- Blog Articles ---------------- //
  '/blogs/the-power-of-raj-yogas-how-kendra-and-trikona-conjunctions-unlock-high-status': {
    title: 'The Power of Raj Yogas: How Kendra & Trikona Conjunctions Unlock High Status • ASTROJUNCTION',
    description: 'In classical Jyotish Shastra, a Raj Yoga is a celestial combination of supreme auspiciousness that bestows high status, wealth, and spiritual growth.',
    h1: 'The Power of Raj Yogas: How Kendra & Trikona Conjunctions Unlock High Status',
  },
  '/blogs/navigating-saturn-return-shani-sade-sati-ancient-vedic-wisdom-for-karma-and-transformation': {
    title: 'Navigating Saturn Return (Shani Sade Sati): Ancient Vedic Wisdom • ASTROJUNCTION',
    description: 'Understanding the divine power of Saturn in Vedic Astrology. Saturn (Shani Dev) is revered as cosmic taskmaster and dispenser of justice.',
    h1: 'Navigating Saturn Return (Shani Sade Sati): Ancient Vedic Wisdom for Karma & Transformation',
  },
  '/blogs/the-power-of-raj-yogas-unlocking-wealth-and-prosperity-in-vedic-astrology': {
    title: 'The Power of Raj Yogas: Unlocking Wealth and Prosperity in Vedic Astrology • ASTROJUNCTION',
    description: 'Understanding Raj Yogas in your birth chart. In classical Vedic Astrology, Raj Yoga brings financial prosperity and leadership.',
    h1: 'The Power of Raj Yogas: Unlocking Wealth and Prosperity in Vedic Astrology',
  },
  '/blogs/vedic-numerology-and-life-path-numbers-decoding-soul-contracts-through-sacred-vibration': {
    title: 'Vedic Numerology & Life Path Numbers: Decoding Soul Contracts • ASTROJUNCTION',
    description: 'The sacred vibration of numbers in Vedic Numerology (Anka Vidya). Numbers are living frequencies reflecting planetary rulerships.',
    h1: 'Vedic Numerology & Life Path Numbers: Decoding Soul Contracts Through Sacred Vibration',
  },
  '/blogs/vedic-kundli-milan-and-36-guna-ashta-koota-compatibility-guide': {
    title: 'Vedic Kundli Milan & 36 Guna Ashta Koota Compatibility Guide • ASTROJUNCTION',
    description: 'Comprehensive guide to Vedic marriage compatibility, 36 Guna Milan, and Ashta Koota analysis for lasting harmony.',
    h1: 'Vedic Kundli Milan & 36 Guna Ashta Koota Compatibility Guide',
  },
};
