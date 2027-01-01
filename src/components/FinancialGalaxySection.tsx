import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Eye,
  FileText,
  Home,
  Linkedin,
  Mail,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Lang } from '../data/types';
import { usePortfolioStore } from '../store/PortfolioStore';
import {
  GALAXY_WORLDS,
  GalaxyMode,
  GalaxyQuestState,
  GalaxyWorldId,
  TOTAL_TOUR_DURATION_SEC,
  completeWorldMission,
  computeQuestProgress,
  loadQuestState,
  recordWorldVisit,
  resetQuestState,
  saveQuestState,
} from '../engines/galaxyEngine';
import { MarketSimulationEngine, SIMULATED_ASSETS } from '../engines/marketEngine';
import { comparePortfolios, runStressTests } from '../engines/quantMath';
import {
  ACTUARIAL_DISCLAIMER_EN,
  ACTUARIAL_DISCLAIMER_FR,
  computeMutualisationCurve,
  computeSimplifiedPremium,
  simulateAggregateLoss,
} from '../engines/actuarialMath';

// Lazy-loaded Three.js 3D scene — NEVER loaded until visitor enters the Galaxy!
const Galaxy3DCanvas = lazy(() =>
  import('./Galaxy3DCanvas').then((m) => ({ default: m.Galaxy3DCanvas }))
);

interface FinancialGalaxySectionProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  onOpenDynamicCv: () => void;
}

