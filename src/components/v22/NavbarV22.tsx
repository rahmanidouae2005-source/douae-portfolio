import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Command, FileText, Menu, MessageSquare, Moon, MoreHorizontal, Play, Sun, X } from 'lucide-react';
import { Lang, Theme, ViewMode } from '../../data/types';

interface NavbarV22Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  onSelectTheme: (t: Theme) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  onOpenDynamicCv: () => void;
  onOpenStory: () => void;
  onOpenAssistant: () => void;
  onOpenPalette: () => void;
  onNavigate: (hash: string) => void;
  scrollProgress?: number;
  scrolled?: boolean;
}

const CHAPTERS = [
  { id: 'chapter-01', num: '01', label: 'About Me', full: '01 — ABOUT ME' },
  { id: 'chapter-02', num: '02', label: 'Expertise', full: '02 — EXPERTISE' },
  { id: 'chapter-03', num: '03', label: 'Selected Work', full: '03 — SELECTED WORK' },
  { id: 'chapter-04', num: '04', label: 'Experience', full: '04 — FINANCIAL EXPERIENCE' },
  { id: 'contact', num: '05', label: 'Contact', full: '05 — CONTACT' },
];

export const NavbarV22: React.FC<NavbarV22Props> = ({
  lang,
  setLang,
  theme,
  onSelectTheme,
  viewMode,
  setViewMode,
  onOpenDynamicCv,
  onOpenStory,
  onOpenAssistant,
  onOpenPalette,
  onNavigate,
  scrollProgress = 0,
  scrolled = false,
}) => {
  const [activeId, setActiveId] = useState('chapter-01');
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const isDark = theme === 'midnight' || theme === 'closing';
  const fr = lang === 'fr';

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 180;
      let current = 'chapter-01';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= y) current = ch.id;
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const jump = (id: string) => {
    if (viewMode === 'recruiter') setViewMode('immersive');
    setMobileOpen(false);
    setTimeout(() => onNavigate(`#${id}`), 40);
  };

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'px-3 pt-2.5 sm:px-6' : 'border-b border-[#DCA5B5]/55 bg-[#FCF7FA]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#241A25]/95'}`}>
      <div aria-hidden="true" className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#702D4B] via-[#B76E91] to-[#C9A87C] transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
        />
      </div>
      <div className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 transition-all duration-300 sm:px-6 ${scrolled ? 'rounded-full border border-[#DCA5B5]/70 bg-[#FCF7FA]/90 shadow-lg shadow-[#702D4B]/12 backdrop-blur-xl dark:border-[#C9A87C]/25 dark:bg-[#1E1520]/92' : ''}`}>
        <button
          type="button"
          onClick={() => jump('chapter-01')}
          title="DR — Douae Rahmani"
          className="flex shrink-0 items-center gap-2 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B76E91]/65 bg-gradient-to-br from-[#F5DCE7] to-[#FCF7FA] font-serif text-sm font-semibold tracking-wider text-[#702D4B] shadow-sm dark:from-[#3A2338] dark:to-[#241A25] dark:text-[#F5DCE7]">
            DR
          </span>
          <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C243E] xl:inline dark:text-[#F5DCE7]">
            DOUAE RAHMANI
          </span>
        </button>

        <nav aria-label="Primary chapters" className="hidden items-center gap-0.5 lg:flex">
          {CHAPTERS.map((ch) => {
            const active = activeId === ch.id && viewMode !== 'recruiter';
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                title={ch.full}
                onClick={(e) => {
                  e.preventDefault();
                  jump(ch.id);
                }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#702D4B] text-[#FCF7FA] shadow-sm dark:bg-[#F5DCE7] dark:text-[#241A25]'
                    : 'text-[#3C2233] hover:bg-[#F5DCE7]/70 dark:text-[#F5DCE7] dark:hover:bg-white/10'
                }`}
              >
                <span className="mr-1 font-mono text-[10px]">{ch.num}</span>
                {ch.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDynamicCv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/60 bg-[#F5DCE7]/50 px-3 py-1.5 text-xs font-semibold text-[#5C243E] transition hover:bg-[#F5DCE7] dark:border-[#C9A87C]/50 dark:bg-white/5 dark:text-[#F5DCE7]"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CV</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter')}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:inline-flex ${
              viewMode === 'recruiter'
                ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA]'
                : 'border-[#B76E91]/50 bg-white text-[#241A25] hover:bg-[#F5DCE7]/60 dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{fr ? 'Recruteur 30 s' : 'Recruiter 30s'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(fr ? 'en' : 'fr')}
            title={fr ? 'Switch to English' : 'Passer en français'}
            className="rounded-full border border-[#B76E91]/50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#5C243E] hover:bg-[#F5DCE7]/70 dark:border-white/15 dark:text-[#F5DCE7]"
          >
            {fr ? 'FR' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => onSelectTheme(isDark ? 'ballet' : 'midnight')}
            aria-label={isDark ? 'Switch to light pearl theme' : 'Switch to midnight plum dark theme'}
            className="rounded-full border border-[#B76E91]/50 p-1.5 text-[#5C243E] hover:bg-[#F5DCE7]/70 dark:border-white/15 dark:text-[#F5DCE7]"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <div ref={moreRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label={fr ? 'Plus d’options' : 'More options'}
              aria-expanded={moreOpen}
              className="rounded-full border border-[#B76E91]/50 p-1.5 text-[#5C243E] hover:bg-[#F5DCE7]/70 dark:border-white/15 dark:text-[#F5DCE7]"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#DCA5B5]/70 bg-[#FCF7FA] p-1.5 shadow-xl dark:border-white/15 dark:bg-[#241A25]">
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenStory(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <Play className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                  <span>My Story in Motion (60 s)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenAssistant(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                  <span>{fr ? 'Ask Douae (Q&R)' : 'Ask Douae (Q&A)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenPalette(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <Command className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                  <span>{fr ? 'Palette rapide (⌘K)' : 'Quick Palette (⌘K)'}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="rounded-full border border-[#B76E91]/50 p-1.5 text-[#5C243E] lg:hidden dark:border-white/15 dark:text-[#F5DCE7]"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#DCA5B5]/50 bg-[#FCF7FA] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#241A25]">
          <div className="flex flex-col gap-1">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jump(ch.id)}
                className="rounded-xl px-3 py-2 text-left text-sm font-medium text-[#241A25] hover:bg-[#F5DCE7]/60 dark:text-[#FCF7FA] dark:hover:bg-white/10"
              >
                {ch.full}
              </button>
            ))}
            <div className="mt-2 flex flex-wrap gap-2 border-t border-[#DCA5B5]/40 pt-2">
              <button
                type="button"
                onClick={() => { setMobileOpen(false); setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter'); }}
                className="rounded-full bg-[#702D4B] px-3 py-1.5 text-xs font-semibold text-[#FCF7FA]"
              >
                {fr ? 'Mode Recruteur 30 s' : '30s Recruiter Mode'}
              </button>
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenStory(); }}
                className="rounded-full border border-[#B76E91]/50 px-3 py-1.5 text-xs font-semibold text-[#5C243E] dark:text-[#F5DCE7]"
              >
                My Story in Motion (60 s)
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
