import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { AuthGate } from './components/AuthGate';
import { LandingPage } from './components/LandingPage';
import { DailyHoroscopeView } from './components/DailyHoroscopeView';
import { HoroscopeTraditionsView } from './components/HoroscopeTraditionsView';
import { MatchmakingView } from './components/MatchmakingView';
import { NumerologyView } from './components/NumerologyView';
import { AICounsellorChat } from './components/AICounsellorChat';
import { LifeRoadmapView } from './components/LifeRoadmapView';
import { ConsultationsPaymentView } from './components/ConsultationsPaymentView';
import PanjikaCalendarView from './components/PanjikaCalendarView';
import type { LegalPageView } from './components/LegalInfoPage';
import { Sparkles } from 'lucide-react';

// Route-Level Code Splitting for secondary modules, legal, and heavy admin views
const AdminDashboardView = React.lazy(() => import('./components/AdminDashboardView').then(m => ({ default: m.AdminDashboardView })));
const AdminUsersView = React.lazy(() => import('./components/AdminUsersView').then(m => ({ default: m.AdminUsersView })));
const AdminEventTrackingView = React.lazy(() => import('./components/AdminEventTrackingView').then(m => ({ default: m.AdminEventTrackingView })));
const AdminLogsView = React.lazy(() => import('./components/AdminLogsView').then(m => ({ default: m.AdminLogsView })));
const AdminRevenueView = React.lazy(() => import('./components/AdminRevenueView').then(m => ({ default: m.AdminRevenueView })));
const AdminLLMConfigView = React.lazy(() => import('./components/AdminLLMConfigView').then(m => ({ default: m.AdminLLMConfigView })));
const AdminSEOView = React.lazy(() => import('./components/AdminSEOView').then(m => ({ default: m.AdminSEOView })));
const AdminSubscriptionsView = React.lazy(() => import('./components/AdminSubscriptionsView').then(m => ({ default: m.AdminSubscriptionsView })));
const AdminKGraphView = React.lazy(() => import('./components/AdminKGraphView').then(m => ({ default: m.AdminKGraphView })));
const AdminBlogsView = React.lazy(() => import('./components/Blogs').then(m => ({ default: m.AdminBlogsView })));
const AdminLoginView = React.lazy(() => import('./components/AdminLoginView').then(m => ({ default: m.AdminLoginView })));
const LegalInfoPage = React.lazy(() => import('./components/LegalInfoPage'));
const NotFoundPage = React.lazy(() => import('./components/NotFoundPage'));

import { API_ENDPOINTS } from './config/api_config';
import { api } from './services/api';
import { ProfileModal, PRESET_CITIES } from './components/ProfileModal';
import { DisclaimerModal } from './components/DisclaimerModal';
import { SEO } from './components/SEO';
import { TAB_SEO_CONFIG, DEFAULT_SEO } from './config/seoConfig';
import { Footer } from './components/Footer';
import { StarfieldBackground } from './components/StarfieldBackground';
import { motion, AnimatePresence } from 'framer-motion';

import {
  UserProfile,
  HoroscopeTradition,
  ChatMessage,
  PanchangInfo,
  LifeMilestone,
  ConsultationTier,
  KGraphNode,
  KGraphEdge,
  RunbookConfig,
} from './types';
import i18n, { getManualLanguage, getAutoLanguage, getUrlLanguage, setManualLanguage, SupportedLanguage } from './i18n';

import {
  calculateVedicChart,
  calculateDailyPanchang,
  calculateNumerology,
  DEFAULT_CONSULTATION_TIERS,
  DEFAULT_ROADMAP,
} from './services/astroEngine';

import {
  INITIAL_KGRAPH_NODES,
  INITIAL_KGRAPH_EDGES,
  INITIAL_RUNBOOKS,
} from './services/kGraphData';

import { getToken, clearToken } from './services/api';
import {
  getCurrentUser,
  logout as logoutRequest,
  AuthUser,
} from './services/authApi';
import * as profileApi from './services/profileApi';
import { rotateSessionId } from './services/sessionTracker';
import { PublicSeoApp, getPublicSeoRoute } from './components/seo/PublicSeoApp';

