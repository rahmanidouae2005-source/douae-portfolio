import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Lang,
  PassportMilestoneId,
  SectionKey,
  Theme,
  ViewMode,
  VisitorProfileId,
} from './data/types';
import { PASSPORT_MILESTONES, VISITOR_PROFILES } from './data/v2Data';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { VisitorJourneyModal, VisitorProfileBanner } from './components/VisitorJourney';
import { IntelligenceDashboard } from './components/IntelligenceDashboard';
import { SkillsIntelligenceMap } from './components/SkillsIntelligenceMap';
import { ProjectIntelligenceCenter } from './components/ProjectIntelligenceCenter';
import { AcademicTimeline } from './components/AcademicTimeline';
import { FeedbackPanel } from './components/FeedbackPanel';
import { FooterContact } from './components/FooterContact';
import { RecruiterMode } from './components/RecruiterMode';
import { CommandPalette } from './components/CommandPalette';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioPassport } from './components/PortfolioPassport';
import { XpHud } from './components/XpHud';
import { DigitalTwinSection } from './components/DigitalTwinSection';
import { DouaeQuestSection } from './components/DouaeQuestSection';
import { usePortfolioStore } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';
import { QuestSaveData, loadQuestSave, saveQuestSave } from './game/types';
import {
  ArcadeSettings,
  BadgeId,
  GameId,
  GamificationState,
  VAULT_FRAGMENTS,
  VaultFragmentId,
  getLevelInfo,
  loadGamificationState,
  resetGamificationState,
  saveGamificationState,
} from './utils/gamification';
import { playSuccess, playVaultUnlock, triggerHaptic } from './utils/soundFx';

