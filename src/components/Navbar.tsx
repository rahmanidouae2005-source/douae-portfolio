import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Download,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Lang, Theme, ViewMode } from '../data/types';
import { DrMonogram } from './DrMonogram';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  theme: Theme;
  onSelectTheme: (t: Theme) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
}

const ScrollProgressBar: React.FC = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      el.style.transform = `scaleX(${pct / 100})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="h-[2px] w-full origin-left"
      style={{
        transform: 'scaleX(0)',
        background: 'linear-gradient(90deg, var(--lux-primary-deep), var(--lux-primary), var(--lux-champagne))',
      }}
    />
  );
};

export const Navbar: React.FC<NavbarProps> = React.memo(({
  lang,
  onToggleLang,
  theme,
  onSelectTheme,
  viewMode,
  onToggleViewMode,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const baseUrl = import.meta.env.BASE_URL;

  const navLinks = [
    { href: '#projects', label: lang === 'fr' ? 'Projets' : 'Projects' },
    { href: '#timeline', label: lang === 'fr' ? 'Parcours' : 'Experience' },
    { href: '#skills', label: lang === 'fr' ? 'Compétences' : 'Skills' },
    { href: '#lab', label: lang === 'fr' ? 'Lab Finance' : 'Finance Lab' },
    { href: '#creative-space', label: lang === 'fr' ? 'Univers 3D' : '3D Space' },
    { href: '#contact', label: 'Contact' },
  ];

  const isDark = theme === 'midnight';
  const recruiterLabel =
    viewMode === 'recruiter'
      ? lang === 'fr'
        ? 'Revenir au portfolio complet'
        : 'Return to full portfolio'
      : lang === 'fr'
        ? 'Ouvrir la vue synthèse recruteur'
        : 'Open recruiter summary view';

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-md border-b"
      style={{
        backgroundColor: 'var(--lux-surface)',
        borderColor: 'var(--lux-border)',
      }}
    >
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <a
          href="#top"
          onClick={() => {
            if (viewMode === 'recruiter') onToggleViewMode();
          }}
          className="flex items-center gap-2.5 shrink-0"
          aria-label="Douae Rahmani — Accueil"
        >
          <DrMonogram size={32} animated={false} />
          <div className="hidden sm:block leading-tight">
            <span className="font-display text-base font-semibold block" style={{ color: 'var(--lux-ink)' }}>
              Douae Rahmani
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: 'var(--lux-primary)' }}>
              {lang === 'fr' ? 'Génie Financier & Actuariat' : 'Financial Eng. & Actuarial'}
            </span>
          </div>
        </a>

        {/* Primary Professional Navigation */}
        {viewMode !== 'recruiter' && (
          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-1"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition hover:bg-ballet/40 dark:hover:bg-burgundy/30"
                style={{ color: 'var(--lux-ink)' }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
            download="CV_Douae_RAHMANI.pdf"
            aria-label={lang === 'fr' ? 'Télécharger le CV en PDF' : 'Download Resume PDF'}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition"
            style={{
              borderColor: 'var(--lux-border-strong)',
              color: 'var(--lux-primary-deep)',
              backgroundColor: 'var(--lux-surface-soft)',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>CV</span>
          </a>

          {/* Single Unified Recruiter View Toggle — ALWAYS has an accessible name */}
          <button
            type="button"
            data-testid="recruiter-mode-toggle"
            onClick={onToggleViewMode}
            aria-label={recruiterLabel}
            aria-pressed={viewMode === 'recruiter'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              viewMode === 'recruiter'
                ? 'border-deeprose bg-burgundy text-ivory'
                : 'border-ballet/80 dark:border-midnight-700 text-burgundy dark:text-ballet hover:border-deeprose'
            }`}
          >
            {viewMode === 'recruiter' ? (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'fr' ? 'Portfolio' : 'Portfolio'}</span>
              </>
            ) : (
              <>
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'fr' ? 'Recruteur' : 'Recruiter'}</span>
              </>
            )}
          </button>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'fr' ? 'Switch language to English' : 'Passer la langue en français'}
            className="min-w-[34px] min-h-[34px] px-2 py-1 rounded-full border text-xs font-mono font-semibold transition"
            style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
          >
            {lang.toUpperCase()}
          </button>

          {/* 2-Theme Accessible Switcher (Ballet Rose Light / Midnight Muse Dark) */}
          <div
            data-testid="theme-selector"
            role="group"
            aria-label={lang === 'fr' ? 'Choix du thème visuel' : 'Visual theme selector'}
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full border"
            style={{
              backgroundColor: 'var(--lux-surface-soft)',
              borderColor: 'var(--lux-border)',
            }}
          >
            <button
              type="button"
              data-testid="theme-ballet"
              onClick={() => onSelectTheme('ballet')}
              aria-label={lang === 'fr' ? 'Thème clair Ballet Rose' : 'Ballet Rose light theme'}
              aria-pressed={!isDark}
              className={`min-w-[30px] min-h-[30px] rounded-full inline-flex items-center justify-center transition ${
                !isDark ? 'bg-burgundy text-ivory shadow-sm' : 'text-ballet/80 hover:text-ivory'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="theme-midnight"
              onClick={() => onSelectTheme('midnight')}
              aria-label={lang === 'fr' ? 'Thème sombre Midnight Muse' : 'Midnight Muse dark theme'}
              aria-pressed={isDark}
              className={`min-w-[30px] min-h-[30px] rounded-full inline-flex items-center justify-center transition ${
                isDark ? 'bg-dusty text-midnight-950 shadow-sm' : 'text-burgundy/75 hover:text-burgundy'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          {viewMode !== 'recruiter' && (
            <button
              type="button"
              data-testid="mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? (lang === 'fr' ? 'Fermer le menu' : 'Close menu') : (lang === 'fr' ? 'Ouvrir le menu' : 'Open menu')}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden min-w-[34px] min-h-[34px] p-1.5 rounded-lg border inline-flex items-center justify-center"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              {mobileOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && viewMode !== 'recruiter' && (
        <nav
          id="mobile-nav-drawer"
          aria-label={lang === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}
          className="lg:hidden px-4 pb-4 pt-3 border-t space-y-2"
          style={{
            backgroundColor: 'var(--lux-surface-solid)',
            borderColor: 'var(--lux-border)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-xs font-medium text-center border"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                  color: 'var(--lux-ink)',
                }}
              >
                {l.label}
              </a>
            ))}
          </div>
          <a
            href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
            download="CV_Douae_RAHMANI.pdf"
            onClick={() => setMobileOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
          >
            <Download className="w-3.5 h-3.5" />
            {lang === 'fr' ? 'Télécharger le CV (PDF)' : 'Download Resume (PDF)'}
          </a>
        </nav>
      )}
    </header>
  );
});
