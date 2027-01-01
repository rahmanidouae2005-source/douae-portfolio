import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Lang, Theme, ViewMode } from './data/types';
import { NavbarV20, VisitorPersona } from './components/v20/NavbarV20';
import { HeroV20 } from './components/v20/HeroV20';
import { ExpertiseBentoV19 } from './components/v19/ExpertiseBentoV19';
import { ProjectsProblemSolutionV20 } from './components/v20/ProjectsProblemSolutionV20';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioStoreProvider, isAdminFeatureEnabled } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';
import {
  FinancialPassportState,
  PASSPORT_CARDS,
  PassportCardId,
  collectPassportCard,
  loadPassport,
  recordPassportProject,
  savePassport,
} from './engines/v20Engines';

// Strictly lazy-loaded below-the-fold Universe, Story/Passport, Contact & Modals
const FinancialUniverseV20 = lazy(() =>
  import('./components/v20/FinancialUniverseV20').then((m) => ({ default: m.FinancialUniverseV20 }))
);
const FooterContact = lazy(() =>
  import('./components/FooterContact').then((m) => ({ default: m.FooterContact }))
);
const InteractiveStoryModal = lazy(() =>
  import('./components/v20/StoryAndPassportModals').then((m) => ({ default: m.InteractiveStoryModal }))
);
const FinancialPassportModal = lazy(() =>
  import('./components/v20/StoryAndPassportModals').then((m) => ({ default: m.FinancialPassportModal }))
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
  <div className="flex min-h-[200px] items-center justify-center font-mono text-xs text-[#702D4B] opacity-70 dark:text-[#C9A87C]">
    {label ?? 'Loading...'}
  </div>
);

const PortfolioShell: React.FC = () => {
  const [lang, setLang] = useState<Lang>('fr');
  const [theme, setTheme] = useState<Theme>('ballet');
  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [persona, setPersona] = useState<VisitorPersona>('explorer');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [dynamicCvOpen, setDynamicCvOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [passport, setPassport] = useState<FinancialPassportState>(() => loadPassport());

  useEffect(() => {
    savePassport(passport);
  }, [passport]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight' || theme === 'closing') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 560);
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
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const collectCard = useCallback((cardId: PassportCardId) => {
    setPassport((prev) => collectPassportCard(prev, cardId));
  }, []);

  const openProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setPassport((prev) => recordPassportProject(prev, id));
    trackEvent('project_view', id);
    const el = document.getElementById('chapter-03');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#FCF7FA] text-[#241A25] transition-colors dark:bg-[#241A25] dark:text-[#FCF7FA]">
      <NavbarV20
        lang={lang}
        setLang={setLang}
        theme={theme}
        onSelectTheme={setTheme}
        viewMode={viewMode}
        setViewMode={setViewMode}
        passportCount={passport.collected.length}
        passportTotal={PASSPORT_CARDS.length}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenStory={() => setStoryOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        onNavigate={navigateTo}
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
          {/* CHAPTER 01 — WHO I AM */}
          <HeroV20
            lang={lang}
            persona={persona}
            setPersona={setPersona}
            onDiscoverWork={() => navigateTo('#chapter-03')}
            onExploreWorld={() => navigateTo('#chapter-04')}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onOpenStory={() => setStoryOpen(true)}
          />

          {/* CHAPTER 02 — HOW I THINK */}
          <ExpertiseBentoV19 lang={lang} onSelectProject={openProject} />

          {/* CHAPTER 03 — WHAT I CREATE (FROM PROBLEM TO SOLUTION) */}
          <ProjectsProblemSolutionV20
            lang={lang}
            externalProjectId={selectedProjectId}
            onClearExternalProject={() => setSelectedProjectId(null)}
            onProjectViewed={(id) => setPassport((prev) => recordPassportProject(prev, id))}
          />

          {/* CHAPTER 04 — EXPERIENCE MY WORLD (THE FINANCIAL UNIVERSE) */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Préparation de The Financial Universe...' : 'Preparing The Financial Universe...'} />}>
            <FinancialUniverseV20
              lang={lang}
              onSelectProject={openProject}
              onCollectPassportCard={collectCard}
              onOpenPassport={() => setPassportOpen(true)}
              passportCount={passport.collected.length}
              passportTotal={PASSPORT_CARDS.length}
            />
          </Suspense>
        </main>
      )}

      {/* CHAPTER 05 — LET'S CONNECT */}
      <Suspense fallback={<SectionFallback />}>
        <FooterContact lang={lang} onOpenAssistant={() => setAssistantOpen(true)} />
      </Suspense>

      <LocalAssistant
        lang={lang}
        hidden={Boolean(selectedProjectId || paletteOpen || dynamicCvOpen || adminOpen || storyOpen || passportOpen)}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={openProject}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenGalaxy={() => navigateTo('#chapter-04')}
      />

      {storyOpen && (
        <Suspense fallback={null}>
          <InteractiveStoryModal
            open={storyOpen}
            onClose={() => setStoryOpen(false)}
            lang={lang}
            onJumpToChapter={navigateTo}
          />
        </Suspense>
      )}

      {passportOpen && (
        <Suspense fallback={null}>
          <FinancialPassportModal
            open={passportOpen}
            onClose={() => setPassportOpen(false)}
            lang={lang}
            passport={passport}
          />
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
            onOpenJourney={() => navigateTo('#chapter-01')}
            onOpenPassport={() => setPassportOpen(true)}
            onOpenLive={() => navigateTo('#chapter-04')}
            onOpenTerminal={() => setAssistantOpen(true)}
            onOpenVault={() => navigateTo('#chapter-03')}
            onOpenXp={() => navigateTo('#chapter-04')}
            onOpenQuest={() => setStoryOpen(true)}
          />
        </Suspense>
      )}

      {dynamicCvOpen && (
        <Suspense fallback={null}>
          <DynamicCvModal open={dynamicCvOpen} initialLang={lang} onClose={() => setDynamicCvOpen(false)} />
        </Suspense>
      )}

      {adminOpen && isAdminFeatureEnabled && (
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
          aria-label="Back to top"
          className="fixed bottom-20 right-5 z-30 rounded-full border border-[#E9B5CF]/70 bg-[#FCF7FA]/95 p-2.5 text-[#702D4B] shadow-md transition hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-[#241A25] dark:text-[#C9A87C]"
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
