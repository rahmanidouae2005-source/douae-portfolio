import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Eye,
  Home,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { Lang } from '../data/types';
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
import { MarketWorldPanel } from './galaxy/MarketWorldPanel';
import { QuantWorldPanel } from './galaxy/QuantWorldPanel';
import { RiskWorldPanel } from './galaxy/RiskWorldPanel';
import { ActuarialWorldPanel } from './galaxy/ActuarialWorldPanel';
import { AchievementWorldPanel } from './galaxy/AchievementWorldPanel';
import { FutureWorldPanel } from './galaxy/FutureWorldPanel';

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
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [galaxyLoaded, setGalaxyLoaded] = useState(false);
  const [mode, setMode] = useState<GalaxyMode>('explore');
  const [activeWorld, setActiveWorld] = useState<GalaxyWorldId | null>(null);
  const [use2D, setUse2D] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [tourPlaying, setTourPlaying] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quest, setQuest] = useState<GalaxyQuestState>(() => loadQuestState());

  const progress = useMemo(() => computeQuestProgress(quest), [quest]);

  useEffect(() => {
    saveQuestState(quest);
  }, [quest]);

  const openWorld = useCallback((id: GalaxyWorldId) => {
    setActiveWorld(id);
    setQuest((prev) => recordWorldVisit(prev, id));
  }, []);

  const launchMode = useCallback(
    (nextMode: GalaxyMode) => {
      setGalaxyLoaded(true);
      setMode(nextMode);
      if (nextMode === 'watch') {
        setTourStep(0);
        setTourPlaying(true);
        openWorld(GALAXY_WORLDS[0].id);
      } else if (nextMode === 'play') {
        setTourPlaying(false);
        openWorld(activeWorld ?? 'market');
      } else {
        setTourPlaying(false);
      }
    },
    [activeWorld, openWorld]
  );

  // Guided tour timer (73s across 6 worlds)
  useEffect(() => {
    if (!tourPlaying || !galaxyLoaded) return;
    const stepMs = Math.round((TOTAL_TOUR_DURATION_SEC * 1000) / GALAXY_WORLDS.length);
    const id = window.setInterval(() => {
      setTourStep((prev) => {
        const next = (prev + 1) % GALAXY_WORLDS.length;
        openWorld(GALAXY_WORLDS[next].id);
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [tourPlaying, galaxyLoaded, openWorld]);

  // Escape key returns to galaxy overview
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeWorld) setActiveWorld(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeWorld]);

  const handlePrev = () => {
    const idx = activeWorld ? GALAXY_WORLDS.findIndex((w) => w.id === activeWorld) : 0;
    const prevIdx = (idx - 1 + GALAXY_WORLDS.length) % GALAXY_WORLDS.length;
    setTourStep(prevIdx);
    openWorld(GALAXY_WORLDS[prevIdx].id);
  };

  const handleNext = () => {
    const idx = activeWorld ? GALAXY_WORLDS.findIndex((w) => w.id === activeWorld) : -1;
    const nextIdx = (idx + 1) % GALAXY_WORLDS.length;
    setTourStep(nextIdx);
    openWorld(GALAXY_WORLDS[nextIdx].id);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen unavailable in headless or restricted context
    }
  };

  const completeMission = useCallback((worldId: GalaxyWorldId) => {
    setQuest((prev) => completeWorldMission(prev, worldId));
  }, []);

  const activeWorldMeta = useMemo(
    () => GALAXY_WORLDS.find((w) => w.id === activeWorld) ?? null,
    [activeWorld]
  );

  return (
    <section
      id="galaxy"
      aria-label="DR — THE FINANCIAL GALAXY"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6"
    >
      {/* Header + 3 Mode Buttons */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7D294C] dark:text-[#F2D5A7]">
            DR — THE FINANCIAL GALAXY · AN ENTIRE FINANCIAL UNIVERSE. ONE TOUCH AWAY.
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#2B1221] dark:text-[#FDF7F9] sm:text-4xl">
            {fr ? 'La Galaxie ' : 'The Financial '}
            <span className="italic text-[#8E2B57] dark:text-[#E8B4C8]">
              {fr ? 'Financière' : 'Galaxy'}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4A3342] dark:text-[#E6CAD7]">
            {fr
              ? 'Six univers financiers en orbite autour du monogramme DR — navigation spatiale fluide en un clic en 3D WebGL ou en carte orbitale 2D, avec une quête d’exploration facultative.'
              : 'Six financial worlds orbiting the DR monogram — fluid one-touch spatial navigation in 3D WebGL or accessible 2D orbital view, plus an optional exploration quest.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => launchMode('watch')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition ${
              galaxyLoaded && mode === 'watch'
                ? 'border-[#7D294C] bg-[#7D294C] text-[#FDF7F9]'
                : 'border-[#7D294C]/30 bg-white/80 text-[#2B1221] hover:bg-[#FDF2F6] dark:border-white/20 dark:bg-white/10 dark:text-[#FDF7F9]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            WATCH MY GALAXY
          </button>
          <button
            type="button"
            onClick={() => launchMode('play')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition ${
              galaxyLoaded && mode === 'play'
                ? 'border-[#7D294C] bg-[#7D294C] text-[#FDF7F9]'
                : 'border-[#7D294C]/30 bg-white/80 text-[#2B1221] hover:bg-[#FDF2F6] dark:border-white/20 dark:bg-white/10 dark:text-[#FDF7F9]'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            PLAY MY GALAXY
          </button>
          <button
            type="button"
            onClick={() => launchMode('explore')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition ${
              galaxyLoaded && mode === 'explore'
                ? 'border-[#7D294C] bg-[#7D294C] text-[#FDF7F9]'
                : 'border-[#7D294C]/30 bg-white/80 text-[#2B1221] hover:bg-[#FDF2F6] dark:border-white/20 dark:bg-white/10 dark:text-[#FDF7F9]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            EXPLORE MY GALAXY
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div
        ref={containerRef}
        className="overflow-hidden rounded-[28px] border border-[#E8B4C8]/30 bg-gradient-to-br from-[#210D1C] via-[#311328] to-[#170914] p-4 shadow-[0_24px_70px_rgba(43,18,33,0.28)] sm:p-6"
      >
        {!galaxyLoaded ? (
          /* Lazy Entry Gateway — 0 bytes of Three.js loaded until clicked */
          <div className="space-y-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full border border-[#F2D5A7]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#F2D5A7]">
                  {fr
                    ? `Chargement à la demande · 6 univers · Visite ${TOTAL_TOUR_DURATION_SEC}s · Alternative 2D incluse`
                    : `Lazy-loaded · 6 worlds · ${TOTAL_TOUR_DURATION_SEC}s tour · 2D fallback included`}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#FDF7F9] sm:text-3xl">
                  {fr ? 'Explorez 6 univers financiers en un seul toucher' : 'Explore 6 financial worlds in a single touch'}
                </h3>
                <p className="mt-1 max-w-xl text-sm text-[#E6CAD7]">
                  {fr
                    ? 'Market, Quantitative, Risk, Actuarial, Achievement et Future World — synchronisés en temps réel avec les données authentiques du portfolio.'
                    : 'Market, Quantitative, Risk, Actuarial, Achievement, and Future World — synced live with the portfolio’s authentic data.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => launchMode('explore')}
                className="rounded-full bg-[#E6C596] px-6 py-3 text-sm font-semibold text-[#1B0D18] shadow-lg transition hover:bg-[#f1d6ae]"
              >
                {fr ? 'Ouvrir DR Financial Galaxy' : 'Launch DR Financial Galaxy'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {GALAXY_WORLDS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setGalaxyLoaded(true);
                    setMode('explore');
                    openWorld(w.id);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-[#F2D5A7]/40 hover:bg-white/[0.08]"
                >
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: w.accentHex }} />
                  <div className="mt-2 text-sm font-semibold text-[#FDF7F9]">{fr ? w.nameFr : w.nameEn}</div>
                  <div className="mt-1 text-xs text-[#E6CAD7]">{fr ? w.taglineFr : w.taglineEn}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Active Galaxy Experience */
          <div className="space-y-4">
            {/* Cinema Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTourPlaying(false);
                    setActiveWorld(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-[#FDF7F9] hover:bg-white/10"
                >
                  <Home className="h-3.5 w-3.5" />
                  {fr ? 'Accueil' : 'Home'}
                </button>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={fr ? 'Précédent' : 'Previous'}
                  className="rounded-full border border-white/15 bg-white/5 p-1.5 text-[#FDF7F9] hover:bg-white/10"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!tourPlaying && !activeWorld) openWorld(GALAXY_WORLDS[tourStep].id);
                    setTourPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E6C596] px-3.5 py-1 text-xs font-semibold text-[#1B0D18]"
                >
                  {tourPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {tourPlaying ? (fr ? 'Pause' : 'Pause') : (fr ? 'Lecture' : 'Play')}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={fr ? 'Suivant' : 'Next'}
                  className="rounded-full border border-white/15 bg-white/5 p-1.5 text-[#FDF7F9] hover:bg-white/10"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-1 font-mono text-[11px] text-[#F2D5A7]">
                  {fr ? `Quête : ${progress.completedCount}/${progress.totalCount}` : `Quest: ${progress.completedCount}/${progress.totalCount}`}
                </span>
                <button
                  type="button"
                  onClick={() => setUse2D((v) => !v)}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-[#FDF7F9] hover:bg-white/10"
                >
                  {use2D ? '3D WebGL' : '2D Map'}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={fr ? 'Plein écran' : 'Fullscreen'}
                  className="rounded-full border border-white/15 bg-white/5 p-1.5 text-[#FDF7F9] hover:bg-white/10"
                >
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* 3D WebGL Scene OR Accessible 2D Orbital Map */}
            <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#180A15] sm:h-[380px]">
              {use2D ? (
                <div className="flex h-full flex-col items-center justify-center p-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F2D5A7]/60 bg-gradient-to-br from-[#F9E3EC] to-[#E6C596] font-serif text-xl font-bold text-[#2B1221] shadow-[0_0_30px_rgba(242,213,167,0.4)]">
                    DR
                  </div>
                  <div className="mt-5 grid w-full max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {GALAXY_WORLDS.map((w) => {
                      const active = activeWorld === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => openWorld(w.id)}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-[#F2D5A7] bg-[#F2D5A7]/15 text-[#FDF7F9]'
                              : 'border-white/10 bg-white/[0.04] text-[#E6CAD7] hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FDF7F9]">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.accentHex }} />
                            {fr ? w.nameFr : w.nameEn}
                          </div>
                          <div className="mt-0.5 text-[10px] text-[#D8B8C8]">{fr ? w.taglineFr : w.taglineEn}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[#E6CAD7]">
                      {fr ? 'Initialisation de la Galaxie 3D...' : 'Initializing 3D Galaxy...'}
                    </div>
                  }
                >
                  <Galaxy3DCanvas
                    activeWorldId={activeWorld}
                    completedWorlds={quest.completedWorlds}
                    onSelectWorld={openWorld}
                    onWebGlUnavailable={() => setUse2D(true)}
                  />
                </Suspense>
              )}

              {/* Quick World Selector Pills */}
              <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-1.5">
                {GALAXY_WORLDS.map((w) => {
                  const active = activeWorld === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => openWorld(w.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                        active
                          ? 'border-[#F2D5A7] bg-[#F2D5A7] text-[#1B0D18]'
                          : 'border-white/15 bg-[#180A15]/80 text-[#FDF7F9] hover:bg-white/15'
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.accentHex }} />
                      {fr ? w.nameFr : w.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active World Immersive Panel */}
            {activeWorldMeta && (
              <div className="rounded-2xl border border-[#F2D5A7]/25 bg-white/[0.04] p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2D5A7]">
                      {fr ? activeWorldMeta.nameFr : activeWorldMeta.nameEn} · {fr ? activeWorldMeta.taglineFr : activeWorldMeta.taglineEn}
                    </div>
                    <p className="mt-0.5 text-xs text-[#E6CAD7]">{fr ? activeWorldMeta.missionPromptFr : activeWorldMeta.missionPromptEn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveWorld(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-[#FDF7F9] hover:bg-white/10"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {fr ? 'Retour à la galaxie' : 'Back to Galaxy'}
                  </button>
                </div>

                {activeWorld === 'market' && (
                  <MarketWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('market')}
                    onCompleteQuest={() => completeMission('market')}
                  />
                )}
                {activeWorld === 'quantitative' && (
                  <QuantWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('quantitative')}
                    hasBellCrystal={quest.inventory.includes('art-bell-crystal')}
                    onCompleteQuest={() => completeMission('quantitative')}
                  />
                )}
                {activeWorld === 'risk' && (
                  <RiskWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('risk')}
                    hasFrontierPrism={quest.inventory.includes('art-frontier-prism')}
                    onCompleteQuest={() => completeMission('risk')}
                  />
                )}
                {activeWorld === 'actuarial' && (
                  <ActuarialWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('actuarial')}
                    onCompleteQuest={() => completeMission('actuarial')}
                  />
                )}
                {activeWorld === 'achievement' && (
                  <AchievementWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('achievement')}
                    onSelectProject={onSelectProject}
                    onCompleteQuest={() => completeMission('achievement')}
                  />
                )}
                {activeWorld === 'future' && (
                  <FutureWorldPanel
                    lang={lang}
                    questCompleted={quest.completedWorlds.includes('future')}
                    collectedCount={progress.completedCount}
                    totalArtifacts={progress.totalCount}
                    finaleUnlocked={quest.finaleUnlocked}
                    onOpenDynamicCv={onOpenDynamicCv}
                    onCompleteQuest={() => completeMission('future')}
                  />
                )}
              </div>
            )}

            {/* Persistent Quest Inventory Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#F2D5A7]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {fr
                    ? `THE DR GALAXY QUEST · ${progress.completedCount}/${progress.totalCount} artefacts collectés (${progress.progressPct}%)`
                    : `THE DR GALAXY QUEST · ${progress.completedCount}/${progress.totalCount} artifacts collected (${progress.progressPct}%)`}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {GALAXY_WORLDS.map((w) => {
                    const owned = quest.inventory.includes(w.artifactId);
                    return (
                      <button
                        key={w.artifactId}
                        type="button"
                        onClick={() => openWorld(w.id)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] transition ${
                          owned
                            ? 'border-[#F2D5A7] bg-[#F2D5A7]/20 font-medium text-[#FDF7F9]'
                            : 'border-white/10 bg-white/[0.03] text-[#D8B8C8] hover:bg-white/[0.08]'
                        }`}
                      >
                        {owned ? '✦ ' : '○ '}
                        {fr ? w.artifactNameFr : w.artifactNameEn}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuest(resetQuestState())}
                title={fr ? 'Réinitialiser la quête' : 'Reset quest'}
                className="rounded-full border border-white/15 bg-white/5 p-2 text-[#E6CAD7] hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-center font-mono text-[11px] text-[#D8B8C8]">
              DR FINANCIAL GALAXY — Where elegance meets financial intelligence.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
