import React, { useEffect, useState } from 'react';
import { Award, Briefcase, Command, FileText, Menu, MessageSquare, Moon, MoreHorizontal, PlayCircle, Sun, X } from 'lucide-react';
import { Lang, Theme, ViewMode } from '../../data/types';

export type VisitorPersona = 'recruiter' | 'explorer' | 'analyst';

interface NavbarV20Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  onSelectTheme: (t: Theme) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  passportCount: number;
  passportTotal: number;
  onOpenDynamicCv: () => void;
  onOpenStory: () => void;
  onOpenPassport: () => void;
  onOpenAssistant: () => void;
  onOpenPalette: () => void;
  onNavigate: (hash: string) => void;
}

const CHAPTERS = [
  { href: '#chapter-01', num: '01', label: 'Who I Am' },
  { href: '#chapter-02', num: '02', label: 'How I Think' },
  { href: '#chapter-03', num: '03', label: 'What I Create' },
  { href: '#chapter-04', num: '04', label: 'Experience' },
  { href: '#contact', num: '05', label: "Let's Connect" },
];

export const NavbarV20: React.FC<NavbarV20Props> = ({
  lang,
  setLang,
  theme,
  onSelectTheme,
  viewMode,
  setViewMode,
  passportCount,
  passportTotal,
  onOpenDynamicCv,
  onOpenStory,
  onOpenPassport,
  onOpenAssistant,
  onOpenPalette,
  onNavigate,
}) => {
  const [activeHash, setActiveHash] = useState('#chapter-01');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const isDark = theme === 'midnight' || theme === 'closing';

  useEffect(() => {
    const ids = ['chapter-01', 'chapter-02', 'chapter-03', 'chapter-04', 'contact'];
    const onScroll = () => {
      const y = window.scrollY + 140;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= y) {
          setActiveHash('#' + ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (href: string) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9B5CF]/45 bg-[#FCF7FA]/90 backdrop-blur-xl transition-colors dark:border-[#E9B5CF]/15 dark:bg-[#241A25]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <a
          href="#chapter-01"
          onClick={(e) => {
            e.preventDefault();
            go('#chapter-01');
          }}
          className="group inline-flex shrink-0 items-center gap-2 focus:outline-none"
          aria-label="Douae Rahmani — DR The Art of Financial Intelligence"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A87C]/70 bg-gradient-to-br from-[#FCF7FA] via-[#F5DCE7] to-[#E9B5CF]/40 font-serif text-base font-semibold tracking-tight text-[#702D4B] shadow-sm transition-transform duration-500 group-hover:scale-105 dark:from-[#342336] dark:to-[#241A25] dark:text-[#C9A87C]">
            DR
          </span>
        </a>

        {/* Exact 5 Chapters */}
        <nav aria-label="Five chapters navigation" className="hidden items-center gap-1 lg:flex">
          {CHAPTERS.map((c) => {
            const active = activeHash === c.href;
            return (
              <a
                key={c.href}
                href={c.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(c.href);
                }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#702D4B] text-[#FCF7FA] dark:bg-[#C9A87C] dark:text-[#241A25]'
                    : 'text-[#241A25]/85 hover:bg-[#F5DCE7]/75 hover:text-[#702D4B] dark:text-[#FCF7FA]/85 dark:hover:bg-white/10'
                }`}
              >
                <span className="mr-1 font-mono text-[10px] opacity-70">{c.num}</span>
                {c.label}
              </a>
            );
          })}
        </nav>

        {/* Compact Action Cluster (0 overflow at 1024px) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDynamicCv}
            className="inline-flex items-center gap-1 rounded-full border border-[#E9B5CF]/70 bg-[#FCF7FA] px-2.5 py-1.5 text-[11px] font-semibold text-[#702D4B] transition hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>CV</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter')}
            className={`hidden items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition sm:inline-flex ${
              viewMode === 'recruiter'
                ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA]'
                : 'border-[#E9B5CF]/70 bg-[#FCF7FA] text-[#241A25] hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>{lang === 'fr' ? 'Recruteur' : 'Recruiter'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            aria-label="Toggle language"
            className="rounded-full border border-[#E9B5CF]/60 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#241A25] hover:bg-[#F5DCE7] dark:border-white/15 dark:text-[#FCF7FA]"
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => onSelectTheme(isDark ? 'ballet' : 'midnight')}
            aria-label={isDark ? 'Light mode' : 'Dark mode'}
            className="rounded-full border border-[#E9B5CF]/60 p-1.5 text-[#702D4B] hover:bg-[#F5DCE7] dark:border-white/15 dark:text-[#C9A87C]"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Contextual Secondary Menu (Story 90s, Passport, Ask Douae, Quick Search) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label={lang === 'fr' ? 'Menu secondaire' : 'More options'}
              className="rounded-full border border-[#E9B5CF]/60 p-1.5 text-[#241A25] hover:bg-[#F5DCE7] dark:border-white/15 dark:text-[#FCF7FA]"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E9B5CF]/60 bg-[#FCF7FA] p-1.5 shadow-xl dark:border-white/15 dark:bg-[#241A25]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenStory();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7] dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
                  {lang === 'fr' ? 'Interactive Story (90 s)' : 'Interactive Story (90s)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenPassport();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7] dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <span className="inline-flex items-center gap-2">
                    <Award className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
                    My Financial Passport
                  </span>
                  <span className="font-mono text-[10px] text-[#702D4B] dark:text-[#C9A87C]">
                    {passportCount}/{passportTotal}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenAssistant();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7] dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
                  Ask Douae
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenPalette();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DCE7] dark:text-[#FCF7FA] dark:hover:bg-white/10"
                >
                  <Command className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
                  {lang === 'fr' ? 'Recherche rapide (⌘K)' : 'Quick Search (⌘K)'}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
            className="rounded-full border border-[#E9B5CF]/60 p-1.5 text-[#241A25] lg:hidden dark:border-white/15 dark:text-[#FCF7FA]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E9B5CF]/40 bg-[#FCF7FA] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#241A25]">
          <div className="flex flex-col gap-1">
            {CHAPTERS.map((c) => (
              <a
                key={c.href}
                href={c.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(c.href);
                }}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#241A25] hover:bg-[#F5DCE7] dark:text-[#FCF7FA] dark:hover:bg-white/10"
              >
                <span className="mr-2 font-mono text-xs text-[#702D4B] dark:text-[#C9A87C]">{c.num}</span>
                {c.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#E9B5CF]/40 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenStory();
                }}
                className="flex-1 rounded-full border border-[#702D4B]/40 py-2 text-xs font-semibold text-[#702D4B] dark:text-[#C9A87C]"
              >
                Story 90 s
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenPassport();
                }}
                className="flex-1 rounded-full bg-[#702D4B] py-2 text-xs font-semibold text-[#FCF7FA]"
              >
                Passport ({passportCount}/{passportTotal})
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
