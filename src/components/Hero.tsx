import React from 'react';
import {
  ArrowDownRight,
  Award,
  Briefcase,
  Compass,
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
      className="relative overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-20"
    >
      <div className="absolute inset-0 pointer-events-none opacity-80">
        <HeroCanvas theme={theme} animationsEnabled={animOn} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column — Clear Professional Identity */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium border"
              style={{
                backgroundColor: 'var(--lux-surface)',
                borderColor: 'var(--lux-border-strong)',
                color: 'var(--lux-primary-deep)',
              }}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="dark:text-ivory">
                {lang === 'fr'
                  ? 'STAGE PFE · 4 MOIS · DÈS LE 1ER FÉVRIER 2027'
                  : 'FINAL-YEAR INTERNSHIP (PFE) · 4 MONTHS · FROM FEB 1, 2027'}
              </span>
            </div>

            <div className="space-y-2">
              <h1
                className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-semibold leading-[1.03] tracking-tight"
                style={{ color: 'var(--lux-ink)' }}
              >
                {PROFILE.name}
              </h1>
              <p
                className="font-display text-2xl sm:text-3xl font-medium"
                style={{ color: 'var(--lux-primary)' }}
              >
                {lang === 'fr'
                  ? 'Ingénierie financière, actuariat et gestion des risques'
                  : 'Financial engineering, actuarial science and risk management'}
              </p>
            </div>

            <p
              className="text-base sm:text-lg leading-relaxed max-w-2xl"
              style={{ color: 'var(--lux-ink-muted)' }}
            >
              {lang === 'fr'
                ? 'Élève-ingénieure en dernière année à l’EMSI Tanger, je développe des modèles quantitatifs sous Python et des outils d’analyse financière. Mon parcours comprend un stage à Tanger Med Special Agency (TMSA) et une étude de l’impact de l’introduction en bourse de Cash Plus sur 12 institutions financières cotées.'
                : 'Final-year financial engineering student at EMSI Tangier. I build quantitative models in Python and financial reporting tools. My work includes an internship at Tanger Med Special Agency (TMSA) and an event study covering 12 listed financial institutions.'}
            </p>

            {/* Single verifiable distinction */}
            <div className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--lux-ink)' }}>
              <Award className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--lux-primary)' }} />
              <span>
                {lang === 'fr'
                  ? '3e place — Olympiades Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Atlantic Re)'
                  : '3rd Place — Forum Assur’Carrière 2026 Olympiad (Moroccan Insurance Federation · Atlantic Re)'}
              </span>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                data-testid="hero-projects-cta"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white shadow-luxury-glow transition-transform hover:scale-[1.02] active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))',
                }}
              >
                {lang === 'fr' ? 'Voir mes projets' : 'View my projects'}
                <ArrowDownRight className="w-4 h-4" />
              </a>

              <a
                href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                download="CV_Douae_RAHMANI.pdf"
                data-testid="hero-cv-cta"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold border transition"
                style={{
                  backgroundColor: 'var(--lux-surface)',
                  borderColor: 'var(--lux-border-strong)',
                  color: 'var(--lux-ink)',
                }}
              >
                <Download className="w-4 h-4" style={{ color: 'var(--lux-primary)' }} />
                {lang === 'fr' ? 'Télécharger mon CV' : 'Download Resume'}
              </a>

              <button
                type="button"
                onClick={onOpenRecruiter}
                data-testid="hero-recruiter-cta"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium border transition"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                  color: 'var(--lux-ink)',
                }}
              >
                <Briefcase className="w-4 h-4" style={{ color: 'var(--lux-primary)' }} />
                {lang === 'fr' ? 'Vue Recruteur' : 'Recruiter View'}
              </button>

              <button
                type="button"
                onClick={handleOpenCreative}
                data-testid="discover-my-world-btn"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium underline underline-offset-4 transition"
                style={{ color: 'var(--lux-primary)' }}
              >
                <Compass className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Explorer l’univers 3D' : 'Explore 3D Space'}
              </button>
            </div>
          </div>

          {/* Right Column — Clean Portrait without redundant biography */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <figure className="relative w-full max-w-sm">
              <div
                className="rounded-3xl overflow-hidden border shadow-luxury-card"
                style={{
                  borderColor: 'var(--lux-border-strong)',
                  backgroundColor: 'var(--lux-surface-solid)',
                }}
              >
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
              <figcaption
                className="mt-3 text-center text-xs font-mono"
                style={{ color: 'var(--lux-ink-muted)' }}
              >
                EMSI Tanger · {lang === 'fr' ? '5e année Génie Financier — Actuariat & Finance' : '5th Year Financial Engineering — Actuarial & Finance'}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
});
