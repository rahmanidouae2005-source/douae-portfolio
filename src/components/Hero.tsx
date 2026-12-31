import React from 'react';
import {
  Award,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { HeroEngraving } from './HeroEngraving';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface HeroProps {
  lang: Lang;
  onOpenRecruiter: () => void;
  onOpenOffice?: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({
  lang,
  onOpenRecruiter,
  onOpenOffice,
}) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const baseUrl = import.meta.env.BASE_URL;

  const handleOpenCreative = () => {
    const el = document.getElementById('creative-space');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onOpenOffice?.();
  };

  return (
    <section id="top" className="dr-intro relative overflow-hidden border-b">
      <div className="dr-intro-frame relative z-10">
        <div className="dr-intro-main">
          <div className="dr-intro-text">
            <p className="dr-availability dr-hero-fade" style={{ '--dr-d': '0ms' } as React.CSSProperties}>
              <span className="dr-availability-dot" aria-hidden="true" />
              <span>
                {lang === 'fr'
                  ? 'Disponible pour un stage PFE de 4 mois dès le 1er février 2027'
                  : 'Available for a 4-month final-year internship (PFE) from February 1, 2027'}
              </span>
            </p>

            <h1 className="dr-intro-title">
              <span className="dr-line">
                <span className="dr-line-inner" style={{ '--dr-i': 0 } as React.CSSProperties}>
                  Douae
                </span>
              </span>
              <span className="dr-line dr-line-script">
                <span className="dr-line-inner dr-surname" style={{ '--dr-i': 1 } as React.CSSProperties}>
                  Rahmani
                </span>
              </span>
            </h1>

            <p className="dr-intro-role dr-hero-fade" style={{ '--dr-d': '260ms' } as React.CSSProperties}>
              {lang === 'fr' ? (
                <>
                  Élève-ingénieure en <strong>génie financier</strong> à l’EMSI Tanger, spécialisée en actuariat et gestion des risques.
                </>
              ) : (
                <>
                  Final-year <strong>financial engineering</strong> student at EMSI Tangier, specializing in actuarial science and risk management.
                </>
              )}
            </p>

            <p
              className="dr-hero-fade dr-intro-summary"
              style={{ '--dr-d': '320ms' } as React.CSSProperties}
            >
              {lang === 'fr'
                ? 'En 5e année (option Actuariat & Finance), je relie expertise financière et transformation digitale : modélisation financière, analyse quantitative des risques, contrôle interne et automatisation sous Python et R — illustrés par mon stage à Tanger Med Special Agency (TMSA) et mon étude d’événement sur l’IPO de Cash Plus (12 institutions financières cotées).'
                : 'In my 5th year (Actuarial Science & Finance), I bridge financial expertise and digital transformation across financial modeling, quantitative risk analysis, internal control, and automation in Python and R — grounded in my internship at Tanger Med Special Agency (TMSA) and my Cash Plus IPO event study across 12 listed financial institutions.'}
            </p>

            <div className="dr-hero-fade dr-intro-actions" style={{ '--dr-d': '420ms' } as React.CSSProperties}>
              <a href="#projects" data-testid="hero-projects-cta" className="dr-pill dr-pill-primary">
                {lang === 'fr' ? 'Voir mes projets' : 'View my projects'}
              </a>
              <a
                href={baseUrl + 'CV_Douae_RAHMANI.pdf'}
                download="CV_Douae_RAHMANI.pdf"
                data-testid="hero-cv-cta"
                className="dr-pill dr-pill-secondary"
              >
                <Download className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                {lang === 'fr' ? 'Télécharger mon CV' : 'Download CV'}
              </a>
              <a href="#contact" data-testid="hero-contact-cta" className="dr-pill dr-pill-secondary">
                <Mail className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                Contact
              </a>
            </div>

            <blockquote
              className="dr-hero-fade dr-intro-quote"
              style={{ '--dr-d': '480ms' } as React.CSSProperties}
              data-testid="hero-signature-quote"
            >
              {lang === 'fr'
                ? '« La finance est mon socle. La donnée est mon langage. La technologie est mon terrain d’expression. »'
                : '“Finance is my foundation. Data is my language. Technology is my playground.”'}
            </blockquote>

            <p className="dr-hero-fade dr-intro-distinction" style={{ '--dr-d': '540ms' } as React.CSSProperties}>
              <Award className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {lang === 'fr'
                  ? '3e place — Olympiades Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Atlantic Re)'
                  : '3rd Place — Forum Assur’Carrière 2026 Olympiad (Moroccan Insurance Federation · Atlantic Re)'}
              </span>
            </p>
          </div>

          <div className="dr-portrait dr-hero-fade" style={{ '--dr-d': '180ms' } as React.CSSProperties}>
            <HeroEngraving
              photo={baseUrl + 'portrait-douae.webp'}
              label={lang === 'fr'
                ? 'Portrait de Douae Rahmani, élève-ingénieure en génie financier à l’EMSI Tanger'
                : 'Portrait of Douae Rahmani, financial engineering student at EMSI Tangier'}
            />
          </div>
        </div>

        <div className="dr-intro-base dr-hero-fade" style={{ '--dr-d': '620ms' } as React.CSSProperties}>
          <div className="dr-social">
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin aria-hidden="true" />
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github aria-hidden="true" />
            </a>
            <a href={`mailto:${PROFILE.email}`} aria-label="Email">
              <Mail aria-hidden="true" />
            </a>
            <span>
              <MapPin aria-hidden="true" />
              {lang === 'fr' ? 'Tanger, Maroc' : 'Tangier, Morocco'}
            </span>
          </div>
          <div className="dr-intro-base-actions">
            <button
              type="button"
              onClick={handleOpenCreative}
              data-testid="discover-my-world-btn"
              className="dr-underline dr-intro-world"
            >
              {lang === 'fr' ? 'Univers interactif' : 'Interactive Universe'}
            </button>
            <button
              type="button"
              onClick={onOpenRecruiter}
              data-testid="hero-recruiter-cta"
              className="dr-recruit"
            >
              {lang === 'fr' ? 'Vue recruteur' : 'Recruiter view'}
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});
