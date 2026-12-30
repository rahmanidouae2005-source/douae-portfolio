import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import Lenis from 'lenis';
import { Lang, Theme, ViewMode } from './data/types';
import { runThemeTransition, useEditorialTransitions } from './motion/transitions';
import { DouaeTicker } from './components/DouaeTicker';
import { useClosingCounters } from './hooks/useClosingCounters';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectIntelligenceCenter } from './components/ProjectIntelligenceCenter';
import { AcademicTimeline } from './components/AcademicTimeline';
import { SkillsIntelligenceMap } from './components/SkillsIntelligenceMap';
import { IntelligenceDashboard } from './components/IntelligenceDashboard';
import { FooterContact } from './components/FooterContact';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { CommandPalette } from './components/CommandPalette';
import { DynamicCvModal } from './components/DynamicCvModal';
import { DigitalTwinSection } from './components/DigitalTwinSection';
import { DouaeQuestSection } from './components/DouaeQuestSection';
import { PortfolioStoreProvider, isAdminFeatureEnabled, usePortfolioStore } from './store/PortfolioStore';
import {
  BadgeId,
  GamificationState,
  VaultFragmentId,
  loadGamificationState,
  saveGamificationState,
  GameId,
} from './utils/gamification';
import { loadQuestSave, QuestSaveData } from './game/types';
import { trackEvent } from './services/analytics';

const CommandTerminal = lazy(() =>
  import('./components/CommandTerminal').then((m) => ({ default: m.CommandTerminal }))
);
const ProfileBalanceSheet = lazy(() =>
  import('./components/ProfileBalanceSheet').then((m) => ({ default: m.ProfileBalanceSheet }))
);
const IpoScrollStory = lazy(() =>
  import('./components/IpoScrollStory').then((m) => ({ default: m.IpoScrollStory }))
);
const RecruiterDueDiligence = lazy(() =>
  import('./components/RecruiterDueDiligence').then((m) => ({ default: m.RecruiterDueDiligence }))
);

const FinancialLab = lazy(() =>
  import('./components/FinancialLab').then((m) => ({ default: m.FinancialLab }))
);
const FinancialArcade = lazy(() =>
  import('./components/FinancialArcade').then((m) => ({ default: m.FinancialArcade }))
);
const FinancialChallenge = lazy(() =>
  import('./components/FinancialChallenge').then((m) => ({ default: m.FinancialChallenge }))
);
const DouaeQuestModal = lazy(() => import('./components/DouaeQuestModal'));
const DigitalTwinOffice = lazy(() =>
  import('./components/DigitalTwinOffice').then((m) => ({ default: m.DigitalTwinOffice }))
);
const ADayWithDouae = lazy(() =>
  import('./components/ADayWithDouae').then((m) => ({ default: m.ADayWithDouae }))
);
const AdminStudio = lazy(() =>
  import('./components/AdminStudio').then((m) => ({ default: m.AdminStudio }))
);

const SectionFallback: React.FC<{ label?: string }> = ({ label }) => (
  <div className="py-12 text-center text-xs font-mono opacity-60">
    {label || 'Chargement...'}
  </div>
);

