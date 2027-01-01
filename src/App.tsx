import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Lang, Theme, ViewMode } from './data/types';
import { NavbarV22 } from './components/v22/NavbarV22';
import { useCreativeMotion } from './components/v22/CreativeMotionV22';
import { HeroV22 } from './components/v22/HeroV22';
import { ExpertiseV22 } from './components/v22/ExpertiseV22';
import { SelectedWorkV22 } from './components/v22/SelectedWorkV22';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioStoreProvider, isAdminFeatureEnabled } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';

const FinancialExperienceV22 = lazy(() =>
  import('./components/v22/FinancialExperienceV22').then((m) => ({ default: m.FinancialExperienceV22 }))
);
const LetterToTheFutureV21 = lazy(() =>
  import('./components/v21/LetterAndStoryV21').then((m) => ({ default: m.LetterToTheFutureV21 }))
);
const StoryInMotionV21 = lazy(() =>
  import('./components/v21/LetterAndStoryV21').then((m) => ({ default: m.StoryInMotionV21 }))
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
  <div className="flex min-h-[180px] items-center justify-center font-mono text-xs text-[#5C243E] dark:text-[#C9A87C]">
    {label ?? 'Loading...'}
  </div>
);

const PortfolioShell: React.FC = () => {
  const [lang, setLang] = useState<Lang>('fr');
  const [theme, setTheme] = useState<Theme>('ballet');
  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [dynamicCvOpen, setDynamicCvOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const { scrollProgress, scrolled } = useCreativeMotion();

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

  const openProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    trackEvent('project_view', id);
    const el = document.getElementById('chapter-03');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#FCF7FA] text-[#241A25] transition-colors dark:bg-[#241A25] dark:text-[#FCF7FA]">
      <NavbarV22
        lang={lang}
        setLang={setLang}
        theme={theme}
        onSelectTheme={setTheme}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenStory={() => setStoryOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        onNavigate={navigateTo}
        scrollProgress={scrollProgress}
        scrolled={scrolled}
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
          <HeroV22
            lang={lang}
            onDiscoverWork={() => navigateTo('#chapter-03')}
            onExploreExperience={() => navigateTo('#chapter-04')}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
            onOpenRecruiter={() => setViewMode('recruiter')}
            onOpenStory={() => setStoryOpen(true)}
          />
          <ExpertiseV22 lang={lang} onSelectProject={openProject} />
          <SelectedWorkV22
            lang={lang}
            externalProjectId={selectedProjectId}
            onClearExternalProject={() => setSelectedProjectId(null)}
          />
          <Suspense fallback={<SectionFallback label="Loading DR Financial Terminal & Experience..." />}>
            <FinancialExperienceV22 lang={lang} onSelectProject={openProject} />
          </Suspense>
          <Suspense fallback={null}>
            <LetterToTheFutureV21
              lang={lang}
              onDownloadCv={() => setDynamicCvOpen(true)}
              onExploreProjects={() => navigateTo('#chapter-03')}
              onConnect={() => navigateTo('#contact')}
            />
          </Suspense>
        </main>
      )}

      <Suspense fallback={<SectionFallback />}>
        <FooterContact lang={lang} onOpenAssistant={() => setAssistantOpen(true)} />
      </Suspense>

      <LocalAssistant
        lang={lang}
        hidden={Boolean(selectedProjectId || paletteOpen || dynamicCvOpen || adminOpen || storyOpen)}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={openProject}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenGalaxy={() => navigateTo('#chapter-04')}
      />

      {storyOpen && (
        <Suspense fallback={null}>
          <StoryInMotionV21
            open={storyOpen}
            onClose={() => setStoryOpen(false)}
            lang={lang}
            onJumpToChapter={navigateTo}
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
            onOpenPassport={() => setStoryOpen(true)}
            onOpenLive={() => navigateTo('#chapter-04')}
            onOpenTerminal={() => navigateTo('#chapter-04')}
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
          className="fixed bottom-20 right-5 z-30 rounded-full border border-[#B76E91]/60 bg-[#FCF7FA] p-2.5 text-[#5C243E] shadow-md transition hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-[#241A25] dark:text-[#C9A87C]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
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
