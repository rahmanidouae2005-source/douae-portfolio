import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowRight, Award, Compass, FileText, Play, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

const LivingSculpture3D = lazy(() =>
  import('../v20/LivingSculpture3D').then((m) => ({ default: m.LivingSculpture3D }))
);

interface HeroLivingSignatureV21Props {
  lang: Lang;
  onDiscoverWork: () => void;
  onExploreWorld: () => void;
  onOpenDynamicCv: () => void;
  onOpenStory: () => void;
}

type MorphStage = 'signature' | 'curves' | 'network' | 'sculpture';

const MORPH_STAGES: { id: MorphStage; num: string; labelFr: string; labelEn: string }[] = [
  { id: 'signature', num: '01', labelFr: 'Monogramme DR', labelEn: 'DR Monogram' },
  { id: 'curves', num: '02', labelFr: 'Courbes & Trajectoires', labelEn: 'Curves & Paths' },
  { id: 'network', num: '03', labelFr: 'Réseau de Données', labelEn: 'Data Network' },
  { id: 'sculpture', num: '04', labelFr: 'Sculpture 3D', labelEn: '3D Sculpture' },
];

export const HeroLivingSignatureV21: React.FC<HeroLivingSignatureV21Props> = ({
  lang,
  onDiscoverWork,
  onExploreWorld,
  onOpenDynamicCv,
  onOpenStory,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const baseUrl = import.meta.env.BASE_URL || '/';

  const [reducedMotion, setReducedMotion] = useState(false);
  const [stage, setStage] = useState<MorphStage>('curves');
  const [enable3D, setEnable3D] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      setStage('curves');
      return;
    }
    // Short, smooth cinematic auto-progression across SVG stages (never blocks WebGL/LCP)
    const seq: MorphStage[] = ['signature', 'curves', 'network'];
    let idx = 0;
    const t = window.setInterval(() => {
      if (enable3D) return;
      idx = (idx + 1) % seq.length;
      setStage(seq[idx]);
    }, 3400);
    return () => window.clearInterval(t);
  }, [enable3D]);

  const selectStage = (s: MorphStage) => {
    setStage(s);
    if (s === 'sculpture' && !reducedMotion) setEnable3D(true);
    else setEnable3D(false);
  };

  return (
    <section
      id="chapter-01"
      aria-label="01 — MEET DOUAE"
      className="relative overflow-hidden border-b border-[#E9B5CF]/45 bg-gradient-to-b from-[#FCF7FA] via-[#FAF5EF]/60 to-[#FCF7FA] dark:border-white/10 dark:from-[#241A25] dark:via-[#2C1C2D] dark:to-[#241A25]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        {/* Left: Editorial Identity + Authentic Portrait Medallion + 2 CTAs + CV */}
        <div className="space-y-6 lg:col-span-6">
          <div className="flex items-center gap-3.5">
            <img
              src={`${baseUrl}portrait-douae.webp`}
              alt="Douae Rahmani"
              width={64}
              height={64}
              fetchPriority="high"
              className="h-16 w-16 rounded-full border-2 border-[#C9A87C] object-cover object-top shadow-md"
            />
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#E9B5CF]">
                01 · MEET DOUAE · DR — THE FINANCIAL MUSE
              </p>
              <p className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">
                Douae Rahmani · {fr ? 'Génie Financier, Actuariat & Finance' : 'Financial Engineering, Actuarial & Finance'}
              </p>
            </div>
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.05] tracking-tight text-[#241A25] sm:text-5xl lg:text-[58px] dark:text-[#FCF7FA]">
            Turning numbers{' '}
            <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">into possibilities.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#3E2736] dark:text-[#F0E3EA]">
            {fr
              ? 'Élève-ingénieure en 5e année à l’EMSI Tanger (Actuariat & Finance). Je relie modélisation quantitative, gestion des risques et design analytique — disponible pour un stage PFE de 4 mois dès le 1er février 2027.'
              : '5th-year Financial Engineering student at EMSI Tangier (Actuarial Science & Finance). Bridging quantitative modeling, risk management, and analytical design — available for a 4-month PFE internship from Feb 1, 2027.'}
          </p>

          {/* Strongly Highlighted Authentic Distinction */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B76E91]/55 bg-[#F5DCE7]/75 px-4 py-2 text-xs font-semibold text-[#5C243E] dark:border-[#C9A87C]/50 dark:bg-[#3A2338] dark:text-[#FCF7FA]">
            <Award className="h-4 w-4 shrink-0 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
            <span>
              {fr
                ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
            </span>
          </div>

          {/* Exact 2 Primary CTAs + Direct CV & 60s Story */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onDiscoverWork}
              className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCF7FA] shadow-md transition hover:bg-[#5C243E] dark:bg-[#E9B5CF] dark:text-[#241A25]"
            >
              <span>DISCOVER MY WORK</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onExploreWorld}
              className="inline-flex items-center gap-2 rounded-full border border-[#702D4B]/55 bg-[#FCF7FA] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C243E] transition hover:bg-[#F5DCE7]/70 dark:border-[#E9B5CF]/60 dark:bg-white/5 dark:text-[#FCF7FA]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>EXPERIENCE MY WORLD</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-[#5C243E] dark:text-[#E9B5CF]">
            <button type="button" onClick={onOpenDynamicCv} className="inline-flex items-center gap-1.5 underline decoration-[#B76E91] underline-offset-4 hover:text-[#241A25] dark:hover:text-white">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fr ? 'CV Digital & PDF' : 'Digital CV & PDF'}</span>
            </button>
            <button type="button" onClick={onOpenStory} className="inline-flex items-center gap-1.5 underline decoration-[#B76E91] underline-offset-4 hover:text-[#241A25] dark:hover:text-white">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>My Story in Motion (60 s)</span>
            </button>
            <button type="button" onClick={() => setJourneyOpen(true)} className="underline decoration-[#B76E91] underline-offset-4 hover:text-[#241A25] dark:hover:text-white">
              {fr ? 'Parcours EMSI · TMSA · DRI · STM' : 'EMSI · TMSA · DRI · STM Path'}
            </button>
          </div>
        </div>

        {/* Right: Prominent THE LIVING SIGNATURE — DR Monogram Morphing into Curves, Network & 3D Sculpture */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-[32px] border border-[#E9B5CF]/65 bg-gradient-to-br from-[#241A25] via-[#341D30] to-[#1D1220] p-5 text-[#FCF7FA] shadow-[0_28px_80px_rgba(36,26,37,0.22)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E9B5CF]">
                <Sparkles className="h-3.5 w-3.5 text-[#C9A87C]" aria-hidden="true" />
                THE LIVING SIGNATURE · DR
              </span>
              <span className="font-mono text-[10px] text-[#F5DCE7]">
                {enable3D ? 'WebGL 3D Active' : reducedMotion ? 'Reduced Motion' : 'SVG Morph'}
              </span>
            </div>

            <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1B111E] sm:h-[340px]">
              {enable3D && !reducedMotion ? (
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[#F5DCE7]">
                      Loading 3D Signature Sculpture...
                    </div>
                  }
                >
                  <LivingSculpture3D mode="volatility-surface" volatility={18} expectedReturn={10} correlation={0.3} />
                </Suspense>
              ) : (
                <svg viewBox="0 0 520 340" className="h-full w-full" role="img" aria-label="Animated DR Living Signature transforming into financial curves and data network">
                  <defs>
                    <linearGradient id="drMuseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FCF7FA" />
                      <stop offset="45%" stopColor="#E9B5CF" />
                      <stop offset="100%" stopColor="#C9A87C" />
                    </linearGradient>
                    <radialGradient id="drPearlGlow" cx="50%" cy="48%" r="52%">
                      <stop offset="0%" stopColor="#B76E91" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#1B111E" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <rect width="520" height="340" fill="url(#drPearlGlow)" />

                  {/* Subtle architectural grid */}
                  {[70, 140, 210, 280].map((y) => (
                    <line key={y} x1="24" x2="496" y1={y} y2={y} stroke="#E9B5CF" strokeOpacity="0.08" strokeWidth="1" />
                  ))}

                  {/* Stage 1 & persistent architectural DR Monogram */}
                  <g
                    style={{
                      transition: reducedMotion ? 'none' : 'opacity 700ms ease, transform 700ms ease',
                      opacity: stage === 'signature' ? 1 : stage === 'curves' ? 0.55 : 0.3,
                      transformOrigin: '260px 170px',
                      transform: stage === 'signature' ? 'scale(1)' : 'scale(0.92)',
                    }}
                  >
                    <circle cx="260" cy="170" r="112" fill="none" stroke="#C9A87C" strokeWidth="1.2" strokeDasharray="4 6" opacity="0.65" />
                    {/* Sculptural D */}
                    <path
                      d="M 155 95 L 155 245 M 155 95 C 235 95, 255 130, 255 170 C 255 210, 235 245, 155 245"
                      fill="none"
                      stroke="url(#drMuseGrad)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    {/* Sculptural R */}
                    <path
                      d="M 278 95 L 278 245 M 278 95 C 345 95, 360 122, 360 146 C 360 172, 338 186, 278 186 M 316 184 L 368 245"
                      fill="none"
                      stroke="url(#drMuseGrad)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Stage 2: Financial Curves & Monte Carlo Trajectories emerging from DR */}
                  <g
                    style={{
                      transition: reducedMotion ? 'none' : 'opacity 700ms ease',
                      opacity: stage === 'curves' ? 1 : stage === 'network' ? 0.45 : 0.25,
                    }}
                  >
                    {[-2, -1, 0, 1, 2].map((k) => {
                      const d = `M 30 ${195 + k * 10} C 145 ${140 + k * 24}, 250 ${235 - k * 22}, 375 ${145 + k * 16} S 460 ${115 + k * 24}, 495 ${120 + k * 18}`;
                      return (
                        <path
                          key={k}
                          d={d}
                          fill="none"
                          stroke={k === 0 ? '#C9A87C' : '#E9B5CF'}
                          strokeWidth={k === 0 ? 2.6 : 1.3}
                          opacity={k === 0 ? 0.95 : 0.6}
                        />
                      );
                    })}
                  </g>

                  {/* Stage 3: Mathematical Data Network */}
                  <g
                    style={{
                      transition: reducedMotion ? 'none' : 'opacity 700ms ease',
                      opacity: stage === 'network' ? 1 : 0.22,
                    }}
                  >
                    {[
                      [85, 190, 190, 125],
                      [190, 125, 310, 150],
                      [310, 150, 425, 105],
                      [190, 125, 255, 235],
                      [255, 235, 385, 225],
                      [310, 150, 385, 225],
                      [85, 190, 255, 235],
                    ].map(([x1, y1, x2, y2], idx) => (
                      <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9A87C" strokeWidth="1.2" opacity="0.65" />
                    ))}
                    {[
                      { x: 85, y: 190, r: 6, label: 'CAPM' },
                      { x: 190, y: 125, r: 8, label: 'VaR' },
                      { x: 310, y: 150, r: 9, label: 'DR' },
                      { x: 425, y: 105, r: 7, label: 'GLM' },
                      { x: 255, y: 235, r: 7, label: 'DCF' },
                      { x: 385, y: 225, r: 6, label: 'MC' },
                    ].map((n) => (
                      <g key={n.label}>
                        <circle cx={n.x} cy={n.y} r={n.r} fill="#F5DCE7" stroke="#C9A87C" strokeWidth="1.8" />
                        <text x={n.x} y={n.y - 12} textAnchor="middle" fill="#FCF7FA" fontSize="9.5" fontFamily="monospace">
                          {n.label}
                        </text>
                      </g>
                    ))}
                  </g>
                </svg>
              )}
            </div>

            {/* Interactive Morph Stage Controls */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {MORPH_STAGES.map((s) => {
                const active = stage === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectStage(s.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                        : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                    }`}
                  >
                    <span className="block font-mono text-[9px] font-bold">{s.num}</span>
                    <span className="block truncate text-[11px] font-semibold">{fr ? s.labelFr : s.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Progressive Disclosure: Authentic Timeline Modal */}
      {journeyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/70 p-4 backdrop-blur-sm" onClick={() => setJourneyOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E9B5CF]/60 bg-[#FCF7FA] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                {fr ? 'Parcours & Expériences Authentiques' : 'Authentic Journey & Internships'}
              </h2>
              <button type="button" onClick={() => setJourneyOpen(false)} aria-label="Close timeline" className="rounded-full p-1.5 text-[#5C243E] hover:bg-[#F5DCE7] dark:text-[#F5DCE7]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              {data.timeline.filter((t) => t.status === 'published').map((step) => (
                <div key={step.id} className="rounded-2xl border border-[#E9B5CF]/60 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">
                      {step.title[lang]} — {step.organization[lang]}
                    </p>
                    <span className="font-mono text-[11px] font-semibold text-[#702D4B] dark:text-[#C9A87C]">{step.period[lang]}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3E2736] dark:text-[#F0E3EA]">{step.description[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