export const FinancialGalaxySection: React.FC<FinancialGalaxySectionProps> = ({
  lang,
  onSelectProject,
  onOpenDynamicCv,
}) => {
  const fr = lang === 'fr';
  const { data, publishedProjects, publishedCertifications } = usePortfolioStore();
  const sectionRef = useRef<HTMLElement | null>(null);

  // Lazy-entry gate: do not load 3D galaxy until user opts in
  const [entered, setEntered] = useState(false);
  const [mode, setMode] = useState<GalaxyMode>('explore');
  const [activeWorld, setActiveWorld] = useState<GalaxyWorldId | null>(null);
  const [use2D, setUse2D] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Watch mode tour state (60-90s cinematic auto tour)
  const [tourPlaying, setTourPlaying] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  // THE DR GALAXY QUEST state (persisted in localStorage)
  const [quest, setQuest] = useState<GalaxyQuestState>(() => loadQuestState());
  const progress = useMemo(() => computeQuestProgress(quest), [quest]);

  // Mini interactive world states (real engines!)
  const marketEngRef = useRef<MarketSimulationEngine>(
    new MarketSimulationEngine({ seed: 18002027, scenarioId: 'bull' })
  );
  const [marketTick, setMarketTick] = useState(0);
  const [quantCorr, setQuantCorr] = useState(0.25);
  const [quantEqRet, setQuantEqRet] = useState(9.0);
  const [riskShieldLocked, setRiskShieldLocked] = useState(false);
  const [actPoolN, setActPoolN] = useState(200);
  const [actFreq, setActFreq] = useState(0.12);

  const updateQuest = useCallback((updater: (prev: GalaxyQuestState) => GalaxyQuestState) => {
    setQuest((prev) => {
      const next = updater(prev);
      saveQuestState(next);
      return next;
    });
  }, []);

  const enterGalaxy = (nextMode: GalaxyMode) => {
    setEntered(true);
    setMode(nextMode);
    if (nextMode === 'watch') {
      setTourIndex(0);
      setActiveWorld(GALAXY_WORLDS[0].id);
      setTourPlaying(true);
    } else {
      setTourPlaying(false);
    }
  };

  const selectWorld = useCallback(
    (id: GalaxyWorldId) => {
      setActiveWorld(id);
      updateQuest((q) => recordWorldVisit(q, id));
    },
    [updateQuest]
  );

  // Watch tour auto-advance timer
  useEffect(() => {
    if (!entered || mode !== 'watch' || !tourPlaying) return;
    const currentSpec = GALAXY_WORLDS[tourIndex] ?? GALAXY_WORLDS[0];
    const timer = window.setTimeout(() => {
      const nextIdx = (tourIndex + 1) % GALAXY_WORLDS.length;
      setTourIndex(nextIdx);
      setActiveWorld(GALAXY_WORLDS[nextIdx].id);
    }, currentSpec.tourDurationSec * 1000);
    return () => window.clearTimeout(timer);
  }, [entered, mode, tourPlaying, tourIndex]);

  // Escape key returns to galaxy overview
  useEffect(() => {
    if (!entered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeWorld) {
        setActiveWorld(null);
        setTourPlaying(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered, activeWorld]);

  const toggleFullscreen = () => {
    if (!sectionRef.current) return;
    if (!document.fullscreenElement) {
      sectionRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Real engine calculations for worlds
  const marketSnap = useMemo(() => marketEngRef.current.getPortfolioSnapshot(), [marketTick]);
  const marketAssets = useMemo(
    () =>
      SIMULATED_ASSETS.map((a) => {
        const h = marketEngRef.current.getPriceHistory(a.symbol);
        const last = h[h.length - 1] ?? a.basePrice;
        const prev = h.length > 1 ? h[h.length - 2] : a.basePrice;
        return { ...a, last, chgPct: prev > 0 ? ((last - prev) / prev) * 100 : 0 };
      }),
    [marketTick]
  );

  const quantPortfolios = useMemo(
    () =>
      comparePortfolios({
        expectedReturns: [quantEqRet / 100, 0.045, 0.03],
        volatilities: [0.17, 0.06, 0.01],
        corrEqBond: quantCorr,
        riskFreeRate: 0.03,
      }),
    [quantEqRet, quantCorr]
  );

  const riskStress = useMemo(
    () =>
      runStressTests({
        portfolioValueMad: 100_000,
        equityWeight: 0.6,
        bondWeight: 0.4,
        bondDurationYears: 6,
      }),
    []
  );

  const actMutual = useMemo(
    () =>
      computeMutualisationCurve({
        claimFrequencyLambda: actFreq,
        meanSeverityMad: 12_000,
        severityCv: 0.8,
        counts: [50, 200, 500, 1000, 2500],
      }),
    [actFreq]
  );
  const actPrem = useMemo(
    () =>
      computeSimplifiedPremium({
        claimFrequencyLambda: actFreq,
        meanSeverityMad: 12_000,
        safetyLoadingPct: 15,
        expenseRatioPct: 20,
      }),
    [actFreq]
  );
  const actAgg = useMemo(
    () =>
      simulateAggregateLoss({
        policyCount: actPoolN,
        claimFrequencyLambda: actFreq,
        meanSeverityMad: 12_000,
        severityCv: 0.8,
        simulations: 300,
        seed: 1800,
      }),
    [actPoolN, actFreq]
  );

  // Trigger Quant & Actuarial quest puzzles automatically when thresholds are met
  useEffect(() => {
    if (entered && activeWorld === 'quantitative' && quantCorr <= 0.05) {
      updateQuest((q) => completeWorldMission(q, 'quantitative'));
    }
  }, [entered, activeWorld, quantCorr, updateQuest]);

  useEffect(() => {
    if (entered && activeWorld === 'actuarial' && actPoolN >= 1000) {
      updateQuest((q) => completeWorldMission(q, 'actuarial'));
    }
  }, [entered, activeWorld, actPoolN, updateQuest]);

  const activeSpec = GALAXY_WORLDS.find((w) => w.id === activeWorld) ?? null;

  return (
    <section
      ref={sectionRef}
      id="galaxy"
      data-testid="financial-galaxy-section"
      aria-labelledby="galaxy-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 border-b border-champagne/30 dark:border-midnight-800"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-burgundy dark:text-champagne">
              DR — THE FINANCIAL GALAXY · AN ENTIRE FINANCIAL UNIVERSE. ONE TOUCH AWAY.
            </p>
            <h2 id="galaxy-heading" className="dr-section-title mt-1">
              {fr ? (
                <>
                  La Galaxie <em>Financière</em>
                </>
              ) : (
                <>
                  The Financial <em>Galaxy</em>
                </>
              )}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink/80 dark:text-pearl/80">
              {fr
                ? 'Six univers financiers en orbite autour du monogramme DR — navigation spatiale fluide en un clic en 3D WebGL ou en carte orbitale 2D, avec une quête d’exploration facultative.'
                : 'Six financial worlds orbiting the DR monogram — fluid one-touch spatial navigation in 3D WebGL or accessible 2D orbital view, plus an optional exploration quest.'}
            </p>
          </div>

          {/* 3 Experience Mode Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'watch' as GalaxyMode, icon: Eye, label: 'WATCH MY GALAXY' },
              { id: 'play' as GalaxyMode, icon: Play, label: 'PLAY MY GALAXY' },
              { id: 'explore' as GalaxyMode, icon: Compass, label: 'EXPLORE MY GALAXY' },
            ].map((m) => {
              const Icon = m.icon;
              const isAct = entered && mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`galaxy-mode-${m.id}`}
                  onClick={() => enterGalaxy(m.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono tracking-wider border transition ${
                    isAct
                      ? 'bg-burgundy text-ivory border-burgundy dark:bg-sigpink dark:text-midnight-950'
                      : 'bg-white/90 dark:bg-midnight-900 text-ink dark:text-pearl border-champagne/40 dark:border-midnight-700 hover:border-burgundy'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            LAZY GATEWAY (0 bytes of Three.js until visitor clicks!)
           ============================================================ */}
        {!entered ? (
          <div
            data-testid="galaxy-gateway"
            className="rounded-3xl dr-spatial-stage text-ivory p-6 sm:p-10 border border-champagne/40 space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-champagne/35 text-[11px] font-mono text-champagne">
                  {fr
                    ? `Chargement à la demande · 6 univers · Visite ${TOTAL_TOUR_DURATION_SEC}s · Alternative 2D incluse`
                    : `On-demand loading · 6 worlds · ${TOTAL_TOUR_DURATION_SEC}s tour · 2D fallback included`}
                </span>
                <h3 className="text-2xl sm:text-3xl font-display font-medium text-ivory">
                  {fr
                    ? 'Explorez 6 univers financiers en un seul toucher'
                    : 'Explore 6 financial worlds with a single touch'}
                </h3>
                <p className="text-sm text-pearl/85">
                  {fr
                    ? 'Market, Quantitative, Risk, Actuarial, Achievement et Future World — synchronisés en temps réel avec les données authentiques du portfolio.'
                    : 'Market, Quantitative, Risk, Actuarial, Achievement, and Future World — synced live with the portfolio’s authentic central data.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="launch-galaxy-btn"
                onClick={() => enterGalaxy('explore')}
                className="shrink-0 px-6 py-3 rounded-full bg-champagne text-[#201A22] font-semibold text-sm hover:bg-ballet transition shadow-lg"
              >
                {fr ? 'Ouvrir DR Financial Galaxy' : 'Launch DR Financial Galaxy'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {GALAXY_WORLDS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setEntered(true);
                    setMode('explore');
                    selectWorld(w.id);
                  }}
                  className="p-3 rounded-2xl dr-spatial-glass text-left hover:border-champagne/70 transition"
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mb-1.5"
                    style={{ backgroundColor: w.colorHex }}
                    aria-hidden="true"
                  />
                  <div className="text-xs font-semibold text-ivory">{w.nameFr}</div>
                  <div className="text-[10px] text-pearl/75 mt-0.5 line-clamp-2">
                    {fr ? w.taglineFr : w.taglineEn}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* ============================================================
             ACTIVE GALAXY STAGE (3D WebGL OR 2D Accessible Orbital Map)
             ============================================================ */
          <div
            data-testid="galaxy-active-stage"
            className="rounded-3xl dr-spatial-stage text-ivory border border-champagne/45 overflow-hidden"
          >
            {/* Top Cinema Control Bar: Play, Pause, Prev, Next, Home, 3D/2D, Fullscreen */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-champagne/20 bg-black/25">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="galaxy-home-btn"
                  onClick={() => {
                    setActiveWorld(null);
                    setTourPlaying(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono"
                >
                  <Home className="w-3.5 h-3.5" aria-hidden="true" />
                  {fr ? 'Accueil' : 'Home'}
                </button>

                <button
                  type="button"
                  aria-label={fr ? 'Univers précédent' : 'Previous world'}
                  onClick={() => {
                    const prev = (tourIndex - 1 + GALAXY_WORLDS.length) % GALAXY_WORLDS.length;
                    setTourIndex(prev);
                    selectWorld(GALAXY_WORLDS[prev].id);
                  }}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                >
                  <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="galaxy-play-pause"
                  aria-label={tourPlaying ? 'Pause' : 'Play'}
                  onClick={() => {
                    if (!tourPlaying) {
                      setMode('watch');
                      if (!activeWorld) setActiveWorld(GALAXY_WORLDS[tourIndex].id);
                      setTourPlaying(true);
                    } else {
                      setTourPlaying(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-champagne text-[#201A22] text-xs font-semibold"
                >
                  {tourPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {tourPlaying ? 'Pause' : fr ? 'Lecture' : 'Play'}
                </button>

                <button
                  type="button"
                  aria-label={fr ? 'Univers suivant' : 'Next world'}
                  onClick={() => {
                    const next = (tourIndex + 1) % GALAXY_WORLDS.length;
                    setTourIndex(next);
                    selectWorld(GALAXY_WORLDS[next].id);
                  }}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-champagne">
                  {fr ? 'Quête' : 'Quest'}: {progress.completedCount}/{progress.totalCount}
                </span>
                <button
                  type="button"
                  data-testid="galaxy-toggle-2d"
                  onClick={() => setUse2D((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15"
                >
                  {use2D ? '3D WebGL' : '2D Map'}
                </button>
                <button
                  type="button"
                  aria-label={fr ? 'Plein écran' : 'Fullscreen'}
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* 3D WebGL OR 2D Accessible Orbital Map */}
            <div className="p-4 sm:p-6">
              {!use2D ? (
                <Suspense
                  fallback={
                    <div className="h-[360px] flex items-center justify-center text-xs font-mono text-champagne">
                      {fr ? 'Initialisation de la galaxie 3D...' : 'Initializing 3D Galaxy...'}
                    </div>
                  }
                >
                  <Galaxy3DCanvas
                    activeWorldId={activeWorld}
                    completedWorlds={quest.completedWorlds}
                    paused={!tourPlaying && mode === 'watch'}
                    onSelectWorld={selectWorld}
                    onWebGlUnavailable={() => setUse2D(true)}
                  />
                </Suspense>
              ) : (
                <div
                  data-testid="galaxy-2d-fallback"
                  className="relative rounded-2xl dr-spatial-glass p-5 sm:p-8"
                >
                  <div className="flex flex-col items-center text-center mb-5">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F6E1E8] via-[#B76E91] to-[#702D4B] flex items-center justify-center font-display text-2xl text-ivory shadow-lg border border-champagne/60">
                      DR
                    </div>
                    <p className="text-[11px] font-mono text-champagne mt-2">
                      {fr ? 'Carte orbitale 2D accessible · Sélectionnez un univers' : 'Accessible 2D Orbital Map · Select any world'}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {GALAXY_WORLDS.map((w) => {
                      const done = quest.completedWorlds.includes(w.id);
                      const isSel = activeWorld === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          data-testid={`galaxy-world-btn-${w.id}`}
                          onClick={() => selectWorld(w.id)}
                          className={`p-4 rounded-2xl text-left border transition ${
                            isSel
                              ? 'bg-burgundy/40 border-champagne shadow-lg'
                              : 'bg-white/5 border-white/15 hover:border-champagne/60'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-ivory">{w.nameFr}</span>
                            {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />}
                          </div>
                          <p className="text-xs text-pearl/80 mt-1">{fr ? w.taglineFr : w.taglineEn}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick World Selector Pills (always keyboard accessible in both 3D & 2D) */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {GALAXY_WORLDS.map((w) => {
                  const isSel = activeWorld === w.id;
                  const done = quest.completedWorlds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      data-testid={`galaxy-pill-${w.id}`}
                      onClick={() => selectWorld(w.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border transition ${
                        isSel
                          ? 'bg-champagne text-[#201A22] border-champagne font-semibold'
                          : 'bg-white/5 text-ivory/90 border-white/15 hover:border-champagne/50'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: w.colorHex }} aria-hidden="true" />
                      {w.nameFr}
                      {done && <CheckCircle2 className="w-3 h-3 text-emerald-400" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {/* Watch Mode Caption Strip */}
              {mode === 'watch' && activeSpec && (
                <div className="mt-4 p-3 rounded-xl bg-black/35 border border-champagne/30 text-xs text-champagne text-center font-mono">
                  [{tourIndex + 1}/{GALAXY_WORLDS.length}] {fr ? activeSpec.tourCaptionFr : activeSpec.tourCaptionEn}
                </div>
              )}

              {/* ============================================================
                  ACTIVE WORLD INTERACTIVE PANEL (1-click return to galaxy)
                 ============================================================ */}
              {activeSpec && (
                <div
                  data-testid={`galaxy-panel-${activeSpec.id}`}
                  className="mt-5 rounded-2xl bg-[#1A131C]/90 border border-champagne/40 p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-widest text-champagne">
                        {activeSpec.nameFr} · {fr ? activeSpec.taglineFr : activeSpec.taglineEn}
                      </p>
                      <p className="text-xs text-pearl/80 mt-1">
                        <strong>{fr ? 'Mission Quête :' : 'Quest Mission:'}</strong>{' '}
                        {fr ? activeSpec.missionPromptFr : activeSpec.missionPromptEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="back-to-galaxy-btn"
                      onClick={() => {
                        setActiveWorld(null);
                        setTourPlaying(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono text-ivory"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      {fr ? 'Retour à la galaxie' : 'Back to Galaxy'}
                    </button>
                  </div>

                  {/* 1. MARKET WORLD */}
                  {activeSpec.id === 'market' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-champagne">
                          {fr ? 'Données simulées pédagogiques · Capital virtuel' : 'Pedagogical simulated data · Virtual equity'}:{' '}
                          <strong>{marketSnap.totalEquity.toLocaleString('fr-FR')} MAD</strong> (Cash {marketSnap.cash.toLocaleString('fr-FR')} MAD)
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            data-testid="galaxy-market-buy"
                            onClick={() => {
                              marketEngRef.current.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: 10 });
                              marketEngRef.current.advanceStep();
                              setMarketTick((t) => t + 1);
                              updateQuest((q) => completeWorldMission(q, 'market'));
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                          >
                            {fr ? 'Acheter 10 DRBK (Simulé)' : 'Buy 10 DRBK (Simulated)'}
                          </button>
                          <a
                            href="#exchange"
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-ivory text-xs"
                          >
                            {fr ? 'Ouvrir Spatial Exchange complet' : 'Open Full Spatial Exchange'}
                          </a>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                        {marketAssets.map((a) => (
                          <div key={a.symbol} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
                            <div className="font-bold text-ivory">{a.symbol}</div>
                            <div className="text-pearl/80">{a.last.toFixed(1)} MAD</div>
                            <div className={a.chgPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {a.chgPct >= 0 ? '+' : ''}{a.chgPct.toFixed(2)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. QUANTITATIVE WORLD */}
                  {activeSpec.id === 'quantitative' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 space-y-3 text-xs font-mono">
                        <label className="block">
                          <div className="flex justify-between mb-1">
                            <span>{fr ? 'Corrélation Actions/Oblig.' : 'Equity/Bond Correlation'}</span>
                            <span className="text-champagne">{quantCorr.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min={-0.5}
                            max={0.8}
                            step={0.05}
                            value={quantCorr}
                            onChange={(e) => setQuantCorr(Number(e.target.value))}
                            className="w-full accent-champagne"
                          />
                        </label>
                        <label className="block">
                          <div className="flex justify-between mb-1">
                            <span>{fr ? 'Rendement attendu Actions' : 'Expected Equity Return'}</span>
                            <span className="text-champagne">{quantEqRet.toFixed(1)}%</span>
                          </div>
                          <input
                            type="range"
                            min={5}
                            max={14}
                            step={0.5}
                            value={quantEqRet}
                            onChange={(e) => setQuantEqRet(Number(e.target.value))}
                            className="w-full accent-champagne"
                          />
                        </label>
                      </div>
                      <div className="md:col-span-7 grid grid-cols-3 gap-2.5 text-xs font-mono">
                        {quantPortfolios.map((p) => (
                          <div key={p.id} className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-champagne font-sans font-semibold">{fr ? p.nameFr : p.nameEn}</div>
                            <div className="mt-1">E[R]: {p.expectedReturnPct}%</div>
                            <div>σ: {p.volatilityPct}%</div>
                            <div>Sharpe: {p.sharpeRatio}</div>
                            <div className="text-rose-300">ES95: -{p.es95AnnualPct}%</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. RISK WORLD */}
                  {activeSpec.id === 'risk' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-6 grid grid-cols-2 gap-2.5 text-xs font-mono">
                        {riskStress.map((s) => (
                          <div key={s.id} className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-ivory font-sans font-medium">{fr ? s.labelFr : s.labelEn}</div>
                            <div className="text-rose-300 font-bold mt-1">
                              {s.portfolioImpactPct}% ({s.impactMad.toLocaleString('fr-FR')} MAD)
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="lg:col-span-6 p-4 rounded-xl bg-white/5 border border-champagne/30 space-y-2.5 text-xs">
                        <div className="font-mono text-champagne uppercase">
                          {fr ? 'Mission Contrôle Interne · Dossier fictif #BC-884' : 'Internal Control Mission · Fictitious File #PO-884'}
                        </div>
                        <p className="text-pearl/85">
                          {fr
                            ? 'Bon de commande de 485 000 MAD signé par un seul opérateur alors que la politique interne impose une double signature au-delà de 250 000 MAD.'
                            : '485,000 MAD Purchase Order signed by a single operator while internal policy requires dual approval above 250,000 MAD.'}
                        </p>
                        <button
                          type="button"
                          data-testid="galaxy-risk-lock"
                          onClick={() => {
                            setRiskShieldLocked(true);
                            updateQuest((q) => completeWorldMission(q, 'risk'));
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-champagne text-[#201A22] font-semibold"
                        >
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          {riskShieldLocked
                            ? fr
                              ? 'Contrôle préventif activé · Sceau collecté'
                              : 'Preventive Control Locked · Seal Collected'
                            : fr
                              ? 'Activer le blocage préventif ERP (> 250 kMAD)'
                              : 'Lock Preventive ERP Block (> 250k MAD)'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 4. ACTUARIAL WORLD */}
                  {activeSpec.id === 'actuarial' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-amber-200/90">
                        {fr ? ACTUARIAL_DISCLAIMER_FR : ACTUARIAL_DISCLAIMER_EN}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-5 space-y-2.5 text-xs font-mono">
                          <label className="block">
                            <div className="flex justify-between mb-1">
                              <span>{fr ? 'Portefeuille assurés (N)' : 'Insured Pool (N)'}</span>
                              <span className="text-champagne">{actPoolN}</span>
                            </div>
                            <input
                              type="range"
                              min={100}
                              max={2500}
                              step={100}
                              value={actPoolN}
                              onChange={(e) => setActPoolN(Number(e.target.value))}
                              className="w-full accent-champagne"
                            />
                          </label>
                          <label className="block">
                            <div className="flex justify-between mb-1">
                              <span>{fr ? 'Fréquence Poisson (λ)' : 'Poisson Frequency (λ)'}</span>
                              <span className="text-champagne">{actFreq.toFixed(2)}</span>
                            </div>
                            <input
                              type="range"
                              min={0.05}
                              max={0.3}
                              step={0.01}
                              value={actFreq}
                              onChange={(e) => setActFreq(Number(e.target.value))}
                              className="w-full accent-champagne"
                            />
                          </label>
                        </div>
                        <div className="md:col-span-7 grid grid-cols-3 gap-2.5 text-xs font-mono">
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-pearl/70">{fr ? 'Prime pure' : 'Pure Premium'}</div>
                            <div className="text-sm font-bold text-champagne mt-1">{actPrem.purePremiumMad} MAD</div>
                          </div>
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-pearl/70">VaR 99,5% (S)</div>
                            <div className="text-sm font-bold text-rose-300 mt-1">{(actAgg.var995Mad / 1000).toFixed(0)} kMAD</div>
                          </div>
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-pearl/70">CV (N=1000)</div>
                            <div className="text-sm font-bold text-emerald-300 mt-1">
                              {actMutual.find((m) => m.insuredCount === 1000)?.coeffOfVariationPct}%
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 5. ACHIEVEMENT WORLD (100% synced from PortfolioStore — zero duplication!) */}
                  {activeSpec.id === 'achievement' && (
                    <div className="space-y-4">
                      <div className="p-3.5 rounded-xl bg-burgundy/35 border border-champagne/45 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-xs">
                          <Trophy className="w-5 h-5 text-champagne shrink-0" aria-hidden="true" />
                          <span>
                            <strong>
                              {fr
                                ? '3e place — Olympiades Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Atlantic Re)'
                                : '3rd Place — Forum Assur’Carrière 2026 Olympiad (Moroccan Insurance Federation · Atlantic Re)'}
                            </strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateQuest((q) => completeWorldMission(q, 'achievement'))}
                          className="px-3 py-1.5 rounded-full bg-champagne text-[#201A22] text-xs font-semibold"
                        >
                          {fr ? 'Collecter Étoile Assur’Carrière' : 'Collect Assur’Carrière Star'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {publishedProjects.slice(0, 4).map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => {
                              updateQuest((q) => completeWorldMission(q, 'achievement'));
                              onSelectProject(proj.id);
                            }}
                            className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-champagne/60 text-left transition"
                          >
                            <div className="text-[10px] font-mono uppercase text-champagne">{proj.period[lang]}</div>
                            <div className="text-xs font-semibold text-ivory mt-1">{proj.title[lang]}</div>
                            <div className="text-[11px] text-pearl/75 mt-1 line-clamp-2">{proj.context[lang]}</div>
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-pearl/85">
                        <span className="text-champagne">{fr ? 'Outils clés :' : 'Core Tools:'}</span>
                        {['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'].map((tool) => (
                          <span key={tool} className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15">
                            {tool}
                          </span>
                        ))}
                        <span className="ml-auto text-champagne">
                          {publishedCertifications.length} {fr ? 'certifications vérifiées' : 'verified certifications'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 6. FUTURE WORLD (Authentic CV goals + email/LinkedIn only, NEVER phone/address) */}
                  {activeSpec.id === 'future' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-7 space-y-2 text-xs text-pearl/85">
                        <div className="text-sm font-semibold text-ivory">
                          {fr
                            ? 'Objectif immédiat : Stage PFE de 4 mois dès le 1er février 2027'
                            : 'Immediate Goal: 4-month Final-Year Internship (PFE) starting February 1, 2027'}
                        </div>
                        <p>
                          {fr
                            ? 'Élève-ingénieure en 5e année Génie Financier (Actuariat & Finance) à l’EMSI Tanger. Ambition : contribuer en modélisation financière, gestion quantitative des risques, actuariat et contrôle interne.'
                            : '5th-year Financial Engineering student (Actuarial Science & Finance) at EMSI Tangier. Focus: financial modeling, quantitative risk management, actuarial science, and internal control.'}
                        </p>
                      </div>
                      <div className="md:col-span-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateQuest((q) => completeWorldMission(q, 'future'));
                            onOpenDynamicCv();
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-champagne text-[#201A22] text-xs font-semibold"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          {fr ? 'CV Digital' : 'Digital CV'}
                        </button>
                        <a
                          href={`mailto:${data.profile.email}`}
                          onClick={() => updateQuest((q) => completeWorldMission(q, 'future'))}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-ivory text-xs"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          Email
                        </a>
                        <a
                          href={data.profile.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => updateQuest((q) => completeWorldMission(q, 'future'))}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-ivory text-xs"
                        >
                          <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                          LinkedIn
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  THE DR GALAXY QUEST — Inventory & Unlockable Golden Horizon
                 ============================================================ */}
              <div
                data-testid="galaxy-quest-bar"
                className="mt-5 rounded-2xl bg-black/30 border border-champagne/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono text-champagne">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      THE DR GALAXY QUEST · {progress.completedCount}/{progress.totalCount}{' '}
                      {fr ? 'artefacts collectés' : 'artifacts collected'} ({progress.progressPct}%)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GALAXY_WORLDS.map((w) => {
                      const has = quest.inventory.includes(w.artifactId);
                      return (
                        <span
                          key={w.artifactId}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                            has
                              ? 'bg-champagne/20 border-champagne text-champagne'
                              : 'bg-white/5 border-white/10 text-pearl/50'
                          }`}
                        >
                          {has ? '✓ ' : '○ '}
                          {fr ? w.artifactNameFr : w.artifactNameEn}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {progress.finaleUnlocked && (
                    <span
                      data-testid="galaxy-finale-badge"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-champagne text-[#201A22] text-xs font-semibold"
                    >
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      {fr ? 'Horizon d’Or débloqué !' : 'Golden Horizon Unlocked!'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setQuest(resetQuestState())}
                    aria-label={fr ? 'Réinitialiser la quête' : 'Reset quest'}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-pearl/80"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-center text-[11px] font-mono text-pearl/65">
                DR FINANCIAL GALAXY — Where elegance meets financial intelligence.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
