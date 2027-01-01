import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowUp, Newspaper } from 'lucide-react';
import { Lang, Theme, ViewMode } from './data/types';
import { NavbarV23 } from './components/v23/NavbarV23';
import { HeroV23 } from './components/v23/HeroV23';
import { ExpertiseV23 } from './components/v23/ExpertiseV23';
import { DeferredSection, DEFERRED_TARGETS } from './components/v23/DeferredSection';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioStoreProvider, isAdminFeatureEnabled, usePortfolioStore } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';

const FinancialXRayV23 = lazy(() =>
  import('./components/v23/FinancialXRayV23').then((m) => ({ default: m.FinancialXRayV23 }))
);
const OneDecisionV23 = lazy(() =>
  import('./components/v23/OneDecisionV23').then((m) => ({ default: m.OneDecisionV23 }))
);
const FinancialTimesModalV23 = lazy(() =>
  import('./components/v23/FinancialTimesModalV23').then((m) => ({ default: m.FinancialTimesModalV23 }))
);
const LetterToTheFutureV21 = lazy(() =>
  import('./components/v21/LetterAndStoryV21').then((m) => ({ default: m.LetterToTheFutureV21 }))
);
const FooterContact = lazy(() =>
  import('./components/FooterContact').then((m) => ({ default: m.FooterContact }))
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
  <div data-loading-deferred="true" className="flex min-h-[160px] items-center justify-center font-mono text-xs text-burgundy">
    {label ?? 'Loading...'}
  </div>
);

