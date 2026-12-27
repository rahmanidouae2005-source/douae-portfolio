import React, { useState } from 'react';
import {
  Briefcase,
  Check,
  Command,
  Menu,
  Moon,
  Share2,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Lang, Theme, ViewMode } from '../data/types';

interface NavbarProps {
  lang: Lang;
  theme: Theme;
  viewMode: ViewMode;
  progress: number;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenCommand: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', fr: 'Dashboard', en: 'Dashboard' },
  { id: 'skills', fr: 'Compétences', en: 'Skills Map' },
  { id: 'projects', fr: 'Projets', en: 'Projects' },
  { id: 'lab', fr: 'Financial Lab', en: 'Financial Lab' },
  { id: 'timeline', fr: 'Parcours', en: 'Timeline' },
  { id: 'contact', fr: 'Contact', en: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme,
  viewMode,
  progress,
  onToggleLang,
  onToggleTheme,
  onChangeViewMode,
  onOpenCommand,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shared, setShared] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Douae Rahmani — Financial Intelligence Portfolio',
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // user cancelled share
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-midnight-950/80 backdrop-blur-xl transition-colors">
      {/* Reading progress bar */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 transition-[width] duration-150"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          aria-hidden="true"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 border border-cyan-400/40 flex items-center justify-center font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-300">
            DR
          </span>
          <div className="hidden sm:block leading-tight">
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Douae Rahmani
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {lang === 'fr' ? 'Actuariat & Finance' : 'Actuarial & Finance'}
            </div>
          </div>
        </a>

        {/* Mode Switcher: Immersive | Recruiter */}
        <div
          role="group"
          aria-label={lang === 'fr' ? 'Mode de lecture' : 'View mode'}
          className="flex items-center p-0.5 rounded-full border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-midnight-900/90 text-xs"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('immersive')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full font-medium transition-all ${
              viewMode === 'immersive'
                ? 'bg-white dark:bg-cyan-400/15 text-slate-900 dark:text-cyan-300 shadow-sm border border-slate-200/80 dark:border-cyan-400/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {lang === 'fr' ? 'Immersive' : 'Immersive'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('recruiter')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full font-medium transition-all ${
              viewMode === 'recruiter'
                ? 'bg-white dark:bg-indigo-400/20 text-slate-900 dark:text-indigo-200 shadow-sm border border-slate-200/80 dark:border-indigo-400/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? 'Recruiter' : 'Recruiter'}</span>
          </button>
        </div>

        {/* Desktop Nav Links */}
        {viewMode === 'immersive' && (
          <nav
            aria-label="Primary"
            className="hidden xl:flex items-center gap-1 text-xs font-medium"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                {item[lang]}
              </a>
            ))}
          </nav>
        )}

        {/* Utility Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label={lang === 'fr' ? 'Ouvrir la palette de commandes' : 'Open command palette'}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/70 dark:bg-midnight-900/80 text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-cyan-400/60 transition-colors"
          >
            <Command className="w-3.5 h-3.5 text-cyan-500" />
            <span>Ctrl K</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400/60 transition-colors"
          >
            {lang === 'fr' ? 'EN' : 'FR'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-cyan-400/60 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={lang === 'fr' ? 'Partager le lien' : 'Share portfolio link'}
            className="hidden md:flex p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-cyan-400/60 transition-colors"
            title={shared ? (lang === 'fr' ? 'Lien copié !' : 'Link copied!') : (lang === 'fr' ? 'Partager' : 'Share')}
          >
            {shared ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          </button>

          {viewMode === 'immersive' && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              className="xl:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && viewMode === 'immersive' && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-midnight-950/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {item[lang]}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCommand();
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-mono text-cyan-600 dark:text-cyan-300 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            {lang === 'fr' ? '⌘ Recherche rapide (Ctrl+K)' : '⌘ Quick Search (Ctrl+K)'}
          </button>
        </div>
      )}
    </header>
  );
};
