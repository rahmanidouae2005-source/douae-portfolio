import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Lang, Theme, ViewMode } from './data/types';
import { NavbarV19 } from './components/v19/NavbarV19';
import { HeroV19 } from './components/v19/HeroV19';
import { ExpertiseBentoV19 } from './components/v19/ExpertiseBentoV19';
import { SelectedWorkV19 } from './components/v19/SelectedWorkV19';
import { RecruiterMode } from './components/RecruiterMode';
import { LocalAssistant } from './components/LocalAssistant';
import { PortfolioStoreProvider, isAdminFeatureEnabled } from './store/PortfolioStore';
import { trackEvent } from './services/analytics';

// Strictly lazy-loaded below-the-fold experience lab, contact, and modals
const FinancialExperienceV19 = lazy(() =>
  import('./components/v19/FinancialExperienceV19').then((m) => ({ default: m.FinancialExperienceV19 }))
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
  <div className="flex min-h-[220px] items-center justify-center font-mono text-xs text-[#702D4B] opacity-70 dark:text-[#C9A87C]">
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
  const [adminOpen, setAdminOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === 'midnight' || theme === 'closing') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // Back-to-top visibility
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Private Admin shortcut (#admin -> #meet) & Command Palette (Cmd/Ctrl+K)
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
        window.history.replaceState(null, '', '#meet');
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
    const el = document.getElementById('work');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#FCF6F8] text-[#241A25] transition-colors dark:bg-[#241A25] dark:text-[#FCF6F8]">
      <NavbarV19
        lang={lang}
        setLang={setLang}
        theme={theme}
        onSelectTheme={setTheme}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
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
          {/* Chapter 1: WHO I AM */}
          <HeroV19
            lang={lang}
            onDiscoverWork={() => navigateTo('#work')}
            onExploreWorld={() => navigateTo('#experience')}
            onOpenDynamicCv={() => setDynamicCvOpen(true)}
          />

          {/* Chapter 2: HOW I THINK */}
          <ExpertiseBentoV19 lang={lang} onSelectProject={openProject} />

          {/* Chapter 3: WHAT I BUILD */}
          <SelectedWorkV19
            lang={lang}
            externalProjectId={selectedProjectId}
            onClearExternalProject={() => setSelectedProjectId(null)}
          />

          {/* Chapter 4: EXPERIENCE MY EXPERTISE (Lazy-loaded Experience Lab + 3D Data Sculpture) */}
          <Suspense fallback={<SectionFallback label={lang === 'fr' ? 'Préparation de The DR Financial Experience...' : 'Preparing The DR Financial Experience...'} />}>
            <FinancialExperienceV19 lang={lang} onSelectProject={openProject} />
          </Suspense>
        </main>
      )}

      {/* Chapter 5: LET'S CONNECT */}
      <Suspense fallback={<SectionFallback />}>
        <FooterContact lang={lang} onOpenAssistant={() => setAssistantOpen(true)} />
      </Suspense>

      {/* Secondary Overlays (Contextual — Never Cluttering the Main Flow) */}
      <LocalAssistant
        lang={lang}
        hidden={Boolean(selectedProjectId || paletteOpen || dynamicCvOpen || adminOpen)}
        externalOpen={assistantOpen}
        onExternalOpenChange={setAssistantOpen}
        onNavigate={navigateTo}
        onSelectProject={openProject}
        onOpenDynamicCv={() => setDynamicCvOpen(true)}
        onOpenGalaxy={() => navigateTo('#experience')}
      />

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
            onOpenJourney={() => navigateTo('#meet')}
            onOpenPassport={() => navigateTo('#expertise')}
            onOpenLive={() => navigateTo('#experience')}
            onOpenTerminal={() => setAssistantOpen(true)}
            onOpenVault={() => navigateTo('#work')}
            onOpenXp={() => navigateTo('#experience')}
            onOpenQuest={() => navigateTo('#experience')}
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
          <AdminStudio open={adminOpen} lang={lang} onClose={() => setAdminOpen(false)} onOpenDynamicCv={() => setDynamicCvOpen(true)} onPreviewTheme={setTheme} />
        </Suspense>
      )}

      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-20 right-5 z-30 rounded-full border border-[#DCA5B5]/60 bg-[#FCF6F8]/95 p-2.5 text-[#702D4B] shadow-md transition hover:bg-[#F5DFE8] dark:border-white/15 dark:bg-[#241A25] dark:text-[#C9A87C]"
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