const PortfolioShell: React.FC = () => {
  const { publishedJournal } = usePortfolioStore();
  const [lang, setLang] = useState<Lang>('fr');
  const [theme, setTheme] = useState<Theme>('ballet');
  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [activeSection, setActiveSection] = useState<string>('chapter-01');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [dynamicCvOpen, setDynamicCvOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight' || theme === 'closing') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackTop(window.scrollY > 560);
      const ids = ['chapter-01', 'chapter-02', 'chapter-03', 'chapter-04', 'contact'];
      let current = 'chapter-01';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) current = id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (isAdminFeatureEnabled && (e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    const onHash = () => {
      if (window.location.hash === '#admin') {
        if (isAdminFeatureEnabled) setAdminOpen(true);
        window.history.replaceState(null, '', '#chapter-01');
      }
    };
    onHash();
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  const navigateTo = useCallback((hash: string) => {
    const id = hash.replace(/^#/, '');
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (DEFERRED_TARGETS.includes(id)) {
      window.dispatchEvent(new Event('dr-load-deferred'));
      const start = performance.now();
      let stable = 0;
      const seek = () => {
        const el = document.getElementById(id);
        const ready = el && !el.hasAttribute('data-deferred-placeholder') &&
          !document.querySelector('[data-deferred-pending], [data-loading-deferred]');
        stable = ready ? stable + 1 : 0;
        if (stable >= 3 && el) {
          el.scrollIntoView({ behavior });
          return;
        }
        if (performance.now() - start < 5000) window.setTimeout(seek, 60);
        else if (el) el.scrollIntoView({ behavior });
      };
      window.setTimeout(seek, 60);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const hash = link?.getAttribute('href');
      if (hash && DEFERRED_TARGETS.includes(hash.slice(1))) {
        e.preventDefault();
        window.history.pushState(null, '', hash);
        navigateTo(hash);
      }
    };
    document.addEventListener('click', onClick);
    const initial = window.location.hash;
    const timer = DEFERRED_TARGETS.includes(initial.slice(1))
      ? window.setTimeout(() => navigateTo(initial), 100)
      : undefined;
    return () => {
      document.removeEventListener('click', onClick);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [navigateTo]);

  const openProject = useCallback((id: string) => {
    trackEvent('project_view', id);
    const el = document.getElementById('chapter-03');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme((t) => (t === 'ballet' ? 'burgundy' : t === 'burgundy' ? 'midnight' : 'ballet'));
  }, []);

  const hasPublishedJournal = publishedJournal.length > 0;

  return (
    <div className="min-h-screen bg-pearl text-ink transition-colors">
      <NavbarV23
        lang={lang}
        theme={theme}
        activeSection={activeSection}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onCycleTheme={cycleTheme}
        onOpenRecruiter={() => setViewMode((m) => (m === 'recruiter' ? 'immersive' : 'recruiter'))}
        onOpenCv={() => setDynamicCvOpen(true)}
      />

      {viewMode === 'recruiter' ? (
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <RecruiterMode
            lang={lang}
            onExitRecruiter={() => setViewMode('immersive')}
            onSelectProject={(id) => {
              setViewMode('immersive');
              setTimeout(() => openProject(id), 120);
            }}
          />
        </main>
      ) : (
        <main>
          <HeroV23
            lang={lang}
            onOpenCv={() => setDynamicCvOpen(true)}
            onOpenJournal={() => setJournalOpen(true)}
            hasPublishedJournal={hasPublishedJournal}
          />
          <ExpertiseV23 lang={lang} />
          <DeferredSection id="chapter-03" minHeight={1400}>
            <Suspense fallback={<SectionFallback />}>
              <FinancialXRayV23 lang={lang} />
            </Suspense>
          </DeferredSection>
          <DeferredSection id="chapter-04" minHeight={1000}>
            <Suspense fallback={<SectionFallback label="Loading One Decision Changes Everything..." />}>
              <OneDecisionV23 lang={lang} />
            </Suspense>
          </DeferredSection>
          <DeferredSection minHeight={300}>
          <Suspense fallback={null}>
            <LetterToTheFutureV21
              lang={lang}
              onDownloadCv={() => setDynamicCvOpen(true)}
              onExploreProjects={() => navigateTo('#chapter-03')}
              onConnect={() => navigateTo('#contact')}
            />
          </Suspense>
          </DeferredSection>
        </main>
      )}

      <DeferredSection id="contact" minHeight={700}>
        <Suspense fallback={<SectionFallback />}>
          <FooterContact lang={lang} onOpenAssistant={() => setAssistantOpen(true)} />
        </Suspense>
      </DeferredSection>

      {hasPublishedJournal && (
        <div className="bg-ivory border-t border-line/70 py-3 text-center">
          <button
            type="button"
            onClick={() => setJournalOpen(true)}
            className="inline-flex items-center gap-2 text-xs text-muted hover:text-burgundy transition-colors"
          >
            <Newspaper className="w-3.5 h-3.5 text-champagne" />
            <span className="font-serif italic text-sm text-ink">The DR Financial Times</span>
            <span>· {lang === 'fr' ? 'Consulter les brèves vérifiées' : 'Read verified briefs'}</span>
          </button>
        </div>
      )}

      <LocalAssistant
        lang={lang}
        hidden={Boolean(paletteOpen || dynamicCvOpen || adminOpen || journalOpen)}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={openProject}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenGalaxy={() => navigateTo('#chapter-04')}
      />

      {journalOpen && (
        <Suspense fallback={null}>
          <FinancialTimesModalV23 open={journalOpen} lang={lang} onClose={() => setJournalOpen(false)} />
        </Suspense>
      )}

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            open={paletteOpen}
            lang={lang}
            theme={theme}
            viewMode={viewMode}
            onClose={() => setPaletteOpen(false)}
            onNavigate={navigateTo}
            onSelectProject={openProject}
            onSelectTheme={setTheme}
            onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
            onToggleViewMode={() => setViewMode((m) => (m === 'recruiter' ? 'immersive' : 'recruiter'))}
            onOpenJourney={() => navigateTo('#chapter-02')}
            onOpenPassport={() => setJournalOpen(true)}
            onOpenLive={() => navigateTo('#chapter-04')}
            onOpenTerminal={() => navigateTo('#chapter-04')}
            onOpenVault={() => setDynamicCvOpen(true)}
            onOpenXp={() => navigateTo('#chapter-03')}
            onOpenQuest={() => navigateTo('#chapter-04')}
          />
        </Suspense>
      )}

      {dynamicCvOpen && (
        <Suspense fallback={null}>
          <DynamicCvModal open={dynamicCvOpen} initialLang={lang} onClose={() => setDynamicCvOpen(false)} />
        </Suspense>
      )}

      {isAdminFeatureEnabled && adminOpen && (
        <Suspense fallback={null}>
          <AdminStudio
            open={adminOpen}
            lang={lang}
            onClose={() => setAdminOpen(false)}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onPreviewTheme={setTheme}
          />
        </Suspense>
      )}

      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={lang === 'fr' ? 'Retour en haut' : 'Back to top'}
          className="fixed bottom-6 left-6 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-burgundy/30 bg-white/90 text-burgundy shadow-md backdrop-blur-md hover:bg-burgundy hover:text-pearl transition-colors"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export function App() {
  return (
    <PortfolioStoreProvider>
      <PortfolioShell />
    </PortfolioStoreProvider>
  );
}

export default App;