const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile-1',
    fullName: 'Aarav Sharma',
    gender: 'male',
    birthDate: '1995-06-15',
    birthTime: '07:30',
    birthPlace: 'New Delhi, India',
    latitude: 28.6139,
    longitude: 77.2090,
    timezone: 5.5,
    focusAreas: [
      'Career & Executive Leadership',
      'Wealth, Investments & Business',
    ],
    notes:
      'Planning global tech expansion and career milestone promotion.',
    createdAt: new Date().toISOString(),
    isPremium: false,
    horoscopeSystem: 'vedic',
  },
  {
    id: 'profile-2',
    fullName: 'Priya Patel',
    gender: 'female',
    birthDate: '1998-11-22',
    birthTime: '14:45',
    birthPlace: 'Mumbai, India',
    latitude: 19.0760,
    longitude: 72.8777,
    timezone: 5.5,
    focusAreas: [
      'Marriage, Love & Kundli Milan',
      'Spiritual Dharma & Moksha',
    ],
    notes:
      'Looking for auspicious marriage timing and business partnership compatibility.',
    createdAt: new Date().toISOString(),
    isPremium: false,
    horoscopeSystem: 'western',
  },
];

export function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('auth') === 'login';
    }
    return false;
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Listen for popstate to restore auth modal when returning from Terms/Privacy in the same tab
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname === '/' || window.location.pathname === '') {
        const returnTo = sessionStorage.getItem('return_to_auth');
        if (returnTo) {
          sessionStorage.removeItem('return_to_auth');
          setAuthMode(returnTo as 'login' | 'register');
          setShowAuthGate(true);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // On load, if a token exists, verify it's still valid before showing the app.
  useEffect(() => {
    const token = getToken();

    if (!token) {
      setAuthChecked(true);
      return;
    }

    getCurrentUser()
      .then(async (user) => {
        setAuthUser(user);
        if (user.role === 'admin') {
          setActiveTab('admin_dashboard');
        }
        if (window.location.pathname === '/admin') {
          window.history.replaceState({}, '', '/');
        }
        try {
          const remoteProfiles = await profileApi.fetchProfiles();
          let baseProfile: UserProfile;
          if (remoteProfiles && remoteProfiles.length > 0) {
            setProfiles(remoteProfiles);
            baseProfile = remoteProfiles[0];
          } else {
            const userDefaultProfile: UserProfile = {
              ...DEFAULT_PROFILES[0],
              id: `profile-${user.id || Date.now()}`,
              fullName: user.fullName || 'Seeker',
            };
            setProfiles([userDefaultProfile]);
            baseProfile = userDefaultProfile;
          }

          // Check server payment history to sync unlocks immediately
          try {
            const res = await api.get<any>(API_ENDPOINTS.PAYMENT.HISTORY);
            const txList = Array.isArray(res) ? res : (res?.data && Array.isArray(res.data) ? res.data : []);
            const hasDaily = txList.some((tx: any) => tx.status === 'success' && (tx.item_id === 'daily_vedic_subscription' || Number(tx.amount) === 99));
            const hasMatchmaking = txList.some((tx: any) => tx.status === 'success' && (tx.item_id === 'matchmaking_regenerate_subscription' || Number(tx.amount) === 149));
            const unlockedRoadmaps = txList
              .filter((tx: any) => tx.status === 'success' && (tx.item_id?.startsWith('roadmap_') || [100, 150, 169, 200, 199, 250, 249, 300].includes(Number(tx.amount))))
              .map((tx: any) => {
                if (tx.item_id) return tx.item_id;
                const amt = Number(tx.amount);
                if (amt === 100) return 'roadmap_5_subscription';
                if (amt === 150) return 'roadmap_10_subscription';
                if (amt === 200 || amt === 169) return 'roadmap_15_subscription';
                if (amt === 250 || amt === 199) return 'roadmap_20_subscription';
                if (amt === 300 || amt === 249) return 'roadmap_25_subscription';
                return 'roadmap_5_subscription';
              });

            if (hasDaily) {
              localStorage.setItem('jyotish_user_premium', 'true');
              localStorage.setItem('jyotish_daily_vedic_subscription_active', 'true');
              baseProfile.isPremium = true;
            }
            if (hasMatchmaking) {
              localStorage.setItem('jyotish_matchmaking_subscribed', 'true');
              localStorage.setItem('jyotish_matchmaking_regenerate_subscription_active', 'true');
              (baseProfile as any).isMatchmakingPremium = true;
            }
            if (unlockedRoadmaps.length > 0) {
              unlockedRoadmaps.forEach((id: string) => localStorage.setItem(`jyotish_${id}_active`, 'true'));
              (baseProfile as any).unlockedRoadmapTiers = Array.from(new Set([...((baseProfile as any).unlockedRoadmapTiers || []), ...unlockedRoadmaps]));
            }
          } catch (histErr) {
            console.warn('Initial payment history check error:', histErr);
          }

          setCurrentProfile(baseProfile);
        } catch (err) {
          console.warn('Could not load profiles from server:', err);
        }
      })
      .catch(() => clearToken())
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = () => {
    logoutRequest();
    setAuthUser(null);

    // Clear user-specific premium keys from local storage so they don't leak to other users
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('jyotish_') && key.endsWith('_active')) {
          localStorage.removeItem(key);
        }
      });
      localStorage.removeItem('jyotish_user_premium');
      localStorage.removeItem('jyotish_matchmaking_subscribed');
    } catch (e) {
      console.warn('Failed to clear local storage premium keys', e);
    }
  };

  const resolveTabFromLocation = (): string => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search || window.location.hash.replace(/^#/, ''));
        let urlTab = params.get('tab');
        if (!urlTab) {
          try {
            urlTab = new URL(window.location.href).searchParams.get('tab');
          } catch {}
        }
        if (urlTab) return urlTab;

        const cleanPath = window.location.pathname.replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase();
        if (cleanPath) {
          if (cleanPath === 'about' || cleanPath === 'about-us') return 'about-us';
          if (cleanPath === 'privacy' || cleanPath === 'privacy-policy') return 'privacy-policy';
          if (cleanPath === 'terms' || cleanPath === 'terms-and-conditions') return 'terms-and-conditions';
          if (cleanPath === 'faq') return 'faq';
          if (cleanPath === 'cookie-policy') return 'cookie-policy';
          if (cleanPath === 'disclaimer') return 'terms-and-conditions';
          if (cleanPath === 'blogs' || cleanPath.startsWith('blogs/') || ['global-zodiac', 'panjika', 'remedies', 'premium', 'zodiac'].includes(cleanPath)) return 'landing';
          const validTabs = ['daily', 'horoscope', 'matchmaking', 'numerology', 'consultations', 'counsellor', 'roadmap', 'landing', 'home'];
          if (validTabs.includes(cleanPath)) return cleanPath;
          // Unrecognized route -> Custom 404
          return 'not_found';
        }
      }
    } catch {}
    return 'daily';
  };

  const [activeTab, setActiveTab] = useState<string>(() => resolveTabFromLocation());
  const [landingResetKey, setLandingResetKey] = useState(0);

  const handleResetLanding = () => {
    setLandingResetKey(prev => prev + 1);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/' || window.location.search) {
        window.history.replaceState({}, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const [selectedConsultationTierId, setSelectedConsultationTierId] = useState<string | null>(null);
  const [dynamicSeoMap, setDynamicSeoMap] = useState<Record<string, any>>({});
  const [activePlans, setActivePlans] = useState<any[]>([]);

  useEffect(() => {
    // Fetch SEO Config
    api.get<any>('/api/seo-config')
      .then((res) => {
        const data = res?.data || res;
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setDynamicSeoMap(data);
        }
      })
      .catch(() => { });

    // Fetch Active Subscription Plans
    api.get<any>('/api/subscription-plans/active')
      .then((res) => {
        const data = res?.data || res;
        if (Array.isArray(data)) {
          // Map to match the frontend ConsultationTier structure
          const mapped = data.map(p => ({
            id: p.id,
            name: p.plan_name,
            priceINR: Number(p.price_inr),
            priceUSD: p.price_usd ? Number(p.price_usd) : null,
            description: p.description,
            features: typeof p.features_json === 'string' ? JSON.parse(p.features_json) : (p.features_json || []),
            isPopular: p.plan_type === 'MATCHMAKING' || p.price_inr === 99 || p.price_inr === 300,
            deliveryTime: 'Instant Activation',
            planType: p.plan_type // Add custom field for filtering
          })).sort((a, b) => a.priceINR - b.priceINR);
          console.log("🔥 Loaded Plans from Database:", mapped);
          setActivePlans(mapped);
        }
      })
      .catch((err) => console.error('Failed to load subscription plans:', err));
  }, []);

  useEffect(() => {
    const tabFromUrl = resolveTabFromLocation();
    if (tabFromUrl && tabFromUrl !== 'daily') {
      setActiveTab(tabFromUrl);
      return;
    }
    if (authUser?.role === 'admin') {
      setActiveTab('admin_dashboard');
    } else {
      setActiveTab(tabFromUrl || 'daily');
    }
  }, [authUser]);
  // Scroll to top when navigating between pages/tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const [tradition, setTradition] =
    useState<HoroscopeTradition>('parashari');

  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('jyotish_profiles');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILES;
  });

  const [currentProfile, setCurrentProfile] = useState<UserProfile>(() => {
    return profiles[0] || DEFAULT_PROFILES[0];
  });

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isDisclaimerModalOpen, setIsDisclaimerModalOpen] = useState(false);

  // Language state synchronized with i18next and local storage
  const [language, setLanguage] = useState<string>(() => {
    const urlLang = getUrlLanguage();
    if (urlLang) return urlLang;
    const manual = getManualLanguage();
    if (manual) return manual;
    const auto = getAutoLanguage();
    if (auto) return auto;
    return (i18n.language || 'en').split('-')[0].toLowerCase();
  });

  const handleSetLanguage = (lang: string) => {
    const clean = ((lang || 'en').split('-')[0].toLowerCase()) as SupportedLanguage;
    setLanguage(clean);
    setManualLanguage(clean);
  };

  useEffect(() => {
    const onLangChanged = (lng: string) => {
      const clean = (lng || 'en').split('-')[0].toLowerCase();
      setLanguage(clean);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = clean;
      }
    };
    i18n.on('languageChanged', onLangChanged);
    return () => {
      i18n.off('languageChanged', onLangChanged);
    };
  }, []);

  // Theme Management (Dark / Light)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      if (typeof window !== 'undefined') {
        const urlTheme = new URLSearchParams(window.location.search).get('theme');
        if (urlTheme === 'dark' || urlTheme === 'light') return urlTheme;
      }
    } catch {
      // ignore
    }
    const savedTheme = localStorage.getItem('jyotish_theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('jyotish_theme', theme);

    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Chat messages
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // 10-Year Roadmap
  const [roadmap, setRoadmap] =
    useState<LifeMilestone[]>(DEFAULT_ROADMAP);

  // Admin K-Graph & Runbooks
  const [kGraphNodes, setKGraphNodes] =
    useState<KGraphNode[]>(INITIAL_KGRAPH_NODES);

  const [kGraphEdges, setKGraphEdges] =
    useState<KGraphEdge[]>(INITIAL_KGRAPH_EDGES);

  const [runbooks, setRunbooks] =
    useState<RunbookConfig[]>(INITIAL_RUNBOOKS);

  // Save profiles to localStorage
  useEffect(() => {
    localStorage.setItem(
      'jyotish_profiles',
      JSON.stringify(profiles)
    );
  }, [profiles]);



  // Derived Astrological & Numerological Data
  const [chartData, setChartData] = useState(() =>
    calculateVedicChart(currentProfile)
  );

  useEffect(() => {
    if (authUser?.role === 'admin' || activeTab === 'admin_dashboard' || !authUser) {
      return;
    }
    let active = true;

    const loadRealChart = async () => {
      try {
        const data = await api.post<any>(
          API_ENDPOINTS.BIRTH_CHART.GENERATE,
          currentProfile
        );

        if (data && data.houses && data.planets && active) {
          // Backend now returns a FULLY ASSEMBLED chart (planets, houses, dashas, etc.)
          // No frontend mapping needed — use it directly.
          setChartData(data);
        }
      } catch (err) {
        console.error(
          'Failed to load chart from backend, using frontend fallback',
          err
        );
        // Offline / server-down fallback only
        if (active) {
          setChartData(calculateVedicChart(currentProfile));
        }
      }
    };

    // Immediate local fallback while the API call is in-flight
    setChartData(calculateVedicChart(currentProfile));
    loadRealChart();

    return () => {
      active = false;
    };
  }, [currentProfile, authUser]);

  const [panchang, setPanchang] = useState<PanchangInfo>(() =>
    calculateDailyPanchang(
      currentProfile.latitude,
      currentProfile.longitude
    )
  );

  useEffect(() => {
    if (authUser?.role === 'admin' || activeTab === 'admin_dashboard' || !authUser) {
      return;
    }
    let active = true;

    const loadRealPanchang = async () => {
      try {
        const now = new Date();

        const dateStr =
          now.getFullYear() +
          '-' +
          String(now.getMonth() + 1).padStart(2, '0') +
          '-' +
          String(now.getDate()).padStart(2, '0');

        const timeStr =
          String(now.getHours()).padStart(2, '0') +
          ':' +
          String(now.getMinutes()).padStart(2, '0');

        const tzOffset =
          -now.getTimezoneOffset() / 60;

        const data = await api.post<any>(
          API_ENDPOINTS.INSIGHTS.PANCHANG,
          {
            date: dateStr,
            time: timeStr,
            timezone: tzOffset,
            lat: currentProfile.latitude,
            lon: currentProfile.longitude,
            mulank: calculateNumerology(currentProfile.fullName, currentProfile.birthDate).mulank,
          }
        );

        if (data && active) {
          const realPanchang = calculateDailyPanchang(
            currentProfile.latitude,
            currentProfile.longitude,
            data
          );
          setPanchang(realPanchang);
        }
      } catch (err) {
        console.error(
          'Failed to load real panchang data',
          err
        );

        if (active) {
          setPanchang(
            calculateDailyPanchang(
              currentProfile.latitude,
              currentProfile.longitude
            )
          );
        }
      }
    };

    setPanchang(
      calculateDailyPanchang(
        currentProfile.latitude,
        currentProfile.longitude
      )
    );

    loadRealPanchang();

    return () => {
      active = false;
    };
  }, [
    currentProfile.latitude,
    currentProfile.longitude,
    authUser,
  ]);

  const numerology = useMemo(() => {
    return calculateNumerology(
      currentProfile.fullName,
      currentProfile.birthDate
    );
  }, [
    currentProfile.fullName,
    currentProfile.birthDate,
  ]);

  const handleSaveProfile = (
    newProfile: UserProfile
  ) => {
    const existingIndex = profiles.findIndex(
      (p) => p.id === newProfile.id
    );

    const isExisting =
      existingIndex >= 0 &&
      !newProfile.id.startsWith('profile-draft-');

    // Optimistic local update so the UI feels instant.
    if (isExisting) {
      const updated = [...profiles];
      updated[existingIndex] = newProfile;

      setProfiles(updated);
      setCurrentProfile(newProfile);
    } else {
      setProfiles([newProfile, ...profiles]);
      setCurrentProfile(newProfile);
    }

    if (!authUser) return;

    const { id, createdAt, ...payload } = newProfile;

    const persist = isExisting
      ? profileApi.updateProfile(id, payload)
      : profileApi.createProfile(payload);

    persist
      .then((saved) => {
        setProfiles((prev) => {
          const idx = prev.findIndex(
            (p) =>
              p.id === newProfile.id ||
              p.id === saved.id
          );

          if (idx === -1) {
            return [saved, ...prev];
          }

          const next = [...prev];
          next[idx] = saved;

          return next;
        });

        setCurrentProfile((prev) =>
          prev.id === newProfile.id
            ? saved
            : prev
        );
      })
      .catch((err) => {
        console.error(
          'Could not save profile to server:',
          err
        );
      });
  };

  const isRtl = language === 'ur';

  // Public, crawlable SEO pages (tools, daily horoscope, panjika by date) render for everyone,
  // before the auth check, so they paint immediately and never sit behind the login gate.
  const publicSeoRoute = typeof window !== 'undefined' ? getPublicSeoRoute(window.location.pathname, { loggedIn: !!authUser }) : null;
  if (publicSeoRoute) {
    return <PublicSeoApp route={publicSeoRoute} theme={theme} toggleTheme={toggleTheme} loggedIn={!!authUser} />;
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0D0D0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C9A050] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleAuthenticated = async (user: AuthUser, isNewRegistration?: boolean | any) => {
    setShowAuthGate(false);
    try {
      const remoteProfiles = await profileApi.fetchProfiles();
      if (!isNewRegistration && remoteProfiles && remoteProfiles.length > 0) {
        setProfiles(remoteProfiles);
        setCurrentProfile(remoteProfiles[0]);
      } else {
        const cleanProfile: UserProfile = {
          id: `profile-${user.id || Date.now()}`,
          fullName: user.fullName || 'Seeker',
          gender: 'male',
          birthDate: '',
          birthTime: '',
          birthPlace: '',
          latitude: '' as any,
          longitude: '' as any,
          timezone: 5.5,
          focusAreas: [],
          notes: '',
          createdAt: new Date().toISOString(),
          isPremium: false,
          horoscopeSystem: 'vedic',
        };
        setProfiles([cleanProfile]);
        setCurrentProfile(cleanProfile);
        if (user.role !== 'admin') {
          setIsProfileModalOpen(true);
        }
      }
    } catch (err) {
      console.warn('Could not load profiles from server:', err);
      const cleanProfile: UserProfile = {
        id: `profile-${user.id || Date.now()}`,
        fullName: user.fullName || 'Seeker',
        gender: 'male',
        birthDate: '',
        birthTime: '',
        birthPlace: '',
        latitude: '' as any,
        longitude: '' as any,
        timezone: 5.5,
        focusAreas: [],
        notes: '',
        createdAt: new Date().toISOString(),
        isPremium: false,
        horoscopeSystem: 'vedic',
      };
      setProfiles([cleanProfile]);
      setCurrentProfile(cleanProfile);
      if (user.role !== 'admin') {
        setIsProfileModalOpen(true);
      }
    }

    if (user.role === 'admin') {
      setActiveTab('admin_dashboard');
    } else {
      const requestedTab = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null;
      setActiveTab(requestedTab === 'consultations' ? 'consultations' : 'daily');
    }
    if (window.location.pathname === '/admin') {
      window.history.replaceState({}, '', '/');
    }
    setAuthUser(user);
    if (isNewRegistration && user.role !== 'admin') {
      setIsProfileModalOpen(true);
    }
  };

  if (!authUser || activeTab === 'landing' || activeTab === 'home') {
    const landingSeo = dynamicSeoMap['landing'] || TAB_SEO_CONFIG['landing'] || DEFAULT_SEO;

    if (window.location.pathname === '/admin') {
      return (
        <>
          <SEO {...landingSeo} title="Admin Login • ASTROJUNCTION" noindex />
          <AdminLoginView onAuthenticated={handleAuthenticated} theme={theme} />
        </>
      );
    }

    return (
      <>
        <SEO {...landingSeo} useRegistry />
        <LandingPage
          key={landingResetKey}
          onLoginClick={() => { setAuthMode('login'); setShowAuthGate(true); }}
          onRegisterClick={() => { setAuthMode('register'); setShowAuthGate(true); }}
          onOpenDisclaimer={() => setIsDisclaimerModalOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
          authUser={authUser}
          onGoToDashboard={() => setActiveTab(authUser?.role === 'admin' ? 'admin_dashboard' : 'daily')}
        />
        <AuthGate
          isOpen={showAuthGate}
          onClose={() => setShowAuthGate(false)}
          onAuthenticated={handleAuthenticated}
          initialMode={authMode}
          theme={theme}
        />
      </>
    );
  }

  const activeSeo = dynamicSeoMap[activeTab] || TAB_SEO_CONFIG[activeTab] || DEFAULT_SEO;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col font-sans relative z-10 transition-colors duration-300 ${theme === 'dark'
        ? 'bg-transparent text-[#E5E1D8] selection:bg-[#C9A050] selection:text-[#0D0D0F]'
        : 'light bg-[#F0ECE1] text-[#0D0D0F] selection:bg-[#D4AF37] selection:text-[#FFFFFF]'
        }`}
    >
      <SEO {...activeSeo} useRegistry={window.location.pathname !== '/'} />
      {/* Animated Space Background - Only in Dark Mode */}
      {theme === 'dark' && <StarfieldBackground />}



      {/* Header & Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'consultations') {
            setSelectedConsultationTierId(null);
          }
          setActiveTab(tab);
        }}
        currentProfile={currentProfile}
        profiles={profiles}
        onSelectProfile={setCurrentProfile}
        onOpenNewProfile={() => {
          if (authUser?.role !== 'admin') {
            setIsProfileModalOpen(true);
          }
        }}
        onOpenDisclaimer={() =>
          setIsDisclaimerModalOpen(true)
        }
        tradition={tradition}
        setTradition={setTradition}
        theme={theme}
        toggleTheme={toggleTheme}
        language={language}
        setLanguage={handleSetLanguage}
        onLogout={handleLogout}
        isAdmin={authUser?.role === 'admin'}
        userEmail={authUser?.email}
        chartData={chartData}
        onResetLanding={handleResetLanding}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-6 sm:py-8 pb-32 sm:pb-36 md:pb-16 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -25,
            }}
            transition={{
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1], // Custom spring-like easing for a premium glide
            }}
            className="w-full"
          >
            <Suspense
              fallback={
                <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 rounded-full border-2 border-[#C9A050]/20 border-t-[#C9A050] animate-spin" />
                  <span className="text-xs font-serif text-[#C9A050] tracking-wider">Loading...</span>
                </div>
              }
            >
            {activeTab === 'daily' && (
              <DailyHoroscopeView
                profile={currentProfile}
                panchang={panchang}
                numerology={numerology}
                chartData={chartData}
                onNavigateToTab={(tab, tierId) => {
                  if (tierId) {
                    setSelectedConsultationTierId(tierId);
                  }
                  setActiveTab(tab);
                }}
                theme={theme}
              />
            )}

            {activeTab === 'panjika' && (
              <PanjikaCalendarView theme={theme} />
            )}

            {activeTab === 'admin_dashboard' && (
              <AdminDashboardView theme={theme} setActiveTab={setActiveTab} />
            )}

            {activeTab === 'admin_users' && (
              <AdminUsersView theme={theme} />
            )}

            {activeTab === 'admin_events' && (
              <AdminEventTrackingView theme={theme} />
            )}

            {activeTab === 'admin_logs' && (
              <AdminLogsView theme={theme} />
            )}

            {activeTab === 'admin_revenue' && (
              <AdminRevenueView theme={theme} />
            )}

            {activeTab === 'admin_llm' && (
              <AdminLLMConfigView theme={theme} />
            )}

            {activeTab === 'admin_seo' && (
              <AdminSEOView theme={theme} />
            )}

            {activeTab === 'admin_subscriptions' && (
              <AdminSubscriptionsView theme={theme} />
            )}

            {activeTab === 'horoscope' && (
              <HoroscopeTraditionsView
                profile={currentProfile}
                tradition={tradition}
                setTradition={setTradition}
                chartData={chartData}
                numerology={numerology}
                language={language}
                theme={theme}
                onNavigateToTab={(tab, tierId) => {
                  if (tierId) {
                    setSelectedConsultationTierId(tierId);
                  }
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'matchmaking' && (
              <MatchmakingView
                currentProfile={currentProfile}
                profiles={profiles}
                language={language}
                isAuthenticated={!!authUser}
                theme={theme}
                onNavigateToTab={(tab, tierId) => {
                  if (tierId) {
                    setSelectedConsultationTierId(tierId);
                  }
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'numerology' && (
              <NumerologyView
                profile={currentProfile}
                numerology={numerology}
                isAuthenticated={!!authUser}
                theme={theme}
              />
            )}

            {activeTab === 'counsellor' && (
              <AICounsellorChat
                profile={currentProfile}
                tradition={tradition}
                chartData={chartData}
                numerology={numerology}
                messages={messages}
                setMessages={setMessages}
                language={language}
                isAuthenticated={!!authUser}
                theme={theme}
              />
            )}

            {activeTab === 'roadmap' && (
              <LifeRoadmapView
                profile={currentProfile}
                tradition={tradition}
                chartData={chartData}
                numerology={numerology}
                roadmap={roadmap}
                setRoadmap={setRoadmap}
                onNavigateToConsultations={(tierId?: string) => {
                  if (tierId) {
                    setSelectedConsultationTierId(tierId);
                  }
                  setActiveTab('consultations');
                }}
                theme={theme}
                language={language}
              />
            )}

            {activeTab === 'consultations' && (
              <ConsultationsPaymentView
                profile={currentProfile}
                tiers={activePlans.length > 0 ? activePlans : DEFAULT_CONSULTATION_TIERS}
                initialSelectedTierId={selectedConsultationTierId}
                theme={theme}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onPaymentSuccess={(tier) => {
                  // Upgrade profile state immediately
                  const updatedProfile = {
                    ...currentProfile,
                    isPremium: true,
                    isMatchmakingPremium:
                      tier.id === 'matchmaking_regenerate_subscription' ||
                      (currentProfile as any)?.isMatchmakingPremium,
                    unlockedRoadmapTiers: Array.from(
                      new Set([
                        ...((currentProfile as any)?.unlockedRoadmapTiers || []),
                        tier.id,
                      ])
                    ),
                  };

                  handleSaveProfile(updatedProfile);

                  try {
                    localStorage.setItem('jyotish_user_premium', 'true');
                    localStorage.setItem(`jyotish_${tier.id}_active`, 'true');
                    if (tier.id === 'matchmaking_regenerate_subscription') {
                      localStorage.setItem('jyotish_matchmaking_subscribed', 'true');
                    }
                  } catch { }
                }}
              />
            )}

            {activeTab === 'blogs' && authUser?.role === 'admin' && (
              <AdminBlogsView theme={theme} />
            )}

            {activeTab === 'admin' && authUser?.role === 'admin' && (
              <AdminKGraphView
                theme={theme}
                nodes={kGraphNodes}
                setNodes={setKGraphNodes}
                edges={kGraphEdges}
                setEdges={setKGraphEdges}
                runbooks={runbooks}
                setRunbooks={setRunbooks}
                profiles={profiles}
              />
            )}
            {['about-us', 'faq', 'privacy-policy', 'cookie-policy', 'terms-and-conditions'].includes(activeTab) && (
              <LegalInfoPage
                view={activeTab as LegalPageView}
                onBack={() => {
                  setActiveTab(authUser?.role === 'admin' ? 'admin_dashboard' : 'daily');
                  if (window.location.pathname !== '/') {
                    window.history.pushState({}, '', '/');
                  }
                }}
                onNavigateView={(v) => {
                  setActiveTab(v);
                  if (window.location.pathname !== `/${v}`) {
                    window.history.pushState({}, '', `/${v}`);
                  }
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                theme={theme}
                language={language}
              />
            )}
            {activeTab === 'not_found' && (
              <NotFoundPage
                theme={theme}
                onGoHome={() => {
                  setActiveTab('landing');
                  handleResetLanding();
                }}
              />
            )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>


      {/* Profile Creation / Edit Modal (Only for regular users, hidden for Admin) */}
      {authUser?.role !== 'admin' && (
        <ProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          onSave={handleSaveProfile}
          initialProfile={currentProfile}
          theme={theme}
        />
      )}

      {/* Ethical & Astrological Disclaimer Modal */}
      <DisclaimerModal
        isOpen={isDisclaimerModalOpen}
        onClose={() =>
          setIsDisclaimerModalOpen(false)
        }
        theme={theme}
      />

      {/* Footer */}
      <Footer
        onOpenDisclaimer={() =>
          setIsDisclaimerModalOpen(true)
        }
        onNavigatePage={(page) => {
          setActiveTab(page);
          if (window.location.pathname !== `/${page}`) {
            window.history.pushState({}, '', `/${page}`);
          }
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        activePage={activeTab}
        setActiveTab={setActiveTab}
        setTradition={setTradition}
        theme={theme}
        language={language}
      />
    </div>
  );
}

export default App;