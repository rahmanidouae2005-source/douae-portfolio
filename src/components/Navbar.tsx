import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Download,
  Menu,
  Moon,
  CandlestickChart,
  TerminalSquare,
  Sun,
  X,
} from 'lucide-react';
import { Lang, Theme, ViewMode } from '../data/types';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  theme: Theme;
  onSelectTheme: (t: Theme, origin?: { x: number; y: number }) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  onOpenTerminal?: () => void;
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
        backgroundColor: 'var(--lux-primary-deep)',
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
  onOpenTerminal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    if (viewMode === 'recruiter' || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const ids = ['projects', 'timeline', 'skills', 'lab', 'creative-space', 'contact'];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection('#' + visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [viewMode]);
  const baseUrl = import.meta.env.BASE_URL;

  const navLinks = [
    { href: '#projects', label: lang === 'fr' ? 'Projets' : 'Projects' },
    { href: '#timeline', label: lang === 'fr' ? 'Parcours' : 'Experience' },
    { href: '#skills', label: lang === 'fr' ? 'Compétences' : 'Skills' },
    { href: '#lab', label: lang === 'fr' ? 'Lab Finance' : 'Finance Lab' },
    { href: '#creative-space', label: lang === 'fr' ? 'Univers 3D' : '3D Space' },
    { href: '#contact', label: 'Contact' },
  ];

  const isDark = theme === 'midnight' || theme === 'closing';
  const isClosing = theme === 'closing';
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
      className="fixed top-0 inset-x-0 z-50 border-b"
      style={{
        backgroundColor: 'var(--lux-surface-solid)',
        borderColor: 'var(--lux-border)',
      }}
    >
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#top"
          onClick={() => {
            if (viewMode === 'recruiter') onToggleViewMode();
          }}
          className="flex items-center gap-3 shrink-0"
          aria-label="Douae Rahmani — Accueil"
        >
          <span className="dr-logo-script" aria-hidden="true">DR</span>
        </a>

        {/* Primary Professional Navigation */}
        {viewMode !== 'recruiter' && (
          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-1 dr-mast-nav"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative px-3 py-1.5 rounded-lg text-sm transition-colors hover:bg-ballet/30 dark:hover:bg-burgundy/25${isActive ? '' : ' dr-nav-link'}`}
                  style={{
                    color: isActive ? 'var(--lux-primary-deep)' : 'var(--lux-ink)',
                    fontWeight: isActive ? 500 : 400,
                    backgroundColor: isActive ? 'var(--lux-surface-soft)' : 'transparent',
                  }}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-[1.5px] rounded-full"
                      style={{ backgroundColor: 'var(--lux-primary-deep)' }}
                    />
                  )}
                </a>
              );
            })}
          </nav>
        )}

        {/* Right Utility Controls — unified rounded-lg radius */}
        <div className="flex items-center gap-2">
          <a
            href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
            download="CV_Douae_RAHMANI.pdf"
            aria-label={lang === 'fr' ? 'Télécharger le CV en PDF' : 'Download Resume PDF'}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
            style={{
              borderColor: 'var(--lux-border-strong)',
              color: 'var(--lux-ink)',
              backgroundColor: 'var(--lux-surface-solid)',
            }}
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.75} style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
            <span>CV</span>
          </a>

          {/* Single Unified Recruiter View Toggle */}
          <button
            type="button"
            data-testid="recruiter-mode-toggle"
            onClick={onToggleViewMode}
            aria-label={recruiterLabel}
            aria-pressed={viewMode === 'recruiter'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              viewMode === 'recruiter'
                ? 'border-burgundy bg-burgundy text-ivory'
                : 'border-[var(--lux-border-strong)] text-[var(--lux-ink)] hover:border-deeprose'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">
              {viewMode === 'recruiter' ? 'Portfolio' : lang === 'fr' ? 'Recruteur' : 'Recruiter'}
            </span>
          </button>

          {onOpenTerminal && (
            <button
              type="button"
              onClick={onOpenTerminal}
              className="dr-term-launcher"
              data-testid="terminal-launcher"
              aria-label={lang === 'fr' ? 'Ouvrir le terminal de commande (Ctrl+Maj+T)' : 'Open the command terminal (Ctrl+Shift+T)'}
              title="Ctrl+Shift+T"
            >
              <TerminalSquare className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden xl:inline">Terminal</span>
            </button>
          )}

          {/* Language switch — FR / EN, as in the inspiration interface */}
          <div className="dr-lang" role="group" aria-label={lang === 'fr' ? 'Langue' : 'Language'}>
            <button
              type="button"
              onClick={() => { if (lang !== 'fr') onToggleLang(); }}
              aria-pressed={lang === 'fr'}
              aria-label="Français"
              className={lang === 'fr' ? 'chosen' : ''}
            >
              FR
            </button>
            <i aria-hidden="true">/</i>
            <button
              type="button"
              onClick={() => { if (lang !== 'en') onToggleLang(); }}
              aria-pressed={lang === 'en'}
              aria-label="English"
              className={lang === 'en' ? 'chosen' : ''}
            >
              EN
            </button>
          </div>

          {/* 2-Theme Accessible Switcher */}
          <div
            data-testid="theme-selector"
            role="group"
            aria-label={lang === 'fr' ? 'Choix du thème visuel' : 'Visual theme selector'}
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border"
            style={{
              backgroundColor: 'var(--lux-surface-soft)',
              borderColor: 'var(--lux-border)',
            }}
          >
            <button
              type="button"
              data-testid="theme-ballet"
              onClick={(e) => onSelectTheme('ballet', { x: e.clientX, y: e.clientY })}
              aria-label={lang === 'fr' ? 'Thème clair Ballet Rose' : 'Ballet Rose light theme'}
              aria-pressed={theme === 'ballet' || theme === 'burgundy'}
              className={`min-w-[28px] min-h-[28px] rounded-md inline-flex items-center justify-center transition-colors ${
                theme === 'ballet' || theme === 'burgundy' ? 'bg-burgundy text-ivory' : 'text-ballet/80 hover:text-ivory'
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="theme-midnight"
              onClick={(e) => onSelectTheme('midnight', { x: e.clientX, y: e.clientY })}
              aria-label={lang === 'fr' ? 'Thème sombre Midnight Muse' : 'Midnight Muse dark theme'}
              aria-pressed={theme === 'midnight'}
              className={`min-w-[28px] min-h-[28px] rounded-md inline-flex items-center justify-center transition-colors ${
                theme === 'midnight' ? 'bg-dusty text-midnight-950' : 'text-burgundy/75 hover:text-burgundy'
              }`}
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="theme-closing"
              onClick={(e) => onSelectTheme('closing', { x: e.clientX, y: e.clientY })}
              aria-label={lang === 'fr' ? 'Mode nuit de clôture (prune et or)' : 'Closing-night mode (plum and gold)'}
              aria-pressed={isClosing}
              title={lang === 'fr' ? 'Nuit de clôture' : 'Closing night'}
              className={`min-w-[28px] min-h-[28px] rounded-md inline-flex items-center justify-center transition-colors ${
                isClosing ? 'bg-champagne text-midnight-950' : isDark ? 'text-champagne/80 hover:text-champagne' : 'text-burgundy/75 hover:text-burgundy'
              }`}
            >
              <CandlestickChart className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {viewMode !== 'recruiter' && (
            <a href="#contact" className="dr-nav-contact hidden sm:inline-flex" data-testid="nav-contact">
              Contact
            </a>
          )}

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
              {mobileOpen ? <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" /> : <Menu className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && viewMode !== 'recruiter' && (
        <nav
          id="mobile-nav-drawer"
          aria-label={lang === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}
          className="lg:hidden px-6 pb-5 pt-4 border-t space-y-3"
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
                className="px-3 py-2.5 rounded-lg text-sm font-normal text-center border"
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
            className="btn-luxury-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            {lang === 'fr' ? 'Télécharger le CV (PDF)' : 'Download Resume (PDF)'}
          </a>
        </nav>
      )}
    </header>
  );
});
