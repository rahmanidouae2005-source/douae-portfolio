import React from 'react';
import {
  ArrowDownRight,
  Award,
  Download,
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
              className="inline-flex items-center gap-2.5 text-sm font-mono tabular-nums"
              style={{ color: 'var(--lux-primary-deep)' }}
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
            </div>

            <div className="space-y-3">
              <h1
                className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-medium leading-[1.02] tracking-tight"
                style={{ color: 'var(--lux-ink)' }}
              >
                {PROFILE.name}
              </h1>
              <p
                className="font-display text-2xl sm:text-[1.75rem] font-normal leading-snug"
                style={{ color: 'var(--lux-primary)' }}
              >
                {lang === 'fr'
                  ? 'Ingénierie financière, actuariat et gestion des risques'
                  : 'Financial engineering, actuarial science and risk management'}
              </p>
            </div>

            <p
              className="text-base leading-relaxed max-w-xl"
              style={{ color: 'var(--lux-ink-muted)' }}
            >
              {lang === 'fr'
                ? 'Élève-ingénieure en dernière année à l’EMSI Tanger, je développe des modèles quantitatifs sous Python et des outils d’analyse financière. Mon parcours comprend un stage à Tanger Med Special Agency (TMSA) et une étude de l’impact de l’introduction en bourse de Cash Plus sur 12 institutions financières cotées.'
                : 'Final-year financial engineering student at EMSI Tangier. I build quantitative models in Python and financial reporting tools. My work includes an internship at Tanger Med Special Agency (TMSA) and an event study covering 12 listed financial institutions.'}
            </p>

            {/* Single verifiable distinction — ruled editorial note */}
            <div
              className="flex items-start gap-3 pt-4 border-t text-sm max-w-xl"
              style={{
                borderColor: 'var(--lux-border)',
                color: 'var(--lux-ink)',
              }}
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
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                data-testid="hero-projects-cta"
                className="btn-luxury-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
              >
                {lang === 'fr' ? 'Voir mes projets' : 'View my projects'}
                <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                download="CV_Douae_RAHMANI.pdf"
                data-testid="hero-cv-cta"
                className="btn-luxury-outline inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                {lang === 'fr' ? 'Télécharger mon CV' : 'Download Resume'}
              </a>

              <div className="flex items-center gap-4 sm:pl-2 text-sm">
                <button
                  type="button"
                  onClick={onOpenRecruiter}
                  data-testid="hero-recruiter-cta"
                  className="font-medium underline underline-offset-4 decoration-1 transition-colors"
                  style={{ color: 'var(--lux-ink)' }}
                >
                  {lang === 'fr' ? 'Vue Recruteur' : 'Recruiter View'}
                </button>
                <span aria-hidden="true" style={{ color: 'var(--lux-border-strong)' }}>·</span>
                <button
                  type="button"
                  onClick={handleOpenCreative}
                  data-testid="discover-my-world-btn"
                  className="font-medium underline underline-offset-4 decoration-1 transition-colors"
                  style={{ color: 'var(--lux-primary)' }}
                >
                  {lang === 'fr' ? 'Univers 3D' : '3D Space'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column — Archival Portrait Moment */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <figure className="relative w-full max-w-[360px]">
              <div
                className="p-2 rounded-2xl border"
                style={{
                  borderColor: 'var(--lux-border-strong)',
                  backgroundColor: 'var(--lux-surface-solid)',
                  boxShadow: 'var(--lux-shadow)',
                }}
              >
                <div className="rounded-lg overflow-hidden">
                  <picture>
                    <source srcSet={`${baseUrl}portrait-douae.webp`} type="image/webp" />
                    <img
                      src={`${baseUrl}portrait-douae.jpg`}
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
          className="mt-12 pt-5 border-t flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-xs"
          style={{ borderColor: 'var(--lux-border)' }}
        >
          <a
            href="#skills"
            className="font-mono tracking-wider transition-colors"
            style={{ color: 'var(--lux-primary)' }}
          >
            {lang === 'fr' ? 'SOCLE TECHNIQUE & QUANTITATIF' : 'QUANTITATIVE & TECHNICAL STACK'}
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
