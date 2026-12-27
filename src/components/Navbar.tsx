import React, { useState } from 'react';
import {
  Briefcase,
  Command,
  Compass,
  Gamepad2,
  KeyRound,
  Menu,
  Moon,
  Radio,
  Sparkles,
  Sun,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { VISITOR_PROFILES } from '../data/v2Data';
import { Lang, Theme, ViewMode, VisitorProfileId } from '../data/types';

interface NavbarProps {
  lang: Lang;
  theme: Theme;
  viewMode: ViewMode;
  progress: number;
  visitorProfile: VisitorProfileId | null;
  passportCount: number;
  passportTotal: number;
  xp: number;
  levelRank: number;
  vaultCount: number;
  vaultTotal: number;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onToggleViewMode: () => void;
  onOpenCommand: () => void;
  onOpenJourney: () => void;
  onOpenPassport: () => void;
  onOpenLive: () => void;
  onOpenXp: () => void;
  onOpenVault: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme,
  viewMode,
  progress,
  visitorProfile,
  passportCount,
  passportTotal,
  xp,
  levelRank,
  vaultCount,
  vaultTotal,
  onToggleLang,
  onToggleTheme,
  onToggleViewMode,
  onOpenCommand,
  onOpenJourney,
  onOpenPassport,
  onOpenLive,
  onOpenXp,
  onOpenVault,
  onOpenAdmin,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#digital-twin', label: 'Digital Twin' },
    { href: '#arcade', label: 'Arcade' },
    { href: '#challenge', label: lang === 'fr' ? 'Défis' : 'Challenge' },
    { href: '#projects', label: lang === 'fr' ? 'Projets' : 'Projects' },
    { href: '#skills', label: lang === 'fr' ? 'Compétences' : 'Skills' },
    { href: '#lab', label: 'Lab' },
    { href: '#timeline', label: lang === 'fr' ? 'Parcours' : 'Journey' },
    { href: '#contact', label: 'Contact' },
  ];

  const activeProfileLabel = visitorProfile
    ? VISITOR_PROFILES.find((p) => p.id === visitorProfile)?.shortLabel[lang]
    : lang === 'fr'
    ? 'Profil'
    : 'Profile';

  return (
    <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-midnight-950/80 border-b border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 font-display font-bold text-sm flex items-center justify-center">
            DR
          </span>
          <span className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white hidden sm:inline">
            Douae Rahmani
          </span>
        </a>

        {/* Desktop Links */}
        {viewMode === 'immersive' && (
          <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-300">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Visitor Profile Pill */}
          <button
            type="button"
            onClick={onOpenJourney}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400 transition"
            title={lang === 'fr' ? 'Parcours visiteur' : 'Visitor Journey'}
          >
            <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>{activeProfileLabel}</span>
          </button>

          {/* XP Level Pill */}
          <button
            type="button"
            data-testid="navbar-xp-btn"
            onClick={onOpenXp}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition"
            title={lang === 'fr' ? 'Progression XP & Badges' : 'XP Progression & Badges'}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>L{levelRank}</span>
            <span className="hidden md:inline">· {xp} XP</span>
          </button>

          {/* Secret Vault Pill */}
          <button
            type="button"
            data-testid="navbar-vault-btn"
            onClick={onOpenVault}
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-fuchsia-500/35 bg-fuchsia-500/10 text-[11px] font-mono font-semibold text-fuchsia-700 dark:text-fuchsia-300 hover:bg-fuchsia-500/20 transition"
            title="Unlock My Portfolio — Secret Vault"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{vaultCount}/{vaultTotal}</span>
          </button>

          {/* Portfolio Passport Pill */}
          <button
            type="button"
            onClick={onOpenPassport}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-[11px] font-mono font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
            title="Portfolio Passport"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>
              {passportCount}/{passportTotal}
            </span>
          </button>

          {/* Live Presentation Mode */}
          <button
            type="button"
            onClick={onOpenLive}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
            title="Live Presentation Mode"
          >
            <Radio className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Live</span>
          </button>

          {/* Recruiter Mode Toggle */}
          <button
            type="button"
            onClick={onToggleViewMode}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
              viewMode === 'recruiter'
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-cyan-400'
            }`}
          >
            {viewMode === 'recruiter' ? (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'fr' ? 'Immersif' : 'Immersive'}</span>
              </>
            ) : (
              <>
                <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">{lang === 'fr' ? 'Recruteur' : 'Recruiter'}</span>
              </>
            )}
          </button>

          {/* Command Palette */}
          <button
            type="button"
            data-testid="navbar-admin-btn"
            onClick={onOpenAdmin}
            title="DR Admin Studio"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-medium hover:bg-cyan-500/20 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Admin</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:border-cyan-400"
            aria-label="Command Palette (Ctrl+K)"
          >
            <Command className="w-3 h-3" />K
          </button>

          {/* Lang */}
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400"
            aria-label="Toggle language"
          >
            {lang.toUpperCase()}
          </button>

          {/* Theme */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-cyan-400"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="xl:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="xl:hidden px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-midnight-950 space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 text-center"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenJourney();
              }}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {lang === 'fr' ? 'Profil Visiteur' : 'Visitor Profile'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenLive();
              }}
              className="flex-1 px-3 py-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs font-semibold text-indigo-600 dark:text-indigo-300"
            >
              Live Mode
            </button>
          </div>
        </div>
      )}

      {/* Scroll Progress Bar */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 transition-all duration-150"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </header>
  );
};
