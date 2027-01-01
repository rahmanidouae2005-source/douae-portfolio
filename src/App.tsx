import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type Lenis from 'lenis';
import { Lang, Theme, ViewMode } from './data/types';
import { runThemeTransition, useEditorialTransitions } from './motion/transitions';
import { DouaeTicker } from './components/DouaeTicker';
import { useClosingCounters } from './hooks/useClosingCounters';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioStoreProvider, isAdminFeatureEnabled, usePortfolioStore } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';

// Lazy-loaded below-the-fold destinations & modals for fast mobile LCP / low TBT
const AcademicTimeline = lazy(() =>
  import('./components/AcademicTimeline').then((m) => ({ default: m.AcademicTimeline }))
);
const ProfileBalanceSheet = lazy(() =>
  import('./components/ProfileBalanceSheet').then((m) => ({ default: m.ProfileBalanceSheet }))
);
const SkillsIntelligenceMap = lazy(() =>
  import('./components/SkillsIntelligenceMap').then((m) => ({ default: m.SkillsIntelligenceMap }))
);
const ProjectIntelligenceCenter = lazy(() =>
  import('./components/ProjectIntelligenceCenter').then((m) => ({ default: m.ProjectIntelligenceCenter }))
);
const IpoScrollStory = lazy(() =>
  import('./components/IpoScrollStory').then((m) => ({ default: m.IpoScrollStory }))
);
const FinancialGalaxySection = lazy(() =>
  import('./components/FinancialGalaxySection').then((m) => ({ default: m.FinancialGalaxySection }))
);
const FinancialExchange = lazy(() =>
  import('./components/FinancialExchange').then((m) => ({ default: m.FinancialExchange }))
);
const QuantRiskLab = lazy(() =>
  import('./components/QuantRiskLab').then((m) => ({ default: m.QuantRiskLab }))
);
const IntelligenceDashboard = lazy(() =>
  import('./components/IntelligenceDashboard').then((m) => ({ default: m.IntelligenceDashboard }))
);
const FooterContact = lazy(() =>
  import('./components/FooterContact').then((m) => ({ default: m.FooterContact }))
);
const RecruiterDueDiligence = lazy(() =>
  import('./components/RecruiterDueDiligence').then((m) => ({ default: m.RecruiterDueDiligence }))
);
const CommandTerminal = lazy(() =>
  import('./components/CommandTerminal').then((m) => ({ default: m.CommandTerminal }))
);
const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const DynamicCvModal = lazy(() =>
  import('./components/DynamicCvModal').then((m) => ({ default: m.DynamicCvModal }))
);
const AdminStudio = lazy(() =>
  import('./components/AdminStudio').then((m) => ({ default: m.AdminStudio }))
);

