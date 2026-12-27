import React, { useState } from 'react';
import {
  Briefcase,
  Command,
  Compass,
  Gamepad2,
  KeyRound,
  Menu,
  Radio,
  Sparkles,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { VISITOR_PROFILES } from '../data/v2Data';
import { Lang, Theme, ViewMode, VisitorProfileId } from '../data/types';
import { DrMonogram } from './DrMonogram';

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
  onSelectTheme: (theme: Theme) => void;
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
  onSelectTheme,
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
    { href: '#digital-twin', label: lang === 'fr' ? 'Tour 3D' : '3D Tower' },
    { href: '#douae-quest', label: 'Douae Quest' },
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
    <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-xl border-b transition-colors duration-300" style={{ backgroundColor: 'var(--lux-surface)', borderColor: 'var(--lux-border)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
          <DrMonogram size={34} animated={false} className="transition-transform duration-300 group-hover:scale-105" />
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-display font-semibold text-base tracking-tight" style={{ color: 'var(--lux-ink)' }}>
              Douae Rahmani
            </span>
            <span className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: 'var(--lux-primary)' }}>
              Elegance · Finance
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        {viewMode === 'immersive' && (
          <nav className="hidden xl:flex items-center gap-3.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--lux-ink-muted)' }}>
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
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Visitor Profile Pill */}
          <button
            type="button"
            onClick={onOpenJourney}
            className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-rosegold/25 text-[11px] font-medium hover:border-rosegold transition"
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
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-champagne/40 bg-champagne/10 text-[11px] font-mono font-medium text-burgundy dark:text-champagne hover:bg-champagne/20 transition"
            title={lang === 'fr' ? 'Progression XP & Badges' : 'XP Progression & Badges'}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>L{levelRank}</span>
            <span className="hidden 2xl:inline">· {xp} XP</span>
          </button>

          {/* Secret Vault Pill */}
          <button
            type="button"
            data-testid="navbar-vault-btn"
            onClick={onOpenVault}
            className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-rosegold/30 bg-rosegold/10 text-[11px] font-mono font-medium text-burgundy dark:text-dusty hover:bg-rosegold/20 transition"
            title="Unlock My Portfolio — Secret Vault"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{vaultCount}/{vaultTotal}</span>
          </button>

          {/* Portfolio Passport Pill */}
          <button
            type="button"
            onClick={onOpenPassport}
            className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-rosegold/30 bg-ballet/40 dark:bg-burgundy/25 text-[11px] font-mono font-medium text-burgundy dark:text-dusty transition"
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
            className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-rosegold/30 bg-rosegold/10 text-[11px] font-medium text-burgundy dark:text-dusty transition"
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-rosegold/35 bg-ballet/45 dark:bg-burgundy/30 text-burgundy dark:text-ivory text-xs font-medium hover:border-rosegold transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Admin</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-rosegold/25 text-[11px] font-mono opacity-75 hover:opacity-100"
            aria-label="Command Palette (Ctrl+K)"
          >
            <Command className="w-3 h-3" />K
          </button>

          {/* Lang */}
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2 py-1.5 rounded-full border border-rosegold/25 text-[11px] font-mono font-semibold hover:border-rosegold"
            aria-label="Toggle language"
          >
            {lang.toUpperCase()}
          </button>

          {/* 3-Theme Luxury Selector */}
          <div
            data-testid="theme-selector"
            role="group"
            aria-label={lang === 'fr' ? 'Ambiance visuelle' : 'Visual theme'}
            className="inline-flex items-center gap-1 p-1 rounded-full border"
            style={{
              backgroundColor: 'var(--lux-surface-soft)',
              borderColor: 'var(--lux-border)',
            }}
          >
            {([
              { id: 'ballet', label: 'Ballet Rose', swatch: '#F4DCE3', ring: '#B76E79' },
              { id: 'burgundy', label: 'Burgundy Elegance', swatch: '#79394D', ring: '#C9A87C' },
              { id: 'midnight', label: 'Midnight Muse', swatch: '#21161E', ring: '#D9939E' },
            ] as const).map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`theme-${item.id}`}
                  onClick={() => onSelectTheme(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={active}
                  className={`w-5 h-5 rounded-full transition-all flex items-center justify-center ${
                    active ? 'scale-110 ring-2 ring-offset-1' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: item.swatch,
                    border: '1px solid rgba(183,110,121,0.45)',
                    boxShadow: active ? `0 0 0 2px ${item.ring}` : undefined,
                  }}
                >
                  {active && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: item.id === 'ballet' ? '#79394D' : '#FFF8F5' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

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
