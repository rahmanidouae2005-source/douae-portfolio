import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Lang, Theme, ViewMode } from './data/types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { IntelligenceDashboard } from './components/IntelligenceDashboard';
import { SkillsIntelligenceMap } from './components/SkillsIntelligenceMap';
import { ProjectIntelligenceCenter } from './components/ProjectIntelligenceCenter';
import { FinancialLab } from './components/FinancialLab';
import { AcademicTimeline } from './components/AcademicTimeline';
import { FooterContact } from './components/FooterContact';
import { RecruiterMode } from './components/RecruiterMode';
import { CommandPalette } from './components/CommandPalette';
import { LocalAssistant } from './components/LocalAssistant';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('dr-lang');
    return saved === 'en' ? 'en' : 'fr';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dr-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [viewMode, setViewMode] = useState<ViewMode>('immersive');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  // Sync theme & lang to DOM + localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('dr-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('dr-lang', lang);
  }, [lang]);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0) {
        setProgress(0);
        return;
      }
      setProgress((window.scrollY / h) * 100);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [viewMode]);

  // Lenis smooth scroll + GSAP ScrollTrigger subtle reveals (respecting prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || viewMode !== 'immersive') return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-step').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18, opacity: 0.85 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      ctx.revert();
    };
  }, [viewMode]);

  const navigateToSection = useCallback((sectionId: string) => {
    setViewMode('immersive');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const openProject = useCallback((projectId: string | null) => {
    if (projectId) {
      setViewMode('immersive');
    }
    setSelectedProjectId(projectId);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-midnight-950 dark:text-slate-100 transition-colors">
      <Navbar
        lang={lang}
        theme={theme}
        viewMode={viewMode}
        progress={progress}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onChangeViewMode={(m) => {
          setViewMode(m);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCommand={() => setCommandOpen(true)}
      />

      {viewMode === 'recruiter' ? (
        <RecruiterMode
          lang={lang}
          onExitRecruiter={() => setViewMode('immersive')}
          onSelectProject={(id) => openProject(id)}
        />
      ) : (
        <main>
          <Hero
            lang={lang}
            theme={theme}
            onOpenRecruiter={() => {
              setViewMode('recruiter');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <IntelligenceDashboard
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />
          <SkillsIntelligenceMap
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />
          <ProjectIntelligenceCenter
            lang={lang}
            selectedProjectId={selectedProjectId}
            onSelectProject={openProject}
          />
          <FinancialLab lang={lang} />
          <AcademicTimeline
            lang={lang}
            onSelectProject={(id) => openProject(id)}
          />
          <FooterContact lang={lang} />
        </main>
      )}

      <CommandPalette
        open={commandOpen}
        lang={lang}
        theme={theme}
        viewMode={viewMode}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigateToSection}
        onSelectProject={(id) => openProject(id)}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        onToggleViewMode={() =>
          setViewMode((m) => (m === 'immersive' ? 'recruiter' : 'immersive'))
        }
      />

      <LocalAssistant
        lang={lang}
        onNavigate={navigateToSection}
        onSelectProject={(id) => openProject(id)}
      />
    </div>
  );
}
