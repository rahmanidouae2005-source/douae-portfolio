import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, Download, Mail, Newspaper } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface HeroV23Props {
  lang: Lang;
  onOpenCv: () => void;
  onOpenJournal: () => void;
  hasPublishedJournal: boolean;
}

/**
 * Original DR Monogram Morph:
 * Draws a minimal editorial DR monogram whose baseline gracefully morphs
 * into a champagne-and-burgundy price curve. Static in prefers-reduced-motion.
 */
const MonogramPriceMorph: React.FC = () => {
  const [morphed, setMorphed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setMorphed(true);
      return;
    }
    const t = window.setTimeout(() => setMorphed(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-full border border-burgundy/20 bg-ivory/90 shadow-sm">
      <svg
        width="56"
        height="24"
        viewBox="0 0 84 32"
        fill="none"
        aria-hidden="true"
        className="overflow-visible"
      >
        {/* DR serif-inspired geometric monogram strokes */}
        <path
          d="M6 26 V6 H15 C22 6 25 10 25 16 C25 22 22 26 15 26 Z"
          stroke="#702D4B"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-700"
        />
        <path
          d="M31 26 V6 H40 C45 6 47 8.5 47 12.2 C47 15.8 44.5 18 40 18 H31 M39 18 L47 26"
          stroke="#B76E91"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-700"
        />
        {/* Morphing price curve emerging from the R stem */}
        <path
          d={
            morphed
              ? 'M49 24 L56 19 L62 21 L70 11 L78 6'
              : 'M49 24 L56 24 L62 24 L70 24 L78 24'
          }
          stroke="#C9A87C"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-1000 ease-out"
        />
        <circle
          cx="78"
          cy={morphed ? 6 : 24}
          r="2.6"
          fill="#702D4B"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-burgundy font-semibold">
        The Finance Edition
      </span>
    </div>
  );
};

export const HeroV23: React.FC<HeroV23Props> = ({
  lang,
  onOpenCv,
  onOpenJournal,
  hasPublishedJournal,
}) => {
  const { data } = usePortfolioStore();
  const profile = data.profile;

  const rotatingWords = lang === 'fr'
    ? ['engineered.', 'structured.', 'quantified.']
    : ['engineered.', 'structured.', 'quantified.'];
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setWordIdx((i) => (i + 1) % rotatingWords.length), 3400);
    return () => window.clearInterval(id);
  }, [rotatingWords.length]);

  return (
    <section
      id="chapter-01"
      className="relative overflow-hidden bg-gradient-to-b from-pearl via-pearl to-ivory/70 pt-10 pb-16 lg:pt-14 lg:pb-24 border-b border-line/60"
    >
      {/* Subtle ambient editorial blush — restrained, no excessive glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-ballet/35 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left editorial column */}
        <div className="lg:col-span-7 space-y-6">
          <MonogramPriceMorph />

          <div className="space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.24em] text-muted">
              {profile.name} · {lang === 'fr' ? 'EMSI Tanger' : 'EMSI Tangier'}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] tracking-tight text-ink">
              Intelligence,{' '}
              <span className="italic font-normal text-burgundy">elegantly</span>{' '}
              <span className="inline-block min-w-[6ch] italic font-normal text-burgundy/90">
                {rotatingWords[wordIdx]}
              </span>
            </h1>
          </div>

          <p className="text-base sm:text-lg text-ink/85 max-w-xl leading-relaxed font-normal">
            {lang === 'fr'
              ? 'Élève-ingénieure en 5e année de Génie Financier, option Actuariat & Finance. Modélisation actuarielle, gestion des risques et analyse financière quantitative.'
              : '5th-year Financial Engineering student, Actuarial Science & Finance track. Actuarial modeling, risk management, and quantitative financial analysis.'}
          </p>

          {/* Highlighted authentic distinction */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-ivory border border-champagne/50 text-xs text-ink shadow-xs">
            <Award className="w-4 h-4 text-burgundy shrink-0" />
            <span>
              <strong className="font-semibold text-burgundy">
                {lang === 'fr' ? '3e place — Forum Assur’Carrière 2026' : '3rd Place — Forum Assur’Carrière 2026'}
              </strong>{' '}
              <span className="text-muted">· FMA · Prix Atlantic Re</span>
            </span>
          </div>

          {/* Exactly 2 primary CTAs + immediate CV access */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#chapter-03"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burgundy text-pearl text-sm font-medium shadow-sm hover:bg-burgundy/90 transition-colors"
            >
              <span>{lang === 'fr' ? 'Explorer mes projets' : 'Explore Selected Work'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-burgundy/35 bg-white/85 text-burgundy text-sm font-medium hover:bg-ballet/35 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{lang === 'fr' ? 'Me contacter' : 'Contact Me'}</span>
            </a>
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-xs font-medium text-ink/80 hover:text-burgundy underline decoration-champagne underline-offset-4 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Accès immédiat au CV' : 'Immediate CV Access'}</span>
            </button>
          </div>

          {/* Subtle link to The DR Financial Times (Innovation 3) — hidden if 0 published */}
          {hasPublishedJournal && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-2 text-xs text-muted hover:text-burgundy transition-colors group"
              >
                <Newspaper className="w-3.5 h-3.5 text-champagne group-hover:text-burgundy" />
                <span className="font-serif italic text-sm text-ink/85 group-hover:text-burgundy">
                  The DR Financial Times
                </span>
                <span className="text-[11px] text-muted">
                  — {lang === 'fr' ? 'Lire les dernières brèves vérifiées' : 'Read verified briefs'} →
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Right portrait column — approved frameless cutout portrait on light pearly canvas */}
        <div className="lg:col-span-5 relative flex items-end justify-center lg:justify-end">
          <div className="relative w-full max-w-[390px] sm:max-w-[430px] mx-auto">
            {/* Soft champagne-pearl halo behind silhouette */}
            <div
              aria-hidden="true"
              className="absolute inset-x-8 top-10 bottom-8 rounded-full bg-gradient-to-b from-ballet/50 via-ivory/60 to-transparent blur-2xl"
            />

            <picture className="relative block z-10">
              <source srcSet={`${import.meta.env.BASE_URL}portrait-douae-cutout-v23.avif`} type="image/avif" />
              <source srcSet={`${import.meta.env.BASE_URL}portrait-douae-cutout-v23.webp`} type="image/webp" />
              <img
                src={`${import.meta.env.BASE_URL}portrait-douae-cutout.png`}
                alt="Douae Rahmani — Élève-ingénieure en Génie Financier, Actuariat et Finance"
                width={520}
                height={640}
                fetchPriority="high"
                className="relative z-10 w-full h-auto object-contain select-none"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
                }}
              />
            </picture>

            {/* Two minimal floating editorial pills placed clear of face & silhouette */}
            <div className="hidden sm:flex items-center gap-2 absolute -left-4 top-14 z-20 px-3.5 py-2 rounded-full bg-white/90 backdrop-blur-md border border-line shadow-sm">
              <span className="w-2 h-2 rounded-full bg-burgundy" />
              <span className="text-[11px] font-medium text-ink">
                {lang === 'fr' ? 'Actuariat & Finance' : 'Actuarial & Finance'}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 absolute -right-2 bottom-14 z-20 px-3.5 py-2 rounded-full bg-ivory/95 backdrop-blur-md border border-champagne/60 shadow-sm">
              <span className="text-[11px] font-mono font-medium text-burgundy">
                {lang === 'fr' ? 'Stage PFE · Fév. 2027' : 'PFE Internship · Feb 2027'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
