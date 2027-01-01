import React, { useState } from 'react';
import { FileText, Globe, Menu, Sparkles, X } from 'lucide-react';
import { Lang, Theme } from '../../data/types';

interface NavbarV23Props {
  lang: Lang;
  theme: Theme;
  activeSection: string;
  onToggleLang: () => void;
  onCycleTheme: () => void;
  onOpenRecruiter: () => void;
  onOpenCv: () => void;
}

const NAV_ITEMS: { id: string; labelFr: string; labelEn: string }[] = [
  { id: 'chapter-01', labelFr: 'About Me', labelEn: 'About Me' },
  { id: 'chapter-02', labelFr: 'Expertise', labelEn: 'Expertise' },
  { id: 'chapter-03', labelFr: 'Selected Work', labelEn: 'Selected Work' },
  { id: 'chapter-04', labelFr: 'Financial Experience', labelEn: 'Financial Experience' },
  { id: 'contact', labelFr: 'Contact', labelEn: 'Contact' },
];

export const NavbarV23: React.FC<NavbarV23Props> = ({
  lang,
  theme,
  activeSection,
  onToggleLang,
  onCycleTheme,
  onOpenRecruiter,
  onOpenCv,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-pearl/85 border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#chapter-01"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy rounded-lg"
          aria-label="DR — Douae Rahmani — The Finance Edition"
        >
          <span className="w-8 h-8 rounded-full bg-burgundy text-pearl font-serif text-xs font-semibold flex items-center justify-center tracking-wider shadow-sm group-hover:scale-105 transition-transform">
            DR
          </span>
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="font-serif text-sm font-semibold text-ink tracking-wide">DOUAE RAHMANI</span>
            <span className="text-[9px] uppercase tracking-[0.22em] text-burgundy/80">The Finance Edition</span>
          </span>
        </a>

        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={'#' + item.id}
                className={
                  'px-3.5 py-2 rounded-full text-xs font-medium tracking-wide transition-colors ' +
                  (active
                    ? 'bg-burgundy/10 text-burgundy font-semibold'
                    : 'text-muted hover:text-ink hover:bg-ballet/40')
                }
              >
                {lang === 'fr' ? item.labelFr : item.labelEn}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-burgundy/30 bg-ivory text-burgundy hover:bg-burgundy hover:text-pearl transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CV</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecruiter}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-line bg-white/80 text-ink hover:border-burgundy/40 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-champagne" />
            <span>{lang === 'fr' ? 'Recruteur 30 s' : '30s Recruiter'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-mono border border-line bg-white/75 text-ink hover:border-burgundy/40 transition-colors"
            aria-label={lang === 'fr' ? 'FR — Switch to English' : 'EN — Passer en français'}
          >
            <Globe className="w-3 h-3 text-burgundy" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full text-[11px] border border-line bg-white/75 text-muted hover:text-ink transition-colors"
            aria-label={lang === 'fr' ? 'Changer d’ambiance' : 'Switch palette'}
            title={theme}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-burgundy via-rose-400 to-amber-200" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-line bg-white/80 text-ink"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-pearl/95 backdrop-blur-xl px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={'#' + item.id}
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-ballet/50"
            >
              {lang === 'fr' ? item.labelFr : item.labelEn}
            </a>
          ))}
          <div className="pt-2 border-t border-line flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRecruiter();
              }}
              className="flex-1 btn-secondary text-xs py-2 justify-center"
            >
              {lang === 'fr' ? 'Mode Recruteur 30 s' : '30s Recruiter Mode'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
