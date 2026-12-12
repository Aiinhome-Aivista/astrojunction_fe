import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { CANONICAL_HOST, CANONICAL_ORIGIN, REDIRECT_HOSTS, canonicalUrl, normalizePath } from './src/seo/site';
import { buildRobotsTxt, buildSitemapXml, isValidPanjikaDate, legacyRedirectFor, resolveRoute, sitemapEntries, todayIST } from './src/seo/routes';
import { injectRouteMeta, type MetaOverride } from './src/seo/injectHead';
import { esc as escHtml, staticBodyFor } from './src/seo/staticHtml';
import { horoscopeCategoryLabel, zodiacFromSlug } from './src/seo/content';

dotenv.config();

// Load SHARE_BASE_URL from backend's .env or root .env if not set
function getShareBaseUrl(): string {
  if (process.env.SHARE_BASE_URL) {
    return process.env.SHARE_BASE_URL.trim().replace(/\/+$/, '');
  }
  const possiblePaths = [
    // 1. Root folder .env (e.g. d:/server_astrojunction/.env)
    path.resolve(__dirname, '../.env'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../.env')
    
  ];
  for (const envPath of possiblePaths) {
    if (fs.existsSync(envPath)) {
      try {
        const content = fs.readFileSync(envPath, 'utf-8');
        const match = content.match(/^\s*SHARE_BASE_URL\s*=\s*([^\r\n#]+)/m);
        if (match && match[1].trim()) {
          const val = match[1].trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
          process.env.SHARE_BASE_URL = val;
          return val;
        }
      } catch { }
    }
  }
  return '';
}

const app = express();
const PORT = 3000;

// Behind nginx / a CDN / a platform load balancer the real scheme and host arrive in X-Forwarded-* headers.
app.set('trust proxy', true);
app.disable('x-powered-by');

/**
 * AJ-01 - canonical host + protocol consolidation (HTTP 301/308, never JS or meta refresh).
 *   http://astrojunction.in/*      -> https://www.astrojunction.in/*
 *   https://astrojunction.in/*     -> https://www.astrojunction.in/*
 *   http://www.astrojunction.in/*  -> https://www.astrojunction.in/*
 * Trailing slashes are folded into the same single hop (no redirect chains).
 * Only the production hostnames are touched, so localhost, raw IPs and
 * infrastructure health-checks are never redirected. Set CANONICAL_REDIRECT=off
 * to disable (e.g. if a proxy cannot forward X-Forwarded-Proto).
 * Preferred enforcement is at the edge (see deploy/nginx-astrojunction.conf);
 * this is the application-level safety net.
 */
function requestScheme(req: express.Request): string {
  const cf = req.headers['cf-visitor'];
  if (typeof cf === 'string') {
    try { const v = JSON.parse(cf); if (v?.scheme) return String(v.scheme).toLowerCase(); } catch { /* ignore */ }
  }
  const xfp = req.headers['x-forwarded-proto'];
  if (xfp) return String(Array.isArray(xfp) ? xfp[0] : xfp).split(',')[0].trim().toLowerCase();
  return req.protocol;
}

app.use((req, res, next) => {
  if (process.env.CANONICAL_REDIRECT === 'off') return next();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  const host = hostHeader.replace(/:\d+$/, '');
  const isRedirectHost = REDIRECT_HOSTS.includes(host);
  const isCanonicalHost = host === CANONICAL_HOST;
  if (!isRedirectHost && !isCanonicalHost) return next();

  const isRead = req.method === 'GET' || req.method === 'HEAD';
  const [rawPath, ...q] = req.originalUrl.split('?');
  const query = q.length ? `?${q.join('?')}` : '';
  let pathPart = rawPath;
  if (isRead && !rawPath.startsWith('/api/') && rawPath.length > 1 && rawPath.endsWith('/')) {
    pathPart = rawPath.replace(/\/+$/, '') || '/';
  }

  const needsHostFix = isRedirectHost;
  const needsSchemeFix = requestScheme(req) !== 'https';
  const needsPathFix = pathPart !== rawPath;
  if (!needsHostFix && !needsSchemeFix && !needsPathFix) return next();

  return res.redirect(isRead ? 301 : 308, `${CANONICAL_ORIGIN}${pathPart}${query}`);
});

// Retired URLs (replaced by /kundli-matching and /free-kundli): one 301 hop, query preserved.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const target = legacyRedirectFor(req.path);
  if (!target) return next();
  const qi = req.originalUrl.indexOf('?');
  return res.redirect(301, `${target}${qi >= 0 ? req.originalUrl.slice(qi) : ''}`);
});

app.use(express.json({ limit: '10mb' }));

// Lazy GoogleGenAI client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Proxy for Geolocation Language Detection
app.get(['/geo/language', '/api/geo/language'], async (req, res) => {
  try {
    const backendUrl = (process.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
    if (!backendUrl) {
      return res.json({ status: 'success', lang: 'en', source: 'default' });
    }
    const proxyHeaders: Record<string, string> = {
      'Accept': 'application/json',
    };
    const xff = req.headers['x-forwarded-for'];
    if (xff) {
      proxyHeaders['X-Forwarded-For'] = Array.isArray(xff) ? xff.join(', ') : xff;
    } else if (req.socket.remoteAddress) {
      proxyHeaders['X-Forwarded-For'] = req.socket.remoteAddress;
    }
    for (const h of ['cf-ipcountry', 'cf-region', 'cf-region-code', 'cf-connecting-ip', 'x-real-ip']) {
      if (req.headers[h]) {
        proxyHeaders[h] = req.headers[h] as string;
      }
    }
    const backendRes = await fetch(`${backendUrl}/geo/language`, {
      headers: proxyHeaders,
    });
    const data = await backendRes.json();
    res.json(data);
  } catch {
    res.json({ status: 'success', lang: 'en', source: 'default' });
  }
});

// API: Multi-Tradition Chart Interpretation
app.post('/api/gemini/interpret', async (req, res) => {
  try {
    const { profile, tradition, chartData, numerology, language = 'en' } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'fallback',
        interpretation: generateFallbackInterpretation(profile, tradition, chartData, numerology),
      });
    }

    const languageNames: Record<string, string> = {
      hi: 'Hindi (हिन्दी)',
      ta: 'Tamil (தமிழ்)',
      te: 'Telugu (తెలుగు)',
      bn: 'Bengali (বাংলা)',
      mr: 'Marathi (मराठी)',
      gu: 'Gujarati (ગુજરાતી)',
      kn: 'Kannada (ಕನ್ನಡ)',
      ml: 'Malayalam (മലയാളം)',
      pa: 'Punjabi (ਪੰਜਾਬੀ)',
      sa: 'Sanskrit (संस्कृतम्)',
      ur: 'Urdu (اردو)',
      fr: 'French (Français)',
      de: 'German (Deutsch)',
      zh: 'Simplified Chinese (中文)',
      ja: 'Japanese (日本語)',
      es: 'Spanish (Español)',
      zu: 'isiZulu',
      en: 'English',
    };
    const targetLangName = languageNames[language] || 'English';

    const isWestern = profile?.horoscopeSystem === 'western';
    const systemName = isWestern ? 'Western Tropical (Sayana)' : 'Vedic Sidereal (Nirayana)';

    const systemInstruction = `You are a world-class astrologer versed in both ${systemName} and classical multi-tradition methodologies:
1. Parashari Jyotish & Western Planetary Archetypes
2. Jaimini Sutras (Chara Karakas, Arudha Lagna)
3. Lal Kitab (Farman rules & Upayas)
4. Krishnamurti Paddhati (KP System cuspal sub-lords)
5. Bhrigu Nandi Nadi & Tropical/Sidereal Synthesis
Along with Chaldean & Vedic Numerology (Mulank, Bhagyank, Lo Shu Grid).

SELECTED HOROSCOPE SYSTEM: ${systemName} (${isWestern ? 'Equinox-based Tropical Sayana' : 'Fixed-Star Sidereal Nirayana with Lahiri Ayanamsha'}).

IMPORTANT LANGUAGE DIRECTIVE:
Please respond fluently in ${targetLangName}. Maintain authentic astrological terminology with translations where appropriate.

Structure your response into:
1. 🌟 **Cosmic Synthesis & ${isWestern ? 'Western Tropical Ascendant' : 'Vedic Lagna Archetype'}** (Ascendant, Moon sign, ${isWestern ? 'Solar Archetype' : 'Nakshatra'}, Mulank/Bhagyank alignment)
2. 🪐 **Tradition-Specific Deep Dive (${tradition.toUpperCase()})**
3. ⚡ **Planetary Dignities, ${isWestern ? 'Major Aspects' : 'Yogas'} & Karmic Axis**
4. 💼 **Career, Wealth & Professional Destiny**
5. ❤️ **Relationships, Family & Social Harmony**
6. 🌿 **Remedies, Auspicious Crystals/Gems & Daily Alignment**`;

    const prompt = `Analyze the birth details and chart data for ${profile.fullName || 'Seeker'}:
- Birth: ${profile.birthDate} at ${profile.birthTime} in ${profile.birthPlace}
- Horoscope System Chosen: ${systemName}
- Selected Tradition: ${tradition}
- Ascendant: ${chartData?.ascendant?.signName} (${chartData?.ascendant?.signSanskrit}), Nakshatra: ${chartData?.ascendant?.nakshatra}
- Key Planets: ${JSON.stringify(chartData?.planets?.slice(0, 7) || [])}
- Active Yogas: ${JSON.stringify(chartData?.yogas?.map((y: any) => y.name) || [])}
- Active Doshas: ${JSON.stringify(chartData?.doshas?.filter((d: any) => d.isPresent).map((d: any) => d.name) || [])}
- Numerology: Mulank ${numerology?.mulank}, Bhagyank ${numerology?.bhagyank}, Chaldean Namank ${numerology?.namankChaldean}
- User Focus Areas: ${profile.focusAreas?.join(', ') || 'Overall Life Progress'}

Deliver an empowering, detailed, spiritually grounded consultation in ${targetLangName}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      source: 'gemini',
      interpretation: response.text || generateFallbackInterpretation(profile, tradition, chartData, numerology),
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/interpret:', error);
    res.json({
      success: true,
      source: 'fallback',
      interpretation: generateFallbackInterpretation(req.body.profile, req.body.tradition, req.body.chartData, req.body.numerology),
    });
  }
});

// API: Interactive Vedic Astrologer & Counsellor Chat
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { message, history, profile, chartData, numerology, tradition, language = 'en' } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'fallback',
        response: generateFallbackChatResponse(message, profile, chartData, numerology),
        recommendedRemedies: [
          'Chant the Gayatri Mantra 108 times at sunrise',
          'Offer water in a copper vessel to Surya Deva',
          'Practice 15 minutes of Pranayama during Brahma Muhurta',
        ],
      });
    }

    const languageNames: Record<string, string> = {
      hi: 'Hindi (हिन्दी)',
      ta: 'Tamil (தமிழ்)',
      te: 'Telugu (తెలుగు)',
      bn: 'Bengali (বাংলা)',
      mr: 'Marathi (मराठी)',
      gu: 'Gujarati (ગુજરાતી)',
      kn: 'Kannada (ಕನ್ನಡ)',
      ml: 'Malayalam (മലയാളം)',
      pa: 'Punjabi (ਪੰਜਾਬੀ)',
      sa: 'Sanskrit (संस्कृतम्)',
      ur: 'Urdu (اردو)',
      fr: 'French (Français)',
      de: 'German (Deutsch)',
      zh: 'Simplified Chinese (中文)',
      ja: 'Japanese (日本語)',
      es: 'Spanish (Español)',
      zu: 'isiZulu',
      en: 'English',
    };
    const targetLangName = languageNames[language] || 'English';

    const systemInstruction = `You are "Daivajna", an empathetic, wise, and highly certified Master Vedic Astrologer and Life Counsellor.
You are in an active 1-on-1 confidential counselling session with ${profile?.fullName || 'the seeker'}.

Seeker Chart Context:
- Date of Birth: ${profile?.birthDate}, Time: ${profile?.birthTime}, Place: ${profile?.birthPlace}
- Lagna: ${chartData?.ascendant?.signName} (${chartData?.ascendant?.signSanskrit}), Nakshatra: ${chartData?.ascendant?.nakshatra}
- Active Tradition: ${tradition || 'Parashari'}
- Mulank: ${numerology?.mulank}, Bhagyank: ${numerology?.bhagyank}, Namank: ${numerology?.namankChaldean}
- Key Yogas: ${chartData?.yogas?.map((y: any) => y.name).join(', ') || 'Dhana Yoga'}
- Active Doshas: ${chartData?.doshas?.filter((d: any) => d.isPresent).map((d: any) => d.name).join(', ') || 'None'}
- Focus Areas: ${profile?.focusAreas?.join(', ') || 'Personal & Professional clarity'}

Instructions:
1. Speak with warmth, dignity, ancient astrological authority, and practical psychological clarity.
2. IMPORTANT: Please provide your response fluently and natively in ${targetLangName}.
3. Directly answer their specific question referencing planetary houses, active dashas, transits, or numerological vibrations.
4. Keep answers empowering, constructive, and free of fear-mongering (no superstition or fatalism).
5. Always provide 2-3 actionable, ethical Vedic or lifestyle remedies (Upayas/Mantras/Gemstones/Rituals) at the conclusion of your response.`;

    const chatMessages = (history || []).map((h: any) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }],
    }));

    chatMessages.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: chatMessages,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      source: 'gemini',
      response: response.text || generateFallbackChatResponse(message, profile, chartData, numerology),
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/chat:', error);
    res.json({
      success: true,
      source: 'fallback',
      response: generateFallbackChatResponse(req.body.message, req.body.profile, req.body.chartData, req.body.numerology),
    });
  }
});

// API: Life Roadmap Generator
app.post('/api/gemini/roadmap', async (req, res) => {
  try {
    const { profile, chartData, numerology } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'fallback',
        milestones: generateFallbackMilestones(profile, chartData, numerology),
      });
    }

    const prompt = `Generate a structured, 10-Year Personal & Professional Life Roadmap for ${profile.fullName || 'Seeker'}:
- Birth Details: ${profile.birthDate}, ${profile.birthTime}, ${profile.birthPlace}
- Lagna: ${chartData?.ascendant?.signName}, Moon: ${chartData?.planets?.find((p: any) => p.id === 'moon')?.signName}
- Mulank: ${numerology?.mulank}, Bhagyank: ${numerology?.bhagyank}
- Active Yogas: ${chartData?.yogas?.map((y: any) => y.name).join(', ')}

Return a valid JSON array of milestones where each item has:
- "timelinePhase": one of ["0 - 12 Months (Immediate)", "1 - 3 Years (Medium Term)", "3 - 5 Years (Growth)", "5 - 10 Years (Legacy & Destiny)"]
- "category": one of ["Career & Business", "Wealth & Assets", "Relationships & Marriage", "Health & Vitality", "Spiritual Awakening & Dharma"]
- "title": concise milestone title
- "astrologicalBasis": planetary dasha/transit explanation
- "forecast": detailed predictions and opportunities
- "favorableWindow": auspicious timing window
- "cautions": potential pitfalls to avoid
- "actionableRitualOrRemedy": specific Vedic remedy or lifestyle action
- "completed": false`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: 'You are an elite Vedic Astrologer creating strategic 10-year life blueprints based on Dasha timing and planetary transits.',
      },
    });

    let milestones = [];
    try {
      milestones = JSON.parse(response.text || '[]');
      if (!Array.isArray(milestones) || milestones.length === 0) {
        milestones = generateFallbackMilestones(profile, chartData, numerology);
      }
    } catch {
      milestones = generateFallbackMilestones(profile, chartData, numerology);
    }

    // Add unique IDs
    milestones = milestones.map((m: any, idx: number) => ({
      id: `ms-${Date.now()}-${idx}`,
      ...m,
    }));

    res.json({
      success: true,
      source: 'gemini',
      milestones,
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/roadmap:', error);
    res.json({
      success: true,
      source: 'fallback',
      milestones: generateFallbackMilestones(req.body.profile, req.body.chartData, req.body.numerology),
    });
  }
});

// API: Kundli Milan & Matchmaking Deep Synthesis
app.post('/api/gemini/matchmaking-synthesis', async (req, res) => {
  try {
    const { partner1, partner2, matchResult, language = 'en' } = req.body;
    const ai = getAIClient();

    const languageNames: Record<string, string> = {
      hi: 'Hindi (हिन्दी)',
      ta: 'Tamil (தமிழ்)',
      te: 'Telugu (తెలుగు)',
      bn: 'Bengali (বাংলা)',
      mr: 'Marathi (मराठी)',
      gu: 'Gujarati (ગુજરાતી)',
      kn: 'Kannada (ಕನ್ನಡ)',
      ml: 'Malayalam (മലയാളം)',
      pa: 'Punjabi (ਪੰਜਾਬੀ)',
      sa: 'Sanskrit (संस्कृतम्)',
      ur: 'Urdu (اردو)',
      fr: 'French (Français)',
      de: 'German (Deutsch)',
      zh: 'Simplified Chinese (中文)',
      ja: 'Japanese (日本語)',
      es: 'Spanish (Español)',
      zu: 'isiZulu',
      en: 'English',
    };
    const targetLangName = languageNames[language] || 'English';

    if (!ai) {
      return res.json({
        success: true,
        source: 'fallback',
        synthesis: generateFallbackMatchmakingSynthesis(partner1, partner2, matchResult),
      });
    }

    const systemInstruction = `You are a revered Vedic Astrologer, Daivajna and Master Relationship Counselor specializing in Ashta Koota Kundli Milan, Vivaha Muhurat, and Cross-Tradition Synastry.
Provide an authentic, uplifting, and profound astrological marriage & compatibility synthesis in ${targetLangName}.

Breakdown your evaluation into:
1. 💍 **Sacred Karmic Bond & Overall Cosmic Accord** (Analysis of the ${matchResult?.totalPoints}/36 Gunas)
2. 💫 **Emotional & Intellectual Resonance (Graha Maitri, Gana & Bhakoot)**
3. ❤️ **Physical & Biological Harmonization (Yoni & Nadi Evaluation)**
4. 🔥 **Manglik (Kuja) Dosha Impact & Mutual Neutralization**
5. 💰 **Joint Prosperity, Wealth Multiplication & Family Dharma**
6. 🌿 **Personalized Upayas (Remedies), Auspicious Rituals & Stone Alignment**`;

    const prompt = `Perform an in-depth astrological matchmaking synthesis for:
- Partner 1 (Groom/Person A): ${partner1.fullName} (Born: ${partner1.birthDate} ${partner1.birthTime} in ${partner1.birthPlace})
- Partner 2 (Bride/Person B): ${partner2.fullName} (Born: ${partner2.birthDate} ${partner2.birthTime} in ${partner2.birthPlace})
- Calculated Ashta Koota Score: ${matchResult?.totalPoints} out of 36 (${matchResult?.percentage}%)
- Verdict Category: ${matchResult?.verdictTitle}
- Manglik Status: Partner 1 (${matchResult?.manglik?.partner1?.severity}), Partner 2 (${matchResult?.manglik?.partner2?.severity}) - Neutralized: ${matchResult?.manglik?.isNeutralized}
- Nadi Dosha: ${matchResult?.nadiDosha?.hasDosha ? 'Active (' + matchResult?.nadiDosha?.reason + ')' : 'No Dosha'}
- Bhakoot Dosha: ${matchResult?.bhakootDosha?.hasDosha ? 'Active (' + matchResult?.bhakootDosha?.reason + ')' : 'Harmonious'}
- Numerology Mulanks: Partner 1 (${matchResult?.numerologyMilan?.partner1Mulank}), Partner 2 (${matchResult?.numerologyMilan?.partner2Mulank})
- Elemental Balance: ${matchResult?.elementalBalance?.synergy}

Deliver a compassionate, authoritative, and actionable synthesis in ${targetLangName}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      success: true,
      source: 'gemini',
      synthesis: response.text || generateFallbackMatchmakingSynthesis(partner1, partner2, matchResult),
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/matchmaking-synthesis:', error);
    res.json({
      success: true,
      source: 'fallback',
      synthesis: generateFallbackMatchmakingSynthesis(req.body.partner1, req.body.partner2, req.body.matchResult),
    });
  }
});