const DigitalTwinOffice = lazy(() => import('./components/DigitalTwinOffice'));
const ADayWithDouae = lazy(() => import('./components/ADayWithDouae'));
const AdminStudio = lazy(() => import('./components/AdminStudio'));
const DynamicCvModal = lazy(() => import('./components/DynamicCvModal'));
const DouaeQuestModal = lazy(() => import('./components/DouaeQuestModal'));
const FinancialArcade = lazy(() => import('./components/FinancialArcade'));
const SecretVault = lazy(() => import('./components/SecretVault'));
const FinancialChallenge = lazy(() => import('./components/FinancialChallenge'));
const FinancialLab = lazy(() =>
  import('./components/FinancialLab').then((m) => ({ default: m.FinancialLab }))
);
const LivePresentationMode = lazy(() => import('./components/LivePresentationMode'));
const AnalystTerminal = lazy(() => import('./components/AnalystTerminal'));

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_ORDER: SectionKey[] = [
  'dashboard',
  'arcade',
  'challenge',
  'projects',
  'skills',
  'lab',
  'timeline',
  'feedback',
  'contact',
];

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('dr-lang');
    return saved === 'en' ? 'en' : 'fr';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dr-theme');
    if (saved === 'ballet' || saved === 'burgundy' || saved === 'midnight') return saved;
    if (saved === 'dark') return 'midnight';
    return 'ballet';
  });

  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [xpHudOpen, setXpHudOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const { data: portfolioData, lastSyncNotice } = usePortfolioStore();
  const [officeOpen, setOfficeOpen] = useState(false);
  const [dayGameOpen, setDayGameOpen] = useState(false);
  const [dayGameMission, setDayGameMission] = useState<number | undefined>(undefined);
  const [adminOpen, setAdminOpen] = useState(false);
  const [dynamicCvOpen, setDynamicCvOpen] = useState(false);
  const [questOpen, setQuestOpen] = useState(false);

  useEffect(() => {
    trackEvent('visit', window.location.hash || 'home');
    const syncHash = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
      if (window.location.hash === '#office') setOfficeOpen(true);
      if (window.location.hash === '#cv') setDynamicCvOpen(true);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);
  const [questScreen, setQuestScreen] = useState<'title' | 'map'>('title');
  const [questSave, setQuestSave] = useState<QuestSaveData>(() => loadQuestSave());

  const updateQuestSave = useCallback((updater: (prev: QuestSaveData) => QuestSaveData) => {
    setQuestSave((prev) => {
      const next = updater(prev);
      saveQuestSave(next);
      return next;
    });
  }, []);

  const openQuest = useCallback((screen: 'title' | 'map' = 'title') => {
    setQuestScreen(screen);
    setQuestOpen(true);
  }, []);
  const [gamification, setGamification] = useState<GamificationState>(() => loadGamificationState());
  const [xpToast, setXpToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setXpToast(msg);
    window.setTimeout(() => setXpToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const updateGamification = useCallback((updater: (prev: GamificationState) => GamificationState) => {
    setGamification((prev) => {
      const next = updater(prev);
      saveGamificationState(next);
      return next;
    });
  }, []);

  const awardOnce = useCallback(
    (key: string, amount: number, label: string, badge?: BadgeId) => {
      updateGamification((prev) => {
        if (prev.awardedKeys.includes(key)) return prev;
        const badges = badge && !prev.badges.includes(badge) ? [...prev.badges, badge] : prev.badges;
        showToast(`+${amount} XP · ${label}`);
        return {
          ...prev,
          xp: prev.xp + amount,
          awardedKeys: [...prev.awardedKeys, key],
          badges,
        };
      });
    },
    [updateGamification, showToast]
  );

  const handleUpdateArcadeSettings = useCallback(
    (patch: Partial<ArcadeSettings>) => {
      updateGamification((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [updateGamification]
  );

  const handleCollectFragment = useCallback(
    (id: VaultFragmentId) => {
      updateGamification((prev) => {
        if (prev.vaultFragments.includes(id)) {
          setVaultOpen(true);
          return prev;
        }
        const nextFrags = [...prev.vaultFragments, id];
        const allDone = nextFrags.length >= VAULT_FRAGMENTS.length;
        const bonus = allDone ? 125 : 25;
        const badges = allDone && !prev.badges.includes('vault-breaker') ? [...prev.badges, 'vault-breaker' as BadgeId] : prev.badges;
        if (allDone) {
          playVaultUnlock(prev.settings.soundEnabled);
          triggerHaptic(prev.settings.hapticEnabled, [30, 40, 60]);
          showToast(lang === 'fr' ? '+125 XP · Coffre Numérique 3D déverrouillé !' : '+125 XP · 3D Secret Vault Unlocked!');
          setTimeout(() => setVaultOpen(true), 250);
        } else {
          playSuccess(prev.settings.soundEnabled);
          triggerHaptic(prev.settings.hapticEnabled, 18);
          showToast(`+25 XP · Fragment ${id} (${nextFrags.length}/${VAULT_FRAGMENTS.length})`);
        }
        return {
          ...prev,
          xp: prev.xp + bonus,
          vaultFragments: nextFrags,
          badges,
        };
      });
    },
    [updateGamification, showToast, lang]
  );

  const handleGameComplete = useCallback(
    (gameId: GameId, result: { score: number; xp: number; won: boolean }) => {
      const badgeMap: Record<GameId, BadgeId> = {
        'escape-room': 'escape-survivor',
        'fraud-detective': 'fraud-hunter',
        'trading-battle': 'risk-trader',
        'financial-genius': 'financial-genius',
      };
      updateGamification((prev) => {
        const prevBest = prev.bestScores[gameId] || 0;
        const completedGames = prev.completedGames.includes(gameId)
          ? prev.completedGames
          : [...prev.completedGames, gameId];
        const b = badgeMap[gameId];
        const badges = result.won && !prev.badges.includes(b) ? [...prev.badges, b] : prev.badges;
        showToast(`+${result.xp} XP · ${gameId} (${result.score}/100)`);
        return {
          ...prev,
          xp: prev.xp + result.xp,
          completedGames,
          bestScores: { ...prev.bestScores, [gameId]: Math.max(prevBest, result.score) },
          badges,
        };
      });
    },
    [updateGamification, showToast]
  );

  const handleResetGamification = useCallback(() => {
    const fresh = resetGamificationState();
    setGamification(fresh);
    showToast(lang === 'fr' ? 'Progression XP réinitialisée' : 'XP progress reset');
  }, [showToast, lang]);

  const levelInfo = useMemo(() => getLevelInfo(gamification.xp), [gamification.xp]);
  const [progress, setProgress] = useState(0);

  // Detect ?session=XXXX#live on load
  const [initialLiveCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('session');
  });
  const [liveOpen, setLiveOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('session')) || window.location.hash === '#live';
  });

  // Visitor Journey Profile (persisted locally)
  const [visitorProfile, setVisitorProfile] = useState<VisitorProfileId | null>(() => {
    const saved = localStorage.getItem('dr-visitor-profile');
    if (saved === 'recruiter' || saved === 'finance-pro' || saved === 'student' || saved === 'explorer') {
      return saved;
    }
    return null;
  });

  const [journeyOpen, setJourneyOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const hasSession = Boolean(new URLSearchParams(window.location.search).get('session'));
    if (hasSession) return false;
    const saved = localStorage.getItem('dr-visitor-profile');
    const dismissed = localStorage.getItem('dr-visitor-dismissed');
    return !saved && !dismissed;
  });

  // Favorites (persisted locally)
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('dr-favorites');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Portfolio Passport milestones (persisted locally)
  const [unlockedPassport, setUnlockedPassport] = useState<PassportMilestoneId[]>(() => {
    try {
      const raw = localStorage.getItem('dr-passport');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const unlockMilestone = useCallback((id: PassportMilestoneId) => {
    setUnlockedPassport((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('dr-passport', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('dr-favorites', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleSelectProfile = useCallback(
    (profile: VisitorProfileId) => {
      setVisitorProfile(profile);
      localStorage.setItem('dr-visitor-profile', profile);
      localStorage.setItem('dr-visitor-dismissed', '1');
      setJourneyOpen(false);
      unlockMilestone('profile');
    },
    [unlockMilestone]
  );

  const handleSkipJourney = useCallback(() => {
    localStorage.setItem('dr-visitor-dismissed', '1');
    setJourneyOpen(false);
  }, []);

  // Sync 3-theme luxury system, custom accent override & animation toggle
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('dr-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'midnight' ? '#180D17' : theme === 'burgundy' ? '#FFFAF7' : '#FFF0F5'
      );
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    const accent = portfolioData.siteSettings.customAccentHex?.trim();
    if (accent && /^#[0-9a-fA-F]{6}$/.test(accent)) {
      root.style.setProperty('--lux-accent-override', accent);
    } else {
      root.style.removeProperty('--lux-accent-override');
    }
    root.dataset.animations = portfolioData.siteSettings.enableAnimations === false ? 'off' : 'on';
  }, [portfolioData.siteSettings.customAccentHex, portfolioData.siteSettings.enableAnimations]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('dr-lang', lang);
  }, [lang]);

  // Lenis smooth scroll
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Scroll progress
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keyboard shortcuts: Ctrl+K (Command Palette), Ctrl+Shift+T (Analyst Terminal) & Ctrl/Cmd+Shift+A (private Admin Studio)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
        unlockMilestone('assistant');
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey && (e.code === 'KeyA' || e.key.toLowerCase() === 'a')) {
        // Private owner access to DR Admin Studio (never exposed in the public UI)
        e.preventDefault();
        setAdminOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unlockMilestone]);

  const navigateTo = useCallback((sectionId: string) => {
    setViewMode('immersive');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const openProject = useCallback(
    (projectId: string | null) => {
      setSelectedProjectId(projectId);
      if (projectId) {
        unlockMilestone('project');
        awardOnce(`proj-${projectId}`, 15, lang === 'fr' ? 'Étude de cas explorée' : 'Case study explored', 'portfolio-scout');
        if (viewMode === 'recruiter') setViewMode('immersive');
      }
    },
    [unlockMilestone, viewMode]
  );

  const activeProfileConfig = useMemo(
    () => VISITOR_PROFILES.find((p) => p.id === visitorProfile) || null,
    [visitorProfile]
  );

  const sectionOrder = activeProfileConfig?.sectionOrder || DEFAULT_ORDER;

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case 'dashboard':
        return (
          <IntelligenceDashboard
            key="dashboard"
            lang={lang}
            onSelectProject={(id) => openProject(id)}
            collectedFragments={gamification.vaultFragments}
            onCollectFragment={handleCollectFragment}
          />
        );
      case 'arcade':
        return (
          <Suspense
            key="arcade"
            fallback={<div className="py-20 text-center text-xs text-slate-500">Loading DR — Financial Arcade...</div>}
          >
            <FinancialArcade
              lang={lang}
              gamification={gamification}
              onUpdateSettings={handleUpdateArcadeSettings}
              onGameComplete={handleGameComplete}
              onCollectFragment={handleCollectFragment}
              onOpenVault={() => setVaultOpen(true)}
              onSelectProject={(id) => openProject(id)}
            />
          </Suspense>
        );
      case 'challenge':
        return (
          <Suspense
            key="challenge"
            fallback={<div className="py-20 text-center text-xs text-slate-500">Loading Challenge...</div>}
          >
            <FinancialChallenge
              lang={lang}
              initialTab={activeProfileConfig?.recommendedChallenge || 'portfolio'}
              onSelectProject={(id) => openProject(id)}
              onCompleteChallenge={() => unlockMilestone('challenge')}
              onCompleteQuiz={() => unlockMilestone('quiz')}
            />
          </Suspense>
        );
      case 'projects':
        return (
          <ProjectIntelligenceCenter
            key="projects"
            lang={lang}
            selectedProjectId={selectedProjectId}
            onSelectProject={openProject}
            recommendedProjectIds={activeProfileConfig?.recommendedProjects || []}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSandboxInteract={() => {
              unlockMilestone('sandbox');
              awardOnce('sandbox-any', 20, lang === 'fr' ? 'Sandbox projet testé' : 'Project sandbox tested');
            }}
            collectedFragments={gamification.vaultFragments}
            onCollectFragment={handleCollectFragment}
          />
        );
      case 'skills':
        return (
          <SkillsIntelligenceMap
            key="skills"
            lang={lang}
            onSelectProject={(id) => openProject(id)}
            onExploreSkill={() => {
              unlockMilestone('skill');
              awardOnce('skill-any', 15, lang === 'fr' ? 'Compétence explorée' : 'Skill explored');
            }}
            collectedFragments={gamification.vaultFragments}
            onCollectFragment={handleCollectFragment}
          />
        );
      case 'lab':
        return (
          <div
            key="lab"
            onClick={() => unlockMilestone('lab')}
            onInput={() => unlockMilestone('lab')}
          >
            <Suspense
              fallback={<div className="py-20 text-center text-xs text-slate-500">Loading Financial Lab...</div>}
            >
              <FinancialLab lang={lang} />
            </Suspense>
          </div>
        );
      case 'timeline':
        return (
          <AcademicTimeline
            key="timeline"
            lang={lang}
            onSelectProject={(id) => openProject(id)}
            collectedFragments={gamification.vaultFragments}
            onCollectFragment={handleCollectFragment}
          />
        );
      case 'feedback':
        return (
          <FeedbackPanel
            key="feedback"
            lang={lang}
            favoriteIds={favoriteIds}
            onSelectProject={(id) => openProject(id)}
          />
        );
      case 'contact':
        return <FooterContact key="contact" lang={lang} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen luxury-shell selection:bg-rosegold/25">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-burgundy focus:text-ivory focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        {lang === 'fr' ? 'Aller au contenu principal' : 'Skip to main content'}
      </a>
      <Navbar
        lang={lang}
        theme={theme}
        viewMode={viewMode}
        progress={progress}
        visitorProfile={visitorProfile}
        passportCount={unlockedPassport.length}
        passportTotal={PASSPORT_MILESTONES.length}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onSelectTheme={(t) => setTheme(t)}
        onToggleViewMode={() =>
          setViewMode((m) => (m === 'immersive' ? 'recruiter' : 'immersive'))
        }
        onOpenCommand={() => setCommandOpen(true)}
        onOpenJourney={() => setJourneyOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenLive={() => setLiveOpen(true)}
        xp={gamification.xp}
        levelRank={levelInfo.current.rank}
        vaultCount={gamification.vaultFragments.length}
        vaultTotal={VAULT_FRAGMENTS.length}
        onOpenXp={() => setXpHudOpen(true)}
        onOpenVault={() => setVaultOpen(true)}
      />

      {viewMode === 'recruiter' ? (
        <RecruiterMode
          lang={lang}
          onExitRecruiter={() => setViewMode('immersive')}
          onSelectProject={(id) => {
            setViewMode('immersive');
            openProject(id);
          }}
        />
      ) : (
        <main id="main-content">
          <Hero
            lang={lang}
            theme={theme}
            onOpenRecruiter={() => setViewMode('recruiter')}
            onOpenJourney={() => setJourneyOpen(true)}
            onOpenLive={() => setLiveOpen(true)}
            onOpenTerminal={() => {
              setTerminalOpen(true);
              unlockMilestone('assistant');
            }}
            onOpenOffice={() => setOfficeOpen(true)}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
          />
          <VisitorProfileBanner
            lang={lang}
            profileId={visitorProfile}
            onChangeProfile={() => setJourneyOpen(true)}
            onNavigate={navigateTo}
          />
          <DigitalTwinSection
            lang={lang}
            onOpenOffice={() => setOfficeOpen(true)}
            onOpenGame={() => {
              setDayGameMission(undefined);
              setDayGameOpen(true);
            }}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
          />
          <DouaeQuestSection
            lang={lang}
            save={questSave}
            onEnterWorld={(screen) => openQuest(screen || 'title')}
          />
          {sectionOrder.map(renderSection)}
        </main>
      )}

      {/* Overlays & Assistants */}
      <VisitorJourneyModal
        open={journeyOpen}
        lang={lang}
        currentProfile={visitorProfile}
        onSelect={handleSelectProfile}
        onSkip={handleSkipJourney}
      />

      <PortfolioPassport
        open={passportOpen}
        lang={lang}
        unlocked={unlockedPassport}
        onClose={() => setPassportOpen(false)}
        onNavigate={navigateTo}
      />

      <CommandPalette
        open={commandOpen}
        lang={lang}
        theme={theme}
        viewMode={viewMode}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigateTo}
        onSelectProject={(id) => openProject(id)}
        onSelectTheme={(t) => setTheme(t)}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onToggleViewMode={() =>
          setViewMode((m) => (m === 'immersive' ? 'recruiter' : 'immersive'))
        }
        onOpenJourney={() => setJourneyOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenLive={() => setLiveOpen(true)}
        onOpenTerminal={() => {
          setTerminalOpen(true);
          unlockMilestone('assistant');
        }}
        onOpenVault={() => setVaultOpen(true)}
        onOpenXp={() => setXpHudOpen(true)}
        onOpenQuest={() => openQuest('title')}
      />

      <XpHud
        open={xpHudOpen}
        onClose={() => setXpHudOpen(false)}
        lang={lang}
        state={gamification}
        onUpdateSettings={handleUpdateArcadeSettings}
        onReset={handleResetGamification}
        onOpenVault={() => setVaultOpen(true)}
        onNavigate={navigateTo}
      />

      {vaultOpen && (
        <Suspense fallback={null}>
          <SecretVault
            open={vaultOpen}
            onClose={() => setVaultOpen(false)}
            lang={lang}
            collectedFragments={gamification.vaultFragments}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}

      {xpToast && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-[85] px-4 py-2.5 rounded-xl border border-cyan-500/40 bg-slate-950/95 text-cyan-300 text-xs font-mono shadow-xl backdrop-blur-md"
        >
          {xpToast}
        </div>
      )}

      <LocalAssistant
        lang={lang}
        onNavigate={navigateTo}
        onSelectProject={(id) => {
          trackEvent('project_view', id);
          openProject(id);
        }}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenOffice={() => setOfficeOpen(true)}
        onInteract={() => unlockMilestone('assistant')}
      />

      {lastSyncNotice && (
        <div
          role="status"
          data-testid="realtime-sync-toast"
          className="fixed top-20 right-4 z-[88] px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-slate-950/95 text-emerald-300 text-xs font-mono shadow-xl backdrop-blur-md print:hidden"
        >
          ● {lastSyncNotice}
        </div>
      )}

      {officeOpen && (
        <Suspense fallback={null}>
          <DigitalTwinOffice
            open={officeOpen}
            lang={lang}
            onClose={() => setOfficeOpen(false)}
            onNavigate={navigateTo}
            onSelectProject={(id) => {
              trackEvent('project_view', id);
              openProject(id);
            }}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onOpenLive={() => setLiveOpen(true)}
            onOpenGame={(missionIdx) => {
              setDayGameMission(missionIdx);
              setDayGameOpen(true);
            }}
          />
        </Suspense>
      )}

      {dayGameOpen && (
        <Suspense fallback={null}>
          <ADayWithDouae
            open={dayGameOpen}
            initialMission={dayGameMission}
            lang={lang}
            onClose={() => setDayGameOpen(false)}
            onSelectProject={(id) => {
              trackEvent('project_view', id);
              openProject(id);
            }}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminStudio
            open={adminOpen}
            lang={lang}
            onClose={() => setAdminOpen(false)}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onPreviewTheme={(t) => setTheme(t)}
          />
        </Suspense>
      )}

      {dynamicCvOpen && (
        <Suspense fallback={null}>
          <DynamicCvModal
            open={dynamicCvOpen}
            initialLang={lang}
            onClose={() => setDynamicCvOpen(false)}
          />
        </Suspense>
      )}

      {liveOpen && (
        <Suspense fallback={null}>
          <LivePresentationMode
            open={liveOpen}
            lang={lang}
            initialSessionCode={initialLiveCode}
            onClose={() => setLiveOpen(false)}
          />
        </Suspense>
      )}

      {questOpen && (
        <Suspense fallback={null}>
          <DouaeQuestModal
            open={questOpen}
            initialScreen={questScreen}
            lang={lang}
            save={questSave}
            onUpdateSave={updateQuestSave}
            onClose={() => setQuestOpen(false)}
            onSelectProject={(id) => openProject(id)}
            onNavigate={navigateTo}
          />
        </Suspense>
      )}

      {terminalOpen && (
        <Suspense fallback={null}>
          <AnalystTerminal
            open={terminalOpen}
            lang={lang}
            unlockedPassport={unlockedPassport}
            onClose={() => setTerminalOpen(false)}
            onNavigate={navigateTo}
            onOpenLive={() => setLiveOpen(true)}
            onSelectProject={(id) => openProject(id)}
          />
        </Suspense>
      )}
    </div>
  );
}
