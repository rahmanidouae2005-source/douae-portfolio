import React from 'react';
import {
  ArrowDownRight,
  Award,
  Download,
  Mail,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, Theme } from '../data/types';
import { HeroCanvas } from './HeroCanvas';

interface HeroProps {
  lang: Lang;
  theme: Theme;
  onOpenRecruiter: () => void;
  onOpenOffice?: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({
  lang,
  theme,
  onOpenRecruiter,
  onOpenOffice,
}) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const settings = data.siteSettings;
  const baseUrl = import.meta.env.BASE_URL;
  const animOn = settings.enableAnimations !== false;

  const handleOpenCreative = () => {
    const el = document.getElementById('creative-space');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onOpenOffice?.();
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 border-b"
      style={{
        backgroundColor: 'var(--lux-bg-alt)',
        borderColor: 'var(--lux-border)',
      }}
    >
      <div className="absolute inset-0 pointer-events-none opacity-45">
        <HeroCanvas theme={theme} animationsEnabled={animOn} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column — Editorial Identity */}
          <div className="lg:col-span-7 space-y-6">
            <div
              className="dr-hero-fade inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-mono tabular-nums"
              style={{ color: 'var(--lux-primary-deep)', '--dr-d': '0ms' } as React.CSSProperties}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--lux-primary)' }}
                aria-hidden="true"
              />
              <span className="dark:text-ballet">
                {lang === 'fr'
                  ? 'Stage PFE · 4 mois · Dès le 1er février 2027'
                  : 'Final-year internship (PFE) · 4 months · From Feb 1, 2027'}
              </span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="tracking-wide" style={{ color: 'var(--lux-primary)' }}>
                Where Finance Meets Intelligence
              </span>
            </div>

            <div className="space-y-3">
              <h1
                className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-medium leading-[1.02] tracking-tight"
                style={{ color: 'var(--lux-ink)' }}
              >
                <span className="dr-line">
                  <span className="dr-line-inner" style={{ '--dr-i': 0 } as React.CSSProperties}>
                    {PROFILE.name}
                  </span>
                </span>
              </h1>
              <p
                className="font-display text-2xl sm:text-[1.75rem] font-normal leading-snug"
                style={{ color: 'var(--lux-primary)' }}
              >
                <span className="dr-line">
                  <span className="dr-line-inner" style={{ '--dr-i': 1 } as React.CSSProperties}>
                    {lang === 'fr'
                      ? 'Where Finance Meets Intelligence — Ingénierie financière, analyse quantitative & gestion des risques'
                      : 'Where Finance Meets Intelligence — Financial engineering, quantitative analysis & risk management'}
                  </span>
                </span>
              </p>
            </div>

            <p
              className="dr-hero-fade text-base leading-relaxed max-w-xl"
              style={{ color: 'var(--lux-ink-muted)', '--dr-d': '300ms' } as React.CSSProperties}
            >
              {lang === 'fr'
                ? 'Élève-ingénieure en 5e année de Génie Financier (option Actuariat & Finance) à l’EMSI Tanger, je relie expertise financière et transformation digitale : modélisation financière, analyse quantitative des risques, contrôle interne et automatisation sous Python et R — illustrés par mon stage à Tanger Med Special Agency (TMSA) et mon étude d’événement sur l’IPO de Cash Plus (12 institutions financières cotées).'
                : 'Final-year Financial Engineering student (Actuarial Science & Finance) at EMSI Tangier, bridging financial expertise and digital transformation across corporate finance, quantitative risk analysis, internal control, and automation in Python and R — grounded in my internship at Tanger Med Special Agency (TMSA) and my Cash Plus IPO event study across 12 listed financial institutions.'}
            </p>

            {/* Signature Manifesto Quote */}
            <blockquote
              className="dr-hero-fade pl-4 border-l-2 max-w-xl font-display italic text-lg sm:text-[1.2rem] leading-snug"
              style={{
                borderColor: 'var(--lux-champagne)',
                color: 'var(--lux-ink)',
                '--dr-d': '400ms',
              } as React.CSSProperties}
              data-testid="hero-signature-quote"
            >
              {lang === 'fr'
                ? '« La finance est mon socle. La donnée est mon langage. La technologie est mon terrain d’expression. »'
                : '“Finance is my foundation. Data is my language. Technology is my playground.”'}
            </blockquote>

            {/* Verifiable Distinction — ruled editorial note */}
            <div
              className="dr-hero-fade flex items-start gap-3 pt-4 border-t text-sm max-w-xl"
              style={{
                borderColor: 'var(--lux-border)',
                color: 'var(--lux-ink)',
                '--dr-d': '480ms',
              } as React.CSSProperties}
            >
              <Award
                className="w-4 h-4 mt-0.5 shrink-0"
                strokeWidth={1.75}
                style={{ color: 'var(--lux-primary)' }}
                aria-hidden="true"
              />
              <span>
                {lang === 'fr'
                  ? '3e place — Olympiades Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Atlantic Re)'
                  : '3rd Place — Forum Assur’Carrière 2026 Olympiad (Moroccan Insurance Federation · Atlantic Re)'}
              </span>
            </div>

            {/* Clear Primary + Secondary CTA hierarchy */}
            <div className="dr-hero-fade flex flex-wrap items-center gap-3 pt-2" style={{ '--dr-d': '560ms' } as React.CSSProperties}>
              <a
                href="#projects"
                data-testid="hero-projects-cta"
                className="btn-luxury-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
              >
                {lang === 'fr' ? 'Voir mes projets' : 'View my projects'}
                <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={baseUrl + 'CV_Douae_RAHMANI.pdf'}
                download="CV_Douae_RAHMANI.pdf"
                data-testid="hero-cv-cta"
                className="btn-luxury-outline inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                {lang === 'fr' ? 'Télécharger mon CV' : 'Download Resume'}
              </a>

              <a
                href="#contact"
                data-testid="hero-contact-cta"
                className="btn-luxury-outline inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                <Mail className="w-4 h-4" strokeWidth={1.75} style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                {lang === 'fr' ? 'Contact' : 'Contact'}
              </a>

              <div className="flex items-center gap-4 sm:pl-1 text-sm">
                <button
                  type="button"
                  onClick={onOpenRecruiter}
                  data-testid="hero-recruiter-cta"
                  className="dr-underline font-medium underline underline-offset-4 decoration-1 transition-colors"
                  style={{ color: 'var(--lux-ink)' }}
                >
                  {lang === 'fr' ? 'Vue Recruteur' : 'Recruiter View'}
                </button>
                <span aria-hidden="true" style={{ color: 'var(--lux-border-strong)' }}>·</span>
                <button
                  type="button"
                  onClick={handleOpenCreative}
                  data-testid="discover-my-world-btn"
                  className="dr-underline font-medium underline underline-offset-4 decoration-1 transition-colors"
                  style={{ color: 'var(--lux-primary)' }}
                >
                  {lang === 'fr' ? 'Univers interactif' : 'Interactive Universe'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column — Archival Portrait Moment */} 
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <figure className="dr-hero-fade relative w-full max-w-[360px]" style={{ '--dr-d': '220ms' } as React.CSSProperties}>
              <div
                className="p-2 rounded-2xl border"
                style={{
                  borderColor: 'var(--lux-border-strong)',
                  backgroundColor: 'var(--lux-surface-solid)',
                  boxShadow: 'var(--lux-shadow)',
                }}
              >
                <div className="dr-portrait-frame rounded-lg overflow-hidden">
                  <picture>
                    <source srcSet={baseUrl + 'portrait-douae.webp'} type="image/webp" />
                    <img
                      src={baseUrl + 'portrait-douae.jpg'}
                      alt={lang === 'fr'
                        ? 'Portrait professionnel de Douae Rahmani, élève-ingénieure en génie financier à l’EMSI Tanger'
                        : 'Professional portrait of Douae Rahmani, financial engineering student at EMSI Tangier'}
                      width={480}
                      height={580}
                      fetchPriority="high"
                      className="w-full h-auto object-cover aspect-[4/5]"
                    />
                  </picture>
                </div>
              </div>
              <figcaption
                className="mt-3 flex items-center justify-between text-xs px-1"
                style={{ color: 'var(--lux-ink-muted)' }}
              >
                <span>EMSI Tanger</span>
                <span className="font-mono tabular-nums">
                  {lang === 'fr' ? '5e année · Actuariat & Finance' : '5th Year · Actuarial & Finance'}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Quiet Quantitative & Stack Editorial Ribbon */}
        <div
          className="dr-hero-fade mt-12 pt-5 border-t flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-xs"
          style={{ borderColor: 'var(--lux-border)', '--dr-d': '640ms' } as React.CSSProperties}
        >
          <a
            href="#skills"
            className="font-mono tracking-wider transition-colors"
            style={{ color: 'var(--lux-primary)' }}
          >
            {lang === 'fr' ? 'SOCLE TECHNIQUE & QUANTITATIF · 10 UNIVERS' : 'QUANTITATIVE & TECHNICAL STACK · 10 UNIVERSES'}
          </a>
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono tabular-nums"
            style={{ color: 'var(--lux-ink-muted)' }}
          >
            <span>Python <span className="opacity-65">(Pandas, NumPy)</span></span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>R</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>Excel <span className="opacity-65">(TCD, KPI)</span></span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>SPSS</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>Sage</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>SIMPL</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span style={{ color: 'var(--lux-primary-deep)' }}>CAR[-2,+2] +0,80 %</span>
          </div>
        </div>
      </div>
    </section>
  );
});