const SectionFallback: React.FC<{ label?: string }> = ({ label }) => (
  <div className="min-h-[260px] flex items-center justify-center text-xs font-mono opacity-60">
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

  // Security containment: Admin Studio is ONLY enabled in local DEV or when real Supabase auth is configured.
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (!isAdminFeatureEnabled || typeof window === 'undefined') return false;
    return window.location.hash === '#admin';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight' || theme === 'closing') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('dr-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'midnight' ? '#180D17' : theme === 'closing' ? '#140A13' : '#FFF0F5'
      );
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('dr-lang', lang);
  }, [lang]);

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        if (isAdminFeatureEnabled) {
          setAdminOpen(true);
        } else {
          window.history.replaceState(null, '', '#top');
        }
      } else if (window.location.hash === '#cv') {
        setDynamicCvOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.innerWidth < 768) return;
    let cancelled = false;
    let rafId = 0;
    let instance: Lenis | null = null;
    const timer = window.setTimeout(() => {
      import('lenis').then(({ default: LenisCtor }) => {
        if (cancelled) return;
        instance = new LenisCtor({ duration: 0.9, smoothWheel: true });
        lenisRef.current = instance;
        const raf = (time: number) => {
          instance?.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      }).catch(() => {});
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      lenisRef.current = null;
      instance?.destroy();
    };
  }, []);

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
    if (id) {
      setViewMode('immersive');
      trackEvent('project_view', id);
      window.setTimeout(() => {
        const el = document.getElementById('projects');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, []);

  const navigateTo = useCallback((href: string) => {
    setViewMode('immersive');
    const id = href.replace(/^#/, '');
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const handleSelectTheme = useCallback((next: Theme, origin?: { x: number; y: number }) => {
    runThemeTransition(() => setTheme(next), origin);
  }, []);

  const handleToggleRecruiter = useCallback(() => {
    setViewMode((v) => {
      const next = v === 'recruiter' ? 'immersive' : 'recruiter';
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return next;
    });
  }, []);

  useEditorialTransitions(lenisRef, viewMode);
  useClosingCounters(theme === 'closing', viewMode);

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: 'var(--lux-bg)', color: 'var(--lux-ink)' }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-burgundy focus:text-ivory focus:text-sm"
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
          onExitRecruiter={() => { setViewMode('immersive'); window.history.replaceState(null, '', '#top'); window.scrollTo({ top: 0, behavior: 'auto' }); }}
          onSelectProject={(id) => openProject(id)}
        >
          <Suspense fallback={<div className="dr-dd-reserve" aria-hidden="true" />}>
            <RecruiterDueDiligence lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>
        </RecruiterMode>
      ) : (
        <main id="main-content">
          {/* 1. HOME */}
          <Hero
            lang={lang}
            onOpenRecruiter={() => setViewMode('recruiter')}
            onOpenGalaxy={() => navigateTo('#galaxy')}
          />

          <DouaeTicker lang={lang} />

          {/* 2. PROFESSIONAL PROFILE */}
          <div id="profile">
            <Suspense fallback={<SectionFallback />}>
              <AcademicTimeline lang={lang} onSelectProject={(id) => openProject(id)} />
              <ProfileBalanceSheet lang={lang} onSelectProject={(id) => openProject(id)} />
              <SkillsIntelligenceMap lang={lang} onSelectProject={(id) => openProject(id)} />
            </Suspense>
          </div>

          {/* 3. PROJECT INTELLIGENCE */}
          <Suspense fallback={<SectionFallback />}>
            <ProjectIntelligenceCenter
              lang={lang}
              selectedProjectId={selectedProjectId}
              onSelectProject={openProject}
              favoriteIds={[]}
              onToggleFavorite={() => {}}
            />
            <IpoScrollStory lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>

          {/* 4A. DR — THE FINANCIAL GALAXY (LAZY-LOADED 3D + 2D FALLBACK) */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Préparation de DR Financial Galaxy...' : 'Preparing DR Financial Galaxy...'} />}>
            <FinancialGalaxySection
              lang={lang}
              onSelectProject={(id) => openProject(id)}
              onOpenDynamicCv={() => setDynamicCvOpen(true)}
            />
          </Suspense>

          {/* 4B. DR SPATIAL EXCHANGE & TRADING DAY */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Ouverture de DR Financial Exchange...' : 'Opening DR Financial Exchange...'} />}>
            <FinancialExchange lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>

          {/* 5. QUANT & RISK LAB (QUANT, ACTUARIAL & RISK TIME MACHINE) */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Chargement du laboratoire quantitatif...' : 'Loading Quant & Risk Lab...'} />}>
            <QuantRiskLab lang={lang} />
          </Suspense>

          {/* 6. INSIGHTS & CERTIFICATIONS */}
          <Suspense fallback={<SectionFallback />}>
            <IntelligenceDashboard lang={lang} onSelectProject={(id) => openProject(id)} />
          </Suspense>

          {/* 7. CONTACT */}
          <Suspense fallback={<SectionFallback />}>
            <FooterContact lang={lang} onOpenAssistant={() => setAssistantOpen(true)} />
          </Suspense>
        </main>
      )}

      {/* Analyst Command Terminal */}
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
      {commandOpen && (
        <Suspense fallback={null}>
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
            onOpenTerminal={() => setTerminalOpen(true)}
            onOpenVault={() => {}}
            onOpenXp={() => {}}
            onOpenQuest={() => navigateTo('#exchange')}
          />
        </Suspense>
      )}

      {/* Dynamic CV Modal */}
      {dynamicCvOpen && (
        <Suspense fallback={null}>
          <DynamicCvModal
            open={dynamicCvOpen}
            initialLang={lang}
            onClose={() => setDynamicCvOpen(false)}
          />
        </Suspense>
      )}

      {/* Private Admin Studio (never enabled in public production without Supabase) */}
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

      {/* Ask Douae (Douae AI) */}
      <LocalAssistant
        lang={lang}
        hidden={Boolean(terminalOpen || selectedProjectId || commandOpen || dynamicCvOpen || adminOpen)}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={(id) => openProject(id)}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenGalaxy={() => navigateTo('#galaxy')}
      />

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={lang === 'fr' ? 'Retour en haut' : 'Back to top'}
          className="fixed bottom-20 right-5 z-[70] p-2.5 rounded-full bg-white/90 dark:bg-midnight-900/90 border border-champagne/40 text-burgundy dark:text-champagne shadow-md hover:scale-105 transition print:hidden"
        >
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      {lastSyncNotice && (
        <div
          role="status"
          data-testid="realtime-sync-toast"
          className="fixed bottom-5 left-5 z-[90] px-4 py-2 rounded-full text-xs font-mono bg-burgundy text-ivory shadow-lg border border-champagne/40 print:hidden"
        >
          {lastSyncNotice}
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