function AppInner() {
  const { lastSyncNotice } = usePortfolioStore();

  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('dr-lang');
    return saved === 'en' ? 'en' : 'fr';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dr-theme');
    return saved === 'midnight' || saved === 'closing' ? saved : 'ballet';
  });

  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const lenisRef = useRef<Lenis | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [dynamicCvOpen, setDynamicCvOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [officeOpen, setOfficeOpen] = useState(false);
  const [dayGameOpen, setDayGameOpen] = useState(false);
  const [dayGameMission, setDayGameMission] = useState<number | undefined>(undefined);
  const [questOpen, setQuestOpen] = useState(false);
  const [questStartView, setQuestStartView] = useState<'title' | 'map'>('title');
  const [questSave, setQuestSave] = useState<QuestSaveData>(() => loadQuestSave());

  // Security containment (Audit S6): Admin Studio is ONLY enabled in local DEV or when real Supabase auth is configured.
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (!isAdminFeatureEnabled || typeof window === 'undefined') return false;
    return window.location.hash === '#admin';
  });

  const [gamification, setGamification] = useState<GamificationState>(() => loadGamificationState());

  const updateGamification = useCallback(
    (updater: (prev: GamificationState) => GamificationState) => {
      setGamification((prev) => {
        const next = updater(prev);
        saveGamificationState(next);
        return next;
      });
    },
    []
  );

  const handleCollectFragment = useCallback(
    (fragmentId: VaultFragmentId) => {
      updateGamification((prev) => {
        if (prev.vaultFragments.includes(fragmentId)) return prev;
        return { ...prev, vaultFragments: [...prev.vaultFragments, fragmentId] };
      });
    },
    [updateGamification]
  );

  const handleCompleteArcadeGame = useCallback(
    (gameId: GameId, result: { score: number; xp: number; badge?: BadgeId }) => {
      updateGamification((prev) => {
        const completedGames = prev.completedGames.includes(gameId)
          ? prev.completedGames
          : [...prev.completedGames, gameId];
        const prevBest = prev.bestScores[gameId] ?? 0;
        const badges =
          result.badge && !prev.badges.includes(result.badge)
            ? [...prev.badges, result.badge]
            : prev.badges;
        return {
          ...prev,
          xp: prev.xp + result.xp,
          completedGames,
          bestScores: { ...prev.bestScores, [gameId]: Math.max(prevBest, result.score) },
          badges,
        };
      });
    },
    [updateGamification]
  );

  // Instant theme DOM sync
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight' || theme === 'closing') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('dr-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'midnight' ? '#180D17' : theme === 'closing' ? '#140A13' : '#FFF0F5');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('dr-lang', lang);
  }, [lang]);

  // Redirect #admin safely on public production builds where Admin Studio is disabled
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        if (isAdminFeatureEnabled) {
          setAdminOpen(true);
        } else {
          window.history.replaceState(null, '', '#top');
        }
      } else if (window.location.hash === '#digital-twin-3d') {
        setOfficeOpen(true);
      } else if (window.location.hash === '#cv') {
        setDynamicCvOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Subtle Lenis smooth scroll (disabled under prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const lenis = new Lenis({ duration: 0.9, smoothWheel: true });
    lenisRef.current = lenis;
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.code === 'KeyT' || e.key.toLowerCase() === 't')) {
        e.preventDefault();
        setTerminalOpen((o) => !o);
      } else if (
        isAdminFeatureEnabled &&
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        !e.altKey &&
        (e.code === 'KeyA' || e.key.toLowerCase() === 'a')
      ) {
        e.preventDefault();
        setAdminOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openProject = useCallback((id: string | null) => {
    setSelectedProjectId(id);
    if (id) trackEvent('project_view', id);
  }, []);

  useEditorialTransitions(lenisRef, viewMode);
  useClosingCounters(theme === 'closing', viewMode);

  const handleSelectTheme = useCallback((t: Theme, origin?: { x: number; y: number }) => {
    runThemeTransition(() => setTheme(t), origin);
  }, []);

  const navigateTo = useCallback((href: string) => {
    setViewMode('immersive');
    window.setTimeout(() => {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [viewMode]);

  const handleToggleRecruiter = useCallback(() => {
    setViewMode((prev) => {
      const next = prev === 'recruiter' ? 'immersive' : 'recruiter';
      lenisRef.current?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      if (next !== 'recruiter') {
        window.history.replaceState(null, '', '#top');
      }
      return next;
    });
  }, []);

  const openQuest = useCallback((start: 'title' | 'map' = 'title') => {
    setQuestStartView(start);
    setQuestOpen(true);
  }, []);

  const anyModalOpen = Boolean(
    terminalOpen ||
    selectedProjectId || commandOpen || dynamicCvOpen || officeOpen || dayGameOpen || questOpen || adminOpen
  );

  return (
    <div className="luxury-shell min-h-screen relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-full focus:bg-burgundy focus:text-ivory focus:text-xs focus:font-semibold"
      >
        {lang === 'fr' ? 'Aller au contenu principal' : 'Skip to main content'}
      </a>

      <Navbar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        theme={theme}
        onSelectTheme={handleSelectTheme}
        viewMode={viewMode}
        onToggleViewMode={handleToggleRecruiter}
        onOpenTerminal={() => setTerminalOpen(true)}
      />

      {viewMode === 'recruiter' ? (
        <RecruiterMode
          lang={lang}
          onExitRecruiter={() => {
            setViewMode('immersive');
            window.history.replaceState(null, '', '#top');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onSelectProject={(id) => openProject(id)}
        >
          <Suspense fallback={null}>
            <RecruiterDueDiligence lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>
        </RecruiterMode>
      ) : (
        <main id="main-content">
          {/* 1. Hero — Concrete Evidence, CV & Projects First */}
          <Hero
            lang={lang}
            theme={theme}
            onOpenRecruiter={() => setViewMode('recruiter')}
            onOpenOffice={() => setOfficeOpen(true)}
          />

          {/* v14 — Douae ticker (validated CV markers) */}
          <DouaeTicker lang={lang} />

          {/* 2. Flagship Case Studies & Verified Financial Sandboxes */}
          <ProjectIntelligenceCenter
            lang={lang}
            selectedProjectId={selectedProjectId}
            onSelectProject={openProject}
            favoriteIds={[]}
            onToggleFavorite={() => {}}
          />

          {/* v14 — IPO Cash Plus scroll story */}
          <Suspense fallback={null}>
            <IpoScrollStory lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>

          {/* 3. Professional Experience, Education & Distinctions */}
          <AcademicTimeline
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />

          {/* 4. Skills Linked to Deliverables */}
          <SkillsIntelligenceMap
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />

          {/* v14 — Profile as a balance sheet */}
          <Suspense fallback={null}>
            <ProfileBalanceSheet lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>

          {/* 5. Interactive Quantitative Financial Laboratory */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Chargement du laboratoire financier...' : 'Loading Financial Lab...'} />}>
            <FinancialLab lang={lang} />
          </Suspense>

          {/* 6. Key Verified Indicators & Selected Tools */}
          <IntelligenceDashboard
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />

          {/* 7. Optional Creative & Interactive Area (3D Digital Twin & Financial Games) */}
          <section
            id="creative-space"
            aria-labelledby="creative-space-heading"
            className="border-t pt-16"
            style={{ borderColor: 'var(--lux-border)' }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
              <p className="text-xs font-mono " style={{ color: 'var(--lux-primary)' }}>
                {lang === 'fr' ? 'EXPÉRIENCES OPTIONNELLES' : 'OPTIONAL EXPERIENCES'}
              </p>
              <h2
                id="creative-space-heading"
                className="font-display text-3xl sm:text-4xl font-medium mt-1"
                style={{ color: 'var(--lux-ink)' }}
              >
                {lang === 'fr'
                  ? 'Espace créatif : Univers 3D & Jeux financiers'
                  : 'Creative Space: 3D Digital Twin & Financial Games'}
              </h2>
              <p className="text-sm sm:text-base mt-2 max-w-2xl" style={{ color: 'var(--lux-ink-muted)' }}>
                {lang === 'fr'
                  ? 'Une exploration ludique complémentaire (visite 3D interactive et défis financiers) — entièrement optionnelle après les réalisations professionnelles ci-dessus.'
                  : 'An optional interactive complement (3D virtual tour and financial challenges) placed after the core professional evidence above.'}
              </p>
            </div>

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

            <Suspense fallback={<SectionFallback />}>
              <FinancialArcade
                lang={lang}
                gamification={gamification}
                onUpdateSettings={(patch) => updateGamification((p) => ({ ...p, settings: { ...p.settings, ...patch } }))}
                onGameComplete={handleCompleteArcadeGame}
                onCollectFragment={handleCollectFragment}
                onOpenVault={() => {}}
                onSelectProject={(id) => openProject(id)}
              />
            </Suspense>

            <Suspense fallback={<SectionFallback />}>
              <FinancialChallenge
                lang={lang}
                onSelectProject={(id) => openProject(id)}
                onCompleteChallenge={() => {}}
                onCompleteQuiz={() => {}}
              />
            </Suspense>
          </section>

          {/* 8. Direct Availability & Contact */}
          <FooterContact
            lang={lang}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        </main>
      )}

      {/* v14 — Command terminal (lazy) */}
      {terminalOpen && (
        <Suspense fallback={null}>
          <CommandTerminal
            open={terminalOpen}
            lang={lang}
            theme={theme}
            onClose={() => setTerminalOpen(false)}
            onNavigate={navigateTo}
            onSelectProject={(id) => openProject(id)}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onRecruiter={() => setViewMode('recruiter')}
            onSelectTheme={(t) => handleSelectTheme(t)}
          />
        </Suspense>
      )}

      {/* Command Palette */}
      <CommandPalette
        open={commandOpen}
        lang={lang}
        theme={theme}
        viewMode={viewMode}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigateTo}
        onSelectProject={(id) => openProject(id)}
        onSelectTheme={(t) => handleSelectTheme(t)}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onToggleViewMode={handleToggleRecruiter}
        onOpenJourney={() => {}}
        onOpenPassport={() => {}}
        onOpenLive={() => {}}
        onOpenTerminal={() => {}}
        onOpenVault={() => {}}
        onOpenXp={() => {}}
        onOpenQuest={() => openQuest('title')}
      />

      {/* Dynamic CV Modal */}
      {dynamicCvOpen && (
        <DynamicCvModal
          open={dynamicCvOpen}
          initialLang={lang}
          onClose={() => setDynamicCvOpen(false)}
        />
      )}

      {/* Optional 3D Digital Twin */}
      {officeOpen && (
        <Suspense fallback={null}>
          <DigitalTwinOffice
            open={officeOpen}
            lang={lang}
            onClose={() => {
              setOfficeOpen(false);
              if (window.location.hash === '#digital-twin-3d') {
                window.history.replaceState(null, '', '#digital-twin');
              }
            }}
            onNavigate={(href) => {
              setOfficeOpen(false);
              navigateTo(href);
            }}
            onSelectProject={(id) => {
              setOfficeOpen(false);
              openProject(id);
            }}
            onOpenDynamicCv={() => {
              setOfficeOpen(false);
              setDynamicCvOpen(true);
            }}
            onOpenLive={() => {}}
            onOpenGame={(missionIdx) => {
              setOfficeOpen(false);
              setDayGameMission(missionIdx);
              setDayGameOpen(true);
            }}
          />
        </Suspense>
      )}

      {/* Optional A Day With Douae */}
      {dayGameOpen && (
        <Suspense fallback={null}>
          <ADayWithDouae
            open={dayGameOpen}
            initialMission={dayGameMission}
            lang={lang}
            onClose={() => setDayGameOpen(false)}
            onSelectProject={(id) => {
              setDayGameOpen(false);
              openProject(id);
            }}
            onOpenDynamicCv={() => {
              setDayGameOpen(false);
              setDynamicCvOpen(true);
            }}
            onNavigate={(href) => {
              setDayGameOpen(false);
              navigateTo(href);
            }}
          />
        </Suspense>
      )}

      {/* Optional DOUAE QUEST */}
      {questOpen && (
        <Suspense fallback={null}>
          <DouaeQuestModal
            open={questOpen}
            initialScreen={questStartView}
            lang={lang}
            save={questSave}
            onUpdateSave={setQuestSave}
            onClose={() => {
              setQuestOpen(false);
              setQuestSave(loadQuestSave());
            }}
            onSelectProject={(id: string) => {
              setQuestOpen(false);
              openProject(id);
            }}
            onNavigate={(href: string) => {
              setQuestOpen(false);
              navigateTo(href);
            }}


          />
        </Suspense>
      )}

      {/* Admin Studio — Strictly gated behind isAdminFeatureEnabled (never exposed as local demo on public production build) */}
      {isAdminFeatureEnabled && adminOpen && (
        <Suspense fallback={null}>
          <AdminStudio
            open={adminOpen}
            lang={lang}
            onClose={() => {
              setAdminOpen(false);
              if (window.location.hash === '#admin') {
                window.history.replaceState(null, '', '#top');
              }
            }}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onPreviewTheme={(t) => handleSelectTheme(t)}
          />
        </Suspense>
      )}

      {/* Local Assistant — automatically hidden when any modal is open or when #contact is in view */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={lang === 'fr' ? 'Revenir en haut de page' : 'Back to top'}
          className="fixed bottom-5 left-5 z-40 w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors hover:border-burgundy"
          style={{
            backgroundColor: 'var(--lux-surface-solid)',
            borderColor: 'var(--lux-border-strong)',
            color: 'var(--lux-ink)',
            boxShadow: 'var(--lux-shadow)',
          }}
        >
          <ArrowUp className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}

      <LocalAssistant
        lang={lang}
        hidden={anyModalOpen}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={(id) => openProject(id)}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenOffice={() => setOfficeOpen(true)}
      />

      {isAdminFeatureEnabled && lastSyncNotice && (
        <div
          role="status"
          data-testid="realtime-sync-toast"
          className="fixed top-20 right-4 z-[88] px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-midnight-950/95 text-emerald-300 text-xs font-mono shadow-xl backdrop-blur-md print:hidden"
        >
          ● {lastSyncNotice}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <PortfolioStoreProvider>
      <AppInner />
    </PortfolioStoreProvider>
  );
}