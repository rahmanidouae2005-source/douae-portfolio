import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Command, FileText, Menu, MessageSquare, Moon, MoreHorizontal, Play, Sun, X } from 'lucide-react';
import { Lang, Theme, ViewMode } from '../../data/types';

interface NavbarV21Props {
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
}

const CHAPTERS = [
  { id: 'chapter-01', num: '01', label: 'Meet Douae', full: '01 — MEET DOUAE' },
  { id: 'chapter-02', num: '02', label: 'How I Think', full: '02 — THE WAY I THINK' },
  { id: 'chapter-03', num: '03', label: 'What I Create', full: '03 — WHAT I CREATE' },
  { id: 'chapter-04', num: '04', label: 'Experience', full: '04 — THE FINANCIAL EXPERIENCE' },
  { id: 'contact', num: '05', label: "Let's Connect", full: "05 — LET'S CONNECT" },
];

export const NavbarV21: React.FC<NavbarV21Props> = ({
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
    <header className="sticky top-0 z-40 border-b border-[#E9B5CF]/55 bg-[#FCF7FA]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#241A25]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => jump('chapter-01')}
          title="DR — Douae Rahmani"
          className="flex shrink-0 items-center gap-2 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B76E91]/60 bg-gradient-to-br from-[#F5DCE7] to-[#FAF5EF] font-serif text-sm font-semibold tracking-wider text-[#702D4B] shadow-sm dark:from-[#3A2338] dark:to-[#241A25] dark:text-[#E9B5CF]">
            DR
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-[#5C243E] xl:inline dark:text-[#F5DCE7]">
            THE FINANCIAL MUSE
          </span>
        </button>

        {/* 5 Narrative Chapters */}
        <nav aria-label="Chapters" className="hidden items-center gap-0.5 lg:flex">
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
                    ? 'bg-[#702D4B] text-[#FCF7FA] shadow-sm dark:bg-[#E9B5CF] dark:text-[#241A25]'
                    : 'text-[#3C2233] hover:bg-[#F5DCE7]/70 dark:text-[#F5DCE7] dark:hover:bg-white/10'
                }`}
              >
                <span className="mr-1 font-mono text-[10px]">{ch.num}</span>
                {ch.label}
              </a>
            );
          })}
        </nav>

        {/* Quick Actions: CV, Recruiter, FR/EN, Theme, More */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDynamicCv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/60 bg-[#FAF5EF] px-3 py-1.5 text-xs font-semibold text-[#5C243E] transition hover:bg-[#F5DCE7] dark:border-[#C9A87C]/50 dark:bg-white/5 dark:text-[#F5DCE7]"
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
            <span>{fr ? 'Recruteur' : 'Recruiter'}</span>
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
            aria-label={isDark ? 'Switch to light pearl theme' : 'Switch to deep plum dark theme'}
            className="rounded-full border border-[#B76E91]/50 p-1.5 text-[#5C243E] hover:bg-[#F5DCE7]/70 dark:border-white/15 dark:text-[#E9B5CF]"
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
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E9B5CF]/70 bg-[#FCF7FA] p-1.5 shadow-xl dark:border-white/15 dark:bg-[#241A25]">
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenStory(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <Play className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#E9B5CF]" aria-hidden="true" />
                  <span>My Story in Motion (60 s)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenAssistant(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#E9B5CF]" aria-hidden="true" />
                  <span>{fr ? 'Ask Douae (Q&R)' : 'Ask Douae (Q&A)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreOpen(false); onOpenPalette(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7]/70 dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <Command className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#E9B5CF]" aria-hidden="true" />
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
        <div className="border-t border-[#E9B5CF]/50 bg-[#FCF7FA] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#241A25]">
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
            <div className="mt-2 flex flex-wrap gap-2 border-t border-[#E9B5CF]/40 pt-2">
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenStory(); }}
                className="rounded-full bg-[#702D4B] px-3 py-1.5 text-xs font-semibold text-[#FCF7FA]"
              >
                My Story in Motion (60 s)
              </button>
              <button
                type="button"
                onClick={() => { setMobileOpen(false); setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter'); }}
                className="rounded-full border border-[#B76E91]/50 px-3 py-1.5 text-xs font-semibold text-[#5C243E] dark:text-[#F5DCE7]"
              >
                {fr ? 'Mode Recruteur' : 'Recruiter Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