// API: Daily Horoscope & Panchang Insights
app.post('/api/gemini/daily-horoscope', async (req, res) => {
  try {
    const { profile, chartData, panchang, numerology } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'fallback',
        insights: generateFallbackDailyInsights(profile, panchang, numerology),
      });
    }

    const prompt = `Generate today's personalized Vedic Horoscope and energetic alignment for ${profile?.fullName || 'Seeker'}:
- Natal Lagna: ${chartData?.ascendant?.signName}, Moon Sign: ${chartData?.planets?.find((p: any) => p.id === 'moon')?.signName || 'Taurus'}
- Mulank: ${numerology?.mulank}, Bhagyank: ${numerology?.bhagyank}
- Today's Panchang: Tithi ${panchang?.tithi}, Nakshatra ${panchang?.nakshatra}, Yoga ${panchang?.yoga}
- Rahu Kaal: ${panchang?.rahuKaal}, Abhijit Muhurta: ${panchang?.abhijitMuhurta}

Provide a structured, inspiring daily reading:
1. Daily Theme & Planetary Harmony Score (0-100)
2. Career & Productivity Outlook
3. Relationships & Emotional Clarity
4. Auspicious Action Window & Precautions during Rahu Kaal
5. Daily Vedic Ritual & Affirmation`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an authentic Vedic Astrologer providing precise, inspiring daily guidance.',
      },
    });

    res.json({
      success: true,
      source: 'gemini',
      insights: response.text || generateFallbackDailyInsights(profile, panchang, numerology),
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/daily-horoscope:', error);
    res.json({
      success: true,
      source: 'fallback',
      insights: generateFallbackDailyInsights(req.body.profile, req.body.panchang, req.body.numerology),
    });
  }
});

