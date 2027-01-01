import React, { useEffect, useState } from 'react';
import { Briefcase, Command, FileText, Menu, MessageSquare, Moon, MoreHorizontal, Sun, X } from 'lucide-react';
import { Lang, Theme, ViewMode } from '../../data/types';

interface NavbarV19Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  onSelectTheme: (t: Theme) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  onOpenDynamicCv: () => void;
  onOpenAssistant: () => void;
  onOpenPalette: () => void;
  onNavigate: (hash: string) => void;
}

const DESTINATIONS = [
  { href: '#meet', fr: 'Meet Douae', en: 'Meet Douae' },
  { href: '#expertise', fr: 'My Expertise', en: 'My Expertise' },
  { href: '#work', fr: 'Selected Work', en: 'Selected Work' },
  { href: '#experience', fr: 'Experience My World', en: 'Experience My World' },
  { href: '#contact', fr: "Let's Connect", en: "Let's Connect" },
];

export const NavbarV19: React.FC<NavbarV19Props> = ({
  lang,
  setLang,
  theme,
  onSelectTheme,
  viewMode,
  setViewMode,
  onOpenDynamicCv,
  onOpenAssistant,
  onOpenPalette,
  onNavigate,
}) => {
  const [activeHash, setActiveHash] = useState('#meet');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const isDark = theme === 'midnight' || theme === 'closing';

  useEffect(() => {
    const ids = ['meet', 'expertise', 'work', 'experience', 'contact'];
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

  const handleLink = (href: string) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCA5B5]/35 bg-[#FCF6F8]/88 backdrop-blur-xl transition-colors dark:border-[#DCA5B5]/20 dark:bg-[#241A25]/88">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Animated DR Monogram */}
        <a
          href="#meet"
          onClick={(e) => {
            e.preventDefault();
            handleLink('#meet');
          }}
          className="group inline-flex shrink-0 items-center gap-2 focus:outline-none"
          aria-label="Douae Rahmani — Home"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A87C]/60 bg-gradient-to-br from-[#FCF6F8] to-[#F5DFE8] font-serif text-base font-semibold tracking-tight text-[#702D4B] shadow-sm transition-transform duration-500 group-hover:scale-105 dark:from-[#342336] dark:to-[#241A25] dark:text-[#C9A87C]">
            DR
          </span>
        </a>

        {/* Exactly 5 Destinations */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {DESTINATIONS.map((d) => {
            const active = activeHash === d.href;
            return (
              <a
                key={d.href}
                href={d.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(d.href);
                }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#702D4B] text-[#FCF6F8] dark:bg-[#C9A87C] dark:text-[#241A25]'
                    : 'text-[#241A25]/85 hover:bg-[#F5DFE8]/70 hover:text-[#702D4B] dark:text-[#FCF6F8]/85 dark:hover:bg-white/10'
                }`}
              >
                {lang === 'fr' ? d.fr : d.en}
              </a>
            );
          })}
        </nav>

        {/* Compact Action Cluster (Fits cleanly at 1024px) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDynamicCv}
            className="inline-flex items-center gap-1 rounded-full border border-[#DCA5B5]/60 bg-[#FCF6F8] px-2.5 py-1.5 text-[11px] font-semibold text-[#702D4B] transition hover:bg-[#F5DFE8] dark:border-[#DCA5B5]/30 dark:bg-white/5 dark:text-[#FCF6F8]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>CV</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter')}
            className={`hidden items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition sm:inline-flex ${
              viewMode === 'recruiter'
                ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF6F8]'
                : 'border-[#DCA5B5]/60 bg-[#FCF6F8] text-[#241A25] hover:bg-[#F5DFE8] dark:border-[#DCA5B5]/30 dark:bg-white/5 dark:text-[#FCF6F8]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>{lang === 'fr' ? 'Recruteur' : 'Recruiter'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            aria-label="Toggle language"
            className="rounded-full border border-[#DCA5B5]/50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#241A25] hover:bg-[#F5DFE8]/70 dark:border-white/15 dark:text-[#FCF6F8]"
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => onSelectTheme(isDark ? 'ballet' : 'midnight')}
            aria-label={isDark ? 'Light mode' : 'Dark mode'}
            className="rounded-full border border-[#DCA5B5]/50 p-1.5 text-[#702D4B] hover:bg-[#F5DFE8]/70 dark:border-white/15 dark:text-[#C9A87C]"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Contextual Secondary Tools Menu */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label={lang === 'fr' ? 'Outils secondaires' : 'Secondary tools'}
              className="rounded-full border border-[#DCA5B5]/50 p-1.5 text-[#241A25] hover:bg-[#F5DFE8]/70 dark:border-white/15 dark:text-[#FCF6F8]"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#DCA5B5]/50 bg-[#FCF6F8] p-1.5 shadow-xl dark:border-white/15 dark:bg-[#241A25]">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenAssistant();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DFE8]/80 dark:text-[#FCF6F8] dark:hover:bg-white/10"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
                  Ask Douae (Assistant)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onOpenPalette();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#241A25] hover:bg-[#F5DFE8]/80 dark:text-[#FCF6F8] dark:hover:bg-white/10"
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
            className="rounded-full border border-[#DCA5B5]/50 p-1.5 text-[#241A25] lg:hidden dark:border-white/15 dark:text-[#FCF6F8]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DCA5B5]/30 bg-[#FCF6F8] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#241A25]">
          <div className="flex flex-col gap-1">
            {DESTINATIONS.map((d) => (
              <a
                key={d.href}
                href={d.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(d.href);
                }}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#241A25] hover:bg-[#F5DFE8] dark:text-[#FCF6F8] dark:hover:bg-white/10"
              >
                {lang === 'fr' ? d.fr : d.en}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#DCA5B5]/30 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setViewMode(viewMode === 'recruiter' ? 'immersive' : 'recruiter');
                }}
                className="flex-1 rounded-full border border-[#702D4B]/40 py-2 text-xs font-semibold text-[#702D4B] dark:text-[#C9A87C]"
              >
                {lang === 'fr' ? 'Mode Recruteur' : 'Recruiter Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAssistant();
                }}
                className="flex-1 rounded-full bg-[#702D4B] py-2 text-xs font-semibold text-[#FCF6F8]"
              >
                Ask Douae
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
