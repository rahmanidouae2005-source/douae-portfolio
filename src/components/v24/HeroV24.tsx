import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, Download, Newspaper, Play } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface HeroV24Props {
  lang: Lang;
  onOpenCv: () => void;
  onOpenStory: () => void;
  onReplayIntro: () => void;
  onOpenJournal: () => void;
  hasPublishedJournal: boolean;
}

type MonogramMode = 'monogram' | 'curve' | 'frontier';

export const HeroV24: React.FC<HeroV24Props> = ({
  lang,
  onOpenCv,
  onOpenStory,
  onReplayIntro,
  onOpenJournal,
  hasPublishedJournal,
}) => {
  const { data } = usePortfolioStore();
  const profile = data.profile;

  const [monoMode, setMonoMode] = useState<MonogramMode>('curve');
  const [monoClicks, setMonoClicks] = useState(0);
  const [identityTab, setIdentityTab] = useState<0 | 1 | 2>(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setReducedMotion(Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  }, []);

  const cycleMonogram = () => {
    setMonoMode((m) => (m === 'monogram' ? 'curve' : m === 'curve' ? 'frontier' : 'monogram'));
    setMonoClicks((c) => c + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: Number((nx * 10).toFixed(1)), y: Number((ny * 8).toFixed(1)) });
  };

  const identitySnippets = [
    {
      labelFr: 'Actuariat & Finance',
      labelEn: 'Actuarial & Finance',
      textFr:
        'Élève-ingénieure en 5e année de Génie Financier (EMSI Tanger). Modélisation actuarielle, gestion des risques et analyse financière quantitative.',
      textEn:
        '5th-year Financial Engineering student (EMSI Tangier). Actuarial modeling, risk management, and quantitative financial analysis.',
    },
    {
      labelFr: '3e place Assur’Carrière 2026',
      labelEn: '3rd Place Assur’Carrière 2026',
      textFr:
        'Lauréate de la 3e place aux Olympiades du Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Prix Atlantic Re, Casablanca).',
      textEn:
        'Earned 3rd place at the Forum Assur’Carrière 2026 Olympiads (Moroccan Insurance Federation · Atlantic Re Prize, Casablanca).',
    },
    {
      labelFr: 'Stage PFE · Fév. 2027',
      labelEn: 'PFE Internship · Feb 2027',
      textFr:
        'Disponible dès le 1er février 2027 pour un stage PFE de 4 mois en actuariat, ingénierie financière, gestion des risques ou data finance.',
      textEn:
        'Available from February 1, 2027 for a 4-month PFE internship in actuarial science, financial engineering, risk management, or data finance.',
    },
  ];

  const curvePath =
    monoMode === 'monogram'
      ? 'M49 24 L56 24 L62 24 L70 24 L78 24'
      : monoMode === 'curve'
        ? 'M49 24 L56 18 L62 21 L70 11 L78 6'
        : 'M49 25 Q58 8 78 6';

  const monoLabel =
    monoMode === 'monogram'
      ? 'DR Monogram'
      : monoMode === 'curve'
        ? lang === 'fr'
          ? 'Courbe de prix'
          : 'Price Curve'
        : lang === 'fr'
          ? 'Frontière efficiente'
          : 'Efficient Frontier';

  return (
    <section
      id="chapter-01"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative overflow-hidden bg-gradient-to-b from-pearl via-pearl to-ivory/75 pt-9 pb-14 lg:pt-12 lg:pb-20 border-b border-line/60"
    >
      {/* Subtle pearly ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[480px] h-[480px] rounded-full bg-ballet/35 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Interactive DR Monogram Morph */}
          <button
            type="button"
            onClick={cycleMonogram}
            className="inline-flex items-center gap-3 px-3.5 py-2 rounded-full border border-burgundy/25 bg-ivory/95 hover:border-burgundy shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
            title={lang === 'fr' ? 'Cliquer pour transformer le monogramme DR' : 'Click to morph the DR monogram'}
          >
            <svg width="56" height="24" viewBox="0 0 84 32" fill="none" aria-hidden="true" className="overflow-visible">
              <path
                d="M6 26 V6 H15 C22 6 25 10 25 16 C25 22 22 26 15 26 Z"
                stroke="#702D4B"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M31 26 V6 H40 C45 6 47 8.5 47 12.2 C47 15.8 44.5 18 40 18 H31 M39 18 L47 26"
                stroke="#B76E91"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={curvePath}
                stroke="#C9A87C"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-500"
              />
              <circle
                cx="78"
                cy={monoMode === 'monogram' ? 24 : 6}
                r="2.6"
                fill="#702D4B"
                className="transition-all duration-500"
              />
            </svg>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy font-semibold">
              {monoLabel} · {lang === 'fr' ? 'Cliquer' : 'Tap'}
            </span>
          </button>

          <div className="space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-[0.24em] text-muted">
              {profile.name} · {lang === 'fr' ? 'EMSI Tanger' : 'EMSI Tangier'}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.65rem] leading-[1.06] tracking-tight text-ink">
              Intelligence,{' '}
              <span className="italic font-normal text-burgundy">elegantly</span>{' '}
              <span className="italic font-normal text-burgundy/90">engineered.</span>
            </h1>
          </div>

          {/* Interactive Identity Reveal (immediate content, zero waiting) */}
          <div className="space-y-3 max-w-xl">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={lang === 'fr' ? 'Identité de Douae' : 'Douae identity highlights'}>
              {identitySnippets.map((item, idx) => {
                const active = identityTab === idx;
                return (
                  <button
                    key={item.labelEn}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setIdentityTab(idx as 0 | 1 | 2)}
                    className={
                      'px-3 py-1 rounded-full text-xs font-medium border transition-colors ' +
                      (active
                        ? 'bg-burgundy text-pearl border-burgundy'
                        : 'bg-ivory/90 text-burgundy border-burgundy/20 hover:border-burgundy/50')
                    }
                  >
                    {idx === 1 && <Award className="w-3 h-3 inline mr-1 -mt-0.5" />}
                    {lang === 'fr' ? item.labelFr : item.labelEn}
                  </button>
                );
              })}
            </div>
            <p className="text-base sm:text-[1.05rem] text-ink/85 leading-relaxed min-h-[3.2rem]">
              {lang === 'fr' ? identitySnippets[identityTab].textFr : identitySnippets[identityTab].textEn}
            </p>
          </div>

          {/* Primary CTAs: Mon histoire en 60s + Projets + Immediate CV */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenStory}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-burgundy text-pearl text-sm font-medium shadow-sm hover:bg-burgundy/90 transition-transform active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{lang === 'fr' ? 'Mon histoire en 60 secondes' : 'My Story in 60 Seconds'}</span>
            </button>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-[#D9B78C]/80 bg-white/85 text-burgundy text-xs font-semibold hover:bg-white transition-colors"
            >
              <span>{lang === 'fr' ? 'Revoir l’intro' : 'Replay intro'}</span>
            </button>
            <a
              href="#chapter-03"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-burgundy/35 bg-white/85 text-burgundy text-sm font-medium hover:bg-ballet/35 transition-colors"
            >
              <span>{lang === 'fr' ? 'Explorer mes projets' : 'Explore Projects'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full text-xs font-medium text-ink hover:text-burgundy underline decoration-champagne underline-offset-4 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'CV immédiat' : 'Immediate CV'}</span>
            </button>
          </div>

          {monoClicks >= 3 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B78C] bg-[#FFF8EE] px-3 py-1.5 font-mono text-[11px] text-burgundy shadow-sm">
              ✦ {lang === 'fr' ? 'Note actuarielle secrète débloquée : E[R] − ½σ²' : 'Hidden actuarial note unlocked: E[R] − ½σ²'}
            </span>
          )}

          {hasPublishedJournal && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-2 text-xs text-muted hover:text-burgundy transition-colors group"
              >
                <Newspaper className="w-3.5 h-3.5 text-burgundy" />
                <span className="font-serif italic text-sm text-ink group-hover:text-burgundy">
                  The DR Financial Times
                </span>
                <span className="text-[11px] text-muted">
                  — {lang === 'fr' ? '3e place Forum Assur’Carrière 2026' : '3rd Place Forum Assur’Carrière 2026'} →
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Right column: Reactive Financial Sculpture + Approved Cutout Portrait with subtle depth */}
        <div className="lg:col-span-5 relative flex items-end justify-center lg:justify-end">
          <div className="relative w-full max-w-[380px] sm:max-w-[420px] mx-auto">
            {/* Pointer-reactive Financial Sculpture (translucent geometric yield-curve + orbital rings) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 360"
              className="pointer-events-none absolute -inset-4 w-[calc(100%+2rem)] h-auto opacity-85"
              style={{
                transform: reducedMotion
                  ? undefined
                  : 'translate3d(' + (-tilt.x * 0.9) + 'px, ' + (-tilt.y * 0.9) + 'px, 0) rotate(' + (tilt.x * 0.35) + 'deg)',
                transition: 'transform 180ms ease-out',
              }}
            >
              <defs>
                <linearGradient id="drSculpt" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#C9A87C" stopOpacity="0.65" />
                  <stop offset="50%" stopColor="#B76E91" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#702D4B" stopOpacity="0.3" />
                </linearGradient>
              </defs>
              <circle cx="180" cy="180" r="142" stroke="url(#drSculpt)" strokeWidth="1.2" fill="none" strokeDasharray="4 6" />
              <ellipse cx="180" cy="185" rx="158" ry="62" stroke="url(#drSculpt)" strokeWidth="1.1" fill="none" transform="rotate(-18 180 185)" />
              <path
                d="M28 240 Q95 215 145 170 T260 115 T332 72"
                stroke="#C9A87C"
                strokeWidth="1.6"
                fill="none"
                strokeOpacity="0.6"
              />
              <circle cx="260" cy="115" r="4" fill="#702D4B" fillOpacity="0.7" />
              <circle cx="332" cy="72" r="3.5" fill="#C9A87C" />
            </svg>

            <picture
              className="relative block z-10"
              style={{
                transform: reducedMotion
                  ? undefined
                  : 'translate3d(' + (tilt.x * 0.35) + 'px, ' + (tilt.y * 0.25) + 'px, 0)',
                transition: 'transform 200ms ease-out',
              }}
            >
              <source srcSet={import.meta.env.BASE_URL + 'portrait-douae-cutout-v23.avif'} type="image/avif" />
              <source srcSet={import.meta.env.BASE_URL + 'portrait-douae-cutout-v23.webp'} type="image/webp" />
              <img
                src={import.meta.env.BASE_URL + 'portrait-douae-cutout.png'}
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
            <div className="hidden sm:flex items-center gap-2 absolute -left-4 top-12 z-20 px-3.5 py-2 rounded-full bg-white/90 backdrop-blur-md border border-line shadow-sm">
              <span className="w-2 h-2 rounded-full bg-burgundy" />
              <span className="text-[11px] font-medium text-ink">
                {lang === 'fr' ? '3e place Assur’Carrière 2026' : '3rd Place Assur’Carrière 2026'}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 absolute -right-2 bottom-12 z-20 px-3.5 py-2 rounded-full bg-ivory/95 backdrop-blur-md border border-champagne/60 shadow-sm">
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