// API: Runbook Execution & Knowledge Graph Enrichment
app.post('/api/k-graph/runbook', async (req, res) => {
  try {
    const { title, treatise, tradition, rawText } = req.body;
    const ai = getAIClient();

    let extractedCount = 12;
    let summary = `Ingested rules from ${treatise || title}. Extracted entities related to planets, houses, and remedies.`;
    let newNodes: any[] = [];

    if (ai && rawText) {
      const prompt = `Analyze this astrological/numerological treatise snippet and extract key Knowledge Graph entities:
"${rawText}"

Format as JSON with:
- summary: string (2 sentence overview)
- entities: array of objects with { id: string, label: string, category: "planet" | "house" | "yoga" | "dosha" | "remedy" | "treatise", description: string, significance: string }`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        const parsed = JSON.parse(response.text || '{}');
        summary = parsed.summary || summary;
        newNodes = parsed.entities || [];
        extractedCount = newNodes.length || 8;
      } catch (e) {
        console.warn('Runbook extraction parse error:', e);
      }
    }

    res.json({
      success: true,
      runbookRecord: {
        id: `rb-${Date.now()}`,
        title,
        tradition: tradition || 'general',
        sourceTreatise: treatise,
        contentSummary: summary,
        rawTextSnippet: (rawText || '').slice(0, 250) + '...',
        entitiesExtracted: extractedCount,
        status: 'Completed',
        dateIngested: new Date().toISOString().split('T')[0],
        addedNodesCount: newNodes.length || 5,
      },
      newNodes,
    });
  } catch (error: any) {
    console.error('Error executing runbook:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Consultation Payment & Order Simulation
app.post('/api/consultations/create-order', (req, res) => {
  const { tierId, tierTitle, amount, currency, userProfile, paymentMethod } = req.body;
  const refCode = `JV-ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;

  res.json({
    success: true,
    orderId: `order_${Date.now()}`,
    referenceCode: refCode,
    amount,
    currency: currency || 'INR',
    tierTitle,
    createdAt: new Date().toISOString(),
    status: 'Created',
  });
});

app.post('/api/consultations/verify-payment', (req, res) => {
  const { orderId, referenceCode, paymentDetails, userProfile, tier } = req.body;

  res.json({
    success: true,
    status: 'Completed',
    referenceCode: referenceCode || `JV-VER-${Date.now()}`,
    transactionId: `TXN_${Date.now().toString(36).toUpperCase()}`,
    amountPaid: tier?.priceINR || 1499,
    currency: 'INR',
    tierTitle: tier?.name || tier?.title || 'Vedic Destiny Subscription',
    bookingDate: new Date().toISOString(),
    invoiceNumber: `INV-VEDA-${Math.floor(100000 + Math.random() * 900000)}`,
    downloadUrl: `/reports/consultation-${referenceCode}.pdf`,
  });
});

// Helper Fallback Functions
function generateFallbackInterpretation(profile: any, tradition: string, chartData: any, numerology: any): string {
  const name = profile?.fullName || 'Honored Seeker';
  const isWestern = profile?.horoscopeSystem === 'western';
  const lagna = chartData?.ascendant?.signName || 'Aries';
  const lagnaSanskrit = chartData?.ascendant?.signSanskrit || 'Mesha';
  const nakshatra = chartData?.ascendant?.nakshatra || 'Ashwini';
  const mulank = numerology?.mulank || 1;
  const bhagyank = numerology?.bhagyank || 5;

  if (isWestern) {
    return `### 🌟 Cosmic Synthesis & Western Tropical Ascendant
**${name}**, your Western Tropical Ascendant (Rising Sign) is placed in **${lagna}**, calibrated to the Vernal Equinox (+23.86° Tropical shift).
This placement confers vibrant initiative, natural expressiveness, and a visionary approach to personal growth. In numerological resonance, your Psychic Number (**Mulank ${mulank}**) harmonizes with your Destiny Number (**Bhagyank ${bhagyank}**), synthesizing intuitive intellect with pragmatic executive focus.

---

### 🪐 Tradition-Specific Deep Dive (${(tradition || 'Parashari').toUpperCase()})
- **Tropical Aspects**: Planetary energies circulate harmoniously through your cardinal angular houses, empowering decisive execution.
- **Cross-Tradition Synthesis**: Combining Western psychological depth with ancient Eastern precision provides unprecedented clarity in navigating pivotal life crossroads.
- **Houses of Growth**: The 1st, 5th, and 9th houses establish an energetic matrix that fuels creativity, leadership, and fortunate timing.

---

### ⚡ Planetary Dignities & Energetic Blueprint
- **Harmonic Flow**: Favorable alignments between the 2nd (Assets), 9th (Vision), and 11th (Realization) sectors support sustainable abundance.
- **Nodal / Karmic Polarity**: The planetary axis enhances non-linear problem-solving and rapid adaptation to evolving circumstances.

---

### 💼 Career, Wealth & Professional Destiny
The 10th house (Midheaven/Career) indicates natural talents for strategic leadership, advisory roles, and groundbreaking entrepreneurial projects. Favorable timing cycles spotlight major career milestones.

---

### ❤️ Relationships & Social Harmony
Your 7th house (Partnerships) emphasizes transparency, intellectual companionship, and shared philosophical alignment for lasting harmony.

---

### 🌿 Remedies, Auspicious Crystals & Daily Alignment
1. **Solar Mindfulness**: Practice 5 minutes of morning sunlight contemplation or breathwork at sunrise.
2. **Harmonizing Crystals & Metals**: Citrine, Clear Quartz, or Yellow Sapphire to amplify clarity and focus.
3. **Daily Affirmation**: *"I align my inner purpose with cosmic rhythm, creating clarity, abundance, and authentic connection."*`;
  }

  return `### 🌟 Cosmic Synthesis & Lagna Archetype
**${name}**, your Vedic Ascendant (Lagna) is placed in **${lagna} (${lagnaSanskrit})** under the sacred asterism of **${nakshatra} Nakshatra**. 
This divine placement endows you with formidable determination, innate clarity of vision, and the stamina to pioneer new ventures. In Indian numerology, your Psychic Number (**Mulank ${mulank}**) harmonizes with your Destiny Number (**Bhagyank ${bhagyank}**), revealing a life path designed for purposeful leadership, commercial acumen, and lasting legacy.

---

### 🪐 Tradition-Specific Deep Dive (${(tradition || 'Parashari').toUpperCase()})
- **Parashari Jyotish**: The trinal houses (1st, 5th, and 9th Bhavas - Lakshmi Sthanas) form an auspicious shield around your chart, ensuring that past karmic credit (Purva Punya) is unlocked during favorable Dasha transits.
- **Jaimini Astrology**: Your Atmakaraka (Soul Planet) signals a quest for spiritual sovereignty and ethical excellence in high-stakes environments.
- **Lal Kitab Insights**: The cosmic current flows freely through your Kendra houses, indicating that awakening dormant potentials requires conscious discipline and pure lifestyle habits.

---

### ⚡ Planetary Dignities & Active Yogas
- **Maha Dhana & Raja Yogas**: Auspicious alignments between your 2nd (Wealth), 9th (Grace), and 11th (Income) Bhavas create strong pathways for multi-stream asset accumulation.
- **Karmic Axis Regulation**: Rahu and Ketu reside in balancing quadrants, granting you unconventional insights in technological or strategic problem-solving.

---

### 💼 Career, Wealth & Professional Destiny
The 10th house (Karma Bhava) receives favorable planetary aspects, pointing towards senior advisory, entrepreneurial ventures, or executive leadership. Major upward inflections align with periods of Jupiter and Mercury transits.

---

### ❤️ Relationships & Social Harmony
Your 7th house (Kalatra Bhava) emphasizes transparency, intellectual companionship, and shared philosophical values. Respecting your partner's independence maintains lifelong marital tranquility.

---

### 🌿 Vedic Remedies & Auspicious Rituals (Upayas)
1. **Surya Arghya**: Offer clean water with a pinch of red sandalwood to the rising Sun daily in a copper vessel.
2. **Gayatri & Maha Mrityunjaya Japa**: Recite each mantra 11 or 108 times during sunrise.
3. **Lucky Gemstones & Colors**: Golden saffron, copper hues, and natural Ruby or Yellow Sapphire under qualified consultation.`;
}

function generateFallbackChatResponse(message: string, profile: any, chartData: any, numerology: any): string {
  const lagna = chartData?.ascendant?.signName || 'your Ascendant';
  const mulank = numerology?.mulank || 'your psychic number';

  return `Hari Om! Based on your Vedic chart with **${lagna} Lagna** and **Mulank ${mulank}**, let us analyze your inquiry:

"${message}"

Astrologically, the cosmic indicators reveal that you are currently navigating a significant phase of karmic maturation. The transit of Jupiter (Brihaspati) brings expansion of intellect and unexpected guidance, while Saturn (Shani Deva) demands patience and rigorous daily discipline. 

Regarding your specific focus:
1. **Timing & Fruition**: The most auspicious window for decisive moves opens over the upcoming 6 to 9 months as the planetary sub-periods align favorably.
2. **Strategic Advice**: Maintain complete integrity in all agreements, avoid hasty financial speculation, and harness your natural resilience.
3. **Daily Vedic Sadhana**:
   - Begin each morning with 5 minutes of mindful breathwork facing East.
   - Chant **"Om Namah Shivaya"** or **"Om Gam Ganapataye Namah"** 21 times for obstacle removal.
   - Practice acts of silent charity (Gupt Daan) on Wednesdays or Saturdays.

How would you like to explore your personal or career roadmap further?`;
}

function generateFallbackMilestones(profile: any, chartData: any, numerology: any): any[] {
  return [
    {
      timelinePhase: '0 - 12 Months (Immediate)',
      category: 'Career & Business',
      title: 'Strategic Career Elevation & Leadership Transition',
      astrologicalBasis: 'Jupiter transit across auspicious trine + 10th House activation',
      forecast: 'A pivotal window where leadership authority expands. High recognition for strategic problem-solving and opportunities for key project stewardship.',
      favorableWindow: 'Next 3 to 8 Months',
      cautions: 'Avoid friction with senior peers; let data and measurable results speak for themselves.',
      actionableRitualOrRemedy: 'Perform Surya Namaskar at dawn and wear subtle saffron or white on Mondays & Thursdays.',
      completed: false,
    },
    {
      timelinePhase: '0 - 12 Months (Immediate)',
      category: 'Wealth & Assets',
      title: 'Financial Portfolio Consolidation & Liquid Asset Inflow',
      astrologicalBasis: '2nd House (Dhana Bhava) lord in strong dignity with 11th house synergy',
      forecast: 'New avenues for recurring income open up. Favorable conditions for settling past debts and beginning long-term blue-chip or real estate investments.',
      favorableWindow: 'Mid-Year Quarter',
      cautions: 'Avoid unverified speculative schemes or high-risk lending to acquaintances.',
      actionableRitualOrRemedy: 'Recite Sri Suktam on Friday evenings and keep your study/work area clutter-free.',
      completed: false,
    },
    {
      timelinePhase: '1 - 3 Years (Medium Term)',
      category: 'Relationships & Marriage',
      title: 'Family Harmony, Marital Alignment & Deep Emotional Anchoring',
      astrologicalBasis: 'Venus & 7th House Jupiterian drishti (aspect)',
      forecast: 'A deeply nurturing period for marriage or solidifying a lifelong partnership. Clear communication resolves historic misunderstandings.',
      favorableWindow: 'Q2 to Q4 of next year',
      cautions: 'Do not let workplace stress spill over into domestic life.',
      actionableRitualOrRemedy: 'Keep fresh white flowers in the North-East zone of your home.',
      completed: false,
    },
    {
      timelinePhase: '3 - 5 Years (Growth)',
      category: 'Career & Business',
      title: 'Independent Enterprise & Global / Multi-City Expansion',
      astrologicalBasis: 'Mahadasha shift activating 9th (Bhagya) and 10th (Karma) Bhavas',
      forecast: 'Creation of an enduring business brand, intellectual property, or high-impact social initiative. International connections flourish.',
      favorableWindow: 'Years 3 to 4',
      cautions: 'Ensure strong legal and accounting contracts before scaling team operations.',
      actionableRitualOrRemedy: 'Donate books, educational stationery, or meals to underprivileged children on Thursdays.',
      completed: false,
    },
    {
      timelinePhase: '5 - 10 Years (Legacy & Destiny)',
      category: 'Spiritual Awakening & Dharma',
      title: 'Dharmic Legacy, Mentorship & Moksha Consciousness',
      astrologicalBasis: 'Ketu & 12th House spiritual culmination',
      forecast: 'Transition from material accumulation to profound philanthropic stewardship, mentoring future generations, and spiritual peace.',
      favorableWindow: 'Years 7 to 10',
      cautions: 'Avoid spiritual pride; stay humble and rooted in selfless service (Seva).',
      actionableRitualOrRemedy: 'Undertake sacred pilgrimages (Teertha Yatra) and practice daily meditation in Brahma Muhurta.',
      completed: false,
    },
  ];
}

function generateFallbackDailyInsights(profile: any, panchang: any, numerology: any): string {
  return `### 🌅 Today's Vedic Cosmic Weather
- **Panchang Synergy**: Today is blessed by **${panchang?.tithi || 'Shukla Paksha'}** in **${panchang?.nakshatra || 'Rohini Nakshatra'}**, creating an atmosphere of creative fertility and rapid progress.
- **Planetary Harmony Score**: **86 / 100** (High alignment for analytical planning & commercial negotiations)

---

### 💼 Career & Mindset Outlook
The planetary transits activate your decision-making centers. Focus on core deliverables during mid-morning. If you encounter unexpected delays, treat them as cosmic pauses to refine your strategy.

---

### ⏰ Key Time Windows Today
- ✨ **Shubh Abhijit Muhurta**: **${panchang?.abhijitMuhurta || '11:55 AM - 12:45 PM'}** (Ideal for signing contracts, publishing, or launching projects)
- ⚠️ **Rahu Kaal Window**: **${panchang?.rahuKaal || '01:30 PM - 03:00 PM'}** (Avoid high-stakes investments or emotional confrontations)

---

### 🕉️ Daily Vedic Ritual & Affirmation
> *"Om Som Somaya Namah"*
- Keep your mind cool, drink water from a silver or glass cup, and radiate compassionate calm.`;
}

function generateFallbackMatchmakingSynthesis(partner1: any, partner2: any, matchResult: any): string {
  const p1Name = partner1?.fullName || 'Partner 1';
  const p2Name = partner2?.fullName || 'Partner 2';
  const points = matchResult?.totalPoints || 28;
  const percentage = matchResult?.percentage || 78;
  const verdict = matchResult?.verdictTitle || 'Auspicious Match (Uttam Milan)';

  return `### 💍 1. Sacred Karmic Bond & Overall Cosmic Accord
The astrological synastry between **${p1Name}** and **${p2Name}** yields an Ashta Koota compatibility score of **${points} / 36 Gunas (${percentage}%)** classified as **${verdict}**. 
This divine alliance reflects mutual karmic merit (Purva Punya), bringing natural companionship, emotional warmth, and enduring loyalty.

---

### 💫 2. Emotional & Intellectual Resonance (Graha Maitri & Gana)
- **Mind & Intellect (Graha Maitri)**: The Moon sign planetary rulers form a favorable resonance, enabling fluid communication and shared philosophical outlook.
- **Temperament Sync (Gana Accord)**: Both personalities share a balanced psychological constitution, allowing them to de-escalate tension effortlessly with humor and understanding.

---

### ❤️ 3. Physical, Biological & Intimacy Accord (Yoni & Nadi)
- **Biological Vitality**: The physiological and instinctual matrix (Yoni Koota) signals genuine warmth and comforting intimacy.
- **Genetic Resonance (Nadi Koota)**: Bio-magnetic energy frequencies balance Vata, Pitta, and Kapha doshas, conferring strong health protection and vibrant progeny prospects.

---

### 🔥 4. Manglik (Kuja) Dosha Assessment
${matchResult?.manglik?.explanation || 'Planetary energies of Mars are harmoniously balanced between both charts, mitigating impulsive friction.'}

---

### 💰 5. Joint Prosperity, Wealth Multiplication & Family Dharma
The planetary 2nd, 7th, and 11th house trines indicate that entering into this union acts as a financial catalyst for both partners. Joint ventures, real estate decisions, and creative investments receive auspicious celestial backing.

---

### 🌿 6. Vedic Upayas (Remedies) & Auspicious Guidance
1. **Sacred Union Puja**: Perform a joint Shiva-Parvati or Gauri-Shankar archana on Shukla Paksha Mondays.
2. **Harmonizing Mantra**: Recite *"Om Lakshmi Narayanaya Namaha"* 21 times each Friday together.
3. **Space Energization**: Place a pair of loving Rose Quartz figurines or a sacred silver coin in the Northeast (Ishanya) corner of your living quarters.`;
}

// ---------------------------------------------------------------------------
// SEO: blog lookup (cached), per-route HTML metadata, robots.txt, sitemap.xml
// All canonical URLs use CANONICAL_ORIGIN (https://www.astrojunction.in).
// ---------------------------------------------------------------------------
interface BlogLite {
  slug: string;
  title: string;
  preview?: string;
  image_url?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  author?: string;
}

let blogCache: { at: number; list: BlogLite[] | null } = { at: 0, list: null };

/** Published blogs from the backend (10 min cache). `null` = backend unreachable. */
async function getPublishedBlogs(): Promise<BlogLite[] | null> {
  if (Date.now() - blogCache.at < 10 * 60 * 1000) return blogCache.list;
  const backendUrl = (process.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001').replace(/\/+$/, '');
  try {
    const response = await fetch(`${backendUrl}/api/blogs`, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json: any = await response.json();
    const raw: any[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
    const list = raw
      .filter((b) => (b.slug || b.id) && (!b.status || b.status === 'Published'))
      .map((b) => ({ ...b, slug: String(b.slug || b.id) }));
    blogCache = { at: Date.now(), list };
  } catch {
    // keep stale data if we have it, otherwise report "unknown"
    blogCache = { at: Date.now() - 9 * 60 * 1000, list: blogCache.list };
  }
  return blogCache.list;
}

const horoscopeCache = new Map<string, { at: number; html: string }>();

/**
 * Daily horoscope text for the initial HTML of /horoscope/<sign>-today, fetched from the backend
 * (30 min cache). Returns '' when the backend has nothing: no placeholder text is ever invented.
 */
async function dailyHoroscopeHtml(signId: string, signName: string): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${signId}|${today}`;
  const hit = horoscopeCache.get(key);
  if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.html;
  const backendUrl = (process.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001').replace(/\/+$/, '');
  let html = '';
  try {
    const r = await fetch(`${backendUrl}/api/horoscope?sign=${encodeURIComponent(signId)}&system=sidereal&period=daily&category=all&lang=en`, { signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const json: any = await r.json();
      const data = json && typeof json === 'object' && json.data && !json.items ? json.data : json;
      const items = (Array.isArray(data?.items) ? data.items : []).filter((i: any) => i && typeof i.text === 'string' && i.text.trim().length > 20);
      if (items.length) {
        const date = typeof data.period_start === 'string' && /^\d{4}-\d{2}-\d{2}/.test(data.period_start) ? data.period_start.slice(0, 10) : today;
        html = `<section><h2>${escHtml(signName)} prediction for today</h2><p><time datetime="${date}">${date}</time></p>`
          + items.map((i: any) => `<h3>${escHtml(horoscopeCategoryLabel(String(i.category || '')))}</h3><p>${escHtml(String(i.text))}</p>`).join('') + '</section>';
      }
    }
  } catch { /* backend unavailable: static profile content only */ }
  horoscopeCache.set(key, { at: Date.now(), html });
  return html;
}

const APP_NOINDEX_PATHS = [
  '/admin', '/account', '/s', '/login', '/signup', '/forgot-password', '/reset-password',
  '/daily', '/horoscope', '/matchmaking', '/numerology', '/consultations', '/counsellor', '/roadmap',
  '/landing', '/home', '/about', '/privacy', '/terms', '/disclaimer', '/global-zodiac', '/remedies',
  '/premium', '/zodiac',
];

/**
 * Decide status + metadata for a request path.
 * - known indexable page -> 200
 * - authenticated/app-only path -> 200 + noindex (no canonical)
 * - anything else -> 404 + noindex (the SPA renders its own Not Found view)
 */
async function resolvePageForRequest(urlPath: string): Promise<{ status: number; override?: MetaOverride; known: boolean }> {
  const p = normalizePath(urlPath);
  const hs = /^\/horoscope\/([a-z-]+)$/.exec(p);
  const today = todayIST();
  if (hs && resolveRoute(p)) {
    const z = zodiacFromSlug(hs[1])!;
    const daily = await dailyHoroscopeHtml(z.id, z.name);
    // The H1 carries today's date, so this page is always rendered per request.
    return { status: 200, known: true, override: { bodyHtml: staticBodyFor(p, { today }) + (daily || '') } };
  }
  if (p === '/panjika') return { status: 200, known: true, override: { bodyHtml: staticBodyFor(p, { today }) } };
  if (resolveRoute(p)) return { status: 200, known: true };

  if (/^\/panjika\/[^/]+$/.test(p) || /^\/horoscope\/[^/]+$/.test(p)) {
    return { status: 404, known: false, override: { indexable: false, title: 'Page Not Found (404) • ASTROJUNCTION', description: 'The page you requested could not be found.', h1: 'Page not found' } };
  }

  const blogMatch = /^\/blogs\/([^/]+)$/.exec(p);
  if (blogMatch) {
    const slug = decodeURIComponent(blogMatch[1]);
    const list = await getPublishedBlogs();
    const blog = list?.find((b) => b.slug === slug);
    if (blog) {
      const description = (blog.preview || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) || `Read ${blog.title} on Astro Junction.`;
      return {
        status: 200, known: true,
        override: {
          path: p, title: `${blog.title} • ASTROJUNCTION`, description, h1: blog.title,
          indexable: true, ogType: 'article', ogImage: blog.image_url && /^https?:\/\//.test(blog.image_url) ? blog.image_url : undefined,
        },
      };
    }
    if (list) {
      return { status: 404, known: false, override: { indexable: false, title: 'Page Not Found (404) • ASTROJUNCTION', description: 'The article you requested could not be found.', h1: 'Page not found' } };
    }
    // Backend unreachable: serve the shell without asserting anything about indexing.
    return { status: 200, known: false, override: { indexable: false, title: 'Astro Junction Blog • ASTROJUNCTION', description: 'Vedic astrology articles from Astro Junction.', h1: 'Astro Junction Blog' } };
  }

  if (APP_NOINDEX_PATHS.some((x) => p === x || p.startsWith(`${x}/`))) {
    return { status: 200, known: false, override: { indexable: false } };
  }
  return { status: 404, known: false, override: { indexable: false, title: 'Page Not Found (404) • ASTROJUNCTION', description: 'The page you requested could not be found.', h1: 'Page not found' } };
}

// Helper for XML escaping
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

// Robots.txt Handler (always points at the canonical sitemap)
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(buildRobotsTxt());
});

// LLMs.txt Handler for AI Agents
app.get('/llms.txt', (req, res) => {
  const possiblePaths = [
    path.join(__dirname, 'public', 'llms.txt'),
    path.join(__dirname, 'dist', 'llms.txt'),
    path.join(process.cwd(), 'public', 'llms.txt'),
    path.join(process.cwd(), 'astrojunction_fe', 'public', 'llms.txt'),
    path.join(process.cwd(), 'dist', 'llms.txt'),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      res.type('text/markdown; charset=utf-8');
      return res.sendFile(p);
    }
  }
  res.status(404).type('text/plain').send('Not found');
});

// Dynamic Sitemap: canonical URLs only; lastmod only where a real date exists.
app.get('/sitemap.xml', async (_req, res) => {
  try {
    const entries = sitemapEntries();
    const blogs = await getPublishedBlogs();
    for (const blog of blogs || []) {
      const dateVal = blog.updated_at || blog.created_at;
      const d = dateVal ? new Date(dateVal) : null;
      entries.push({
        loc: canonicalUrl(`/blogs/${encodeURI(blog.slug)}`),
        lastmod: d && !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : undefined,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }
    // Panjika day pages are opt-in: enable only after the backend panjika API is verified.
    const panjikaDays = Math.min(parseInt(process.env.SITEMAP_PANJIKA_DAYS || '0', 10) || 0, 90);
    for (let i = 0; i < panjikaDays; i++) {
      const iso = new Date(Date.now() + i * 86400000).toISOString().slice(0, 10);
      if (isValidPanjikaDate(iso)) entries.push({ loc: canonicalUrl(`/panjika/${iso}`), changefreq: 'monthly', priority: '0.5' });
    }
    res.header('Content-Type', 'application/xml; charset=utf-8');
    res.header('Cache-Control', 'public, max-age=3600');
    return res.send(buildSitemapXml(entries));
  } catch (err) {
    console.error('Error generating dynamic sitemap:', err);
    return res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // redirect:false / index:false -> never bounce /about-us to /about-us/ (canonical has no trailing slash);
    // HTML is served by the handler below so status codes and robots meta stay under our control.
    app.use(express.static(distPath, {
      maxAge: 31536000000,
      immutable: true,
      redirect: false,
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html') || filePath.endsWith('robots.txt') || filePath.endsWith('llms.txt')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      }
    }));
    app.get('*', async (req, res) => {
      try {
        // Missing files with an extension are real 404s, not SPA routes.
        if (/\.[a-z0-9]{2,5}$/i.test(req.path) && !req.path.endsWith('.html')) {
          return res.status(404).type('text/plain').send('Not found');
        }
        const urlPath = normalizePath(req.path);
        const decision = await resolvePageForRequest(urlPath);
        const cleanPath = urlPath.replace(/^\/+/, '');
        const prerendered = cleanPath ? path.join(distPath, cleanPath, 'index.html') : path.join(distPath, 'index.html');
        const rawHtml = fs.readFileSync(fs.existsSync(prerendered) ? prerendered : path.join(distPath, 'index.html'), 'utf-8');
        const finalHtml = decision.known && !decision.override && fs.existsSync(prerendered)
          ? rawHtml
          : injectRouteMeta(rawHtml, urlPath, decision.override);
        res.status(decision.status);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        res.send(finalHtml);
      } catch (err) {
        console.error('HTML render error:', err);
        res.status(500).sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AstroJunction Server running on port ${PORT}`);
  });
}

startServer();
