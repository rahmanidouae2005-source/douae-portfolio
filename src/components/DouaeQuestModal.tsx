import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Backpack,
  Clock,
  Crown,
  Download,
  ExternalLink,
  FolderKanban,
  Gamepad2,
  Gem,
  Heart,
  Lock,
  Mail,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { DouaeQuestEngine } from '../game/engine';
import {
  DEFAULT_QUEST_SETTINGS,
  HudSnapshot,
  PowerId,
  POWERS,
  POWER_MAP,
  QuestSaveData,
  QuestSettings,
  WorldId,
} from '../game/types';
import { getWorldById, WORLDS } from '../game/worlds';

interface DouaeQuestModalProps {
  open: boolean;
  initialScreen?: 'title' | 'map';
  lang: Lang;
  save: QuestSaveData;
  onUpdateSave: (updater: (prev: QuestSaveData) => QuestSaveData) => void;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onNavigate: (sectionId: string) => void;
}

type Screen = 'title' | 'map' | 'play' | 'leaderboard';

export default function DouaeQuestModal({
  open,
  initialScreen = 'title',
  lang,
  save,
  onUpdateSave,
  onClose,
  onSelectProject,
  onNavigate,
}: DouaeQuestModalProps) {
  const { publishedProjects } = usePortfolioStore();
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [activeWorldId, setActiveWorldId] = useState<WorldId>(1);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [skillCardPower, setSkillCardPower] = useState<PowerId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playerAlias, setPlayerAlias] = useState('');
  const [scoreSaved, setScoreSaved] = useState(false);
  const [lastClearInfo, setLastClearInfo] = useState<{
    worldId: WorldId;
    score: number;
    xp: number;
    elapsedSec: number;
    isGrandFinale: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DouaeQuestEngine | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    if (open) {
      setScreen(initialScreen);
      setSettingsOpen(false);
      setInventoryOpen(false);
      setSkillCardPower(null);
      setScoreSaved(false);
    }
  }, [open, initialScreen]);

  // Mount & run the 60fps canvas engine when in 'play' screen
  useEffect(() => {
    if (!open || screen !== 'play') {
      engineRef.current?.stop();
      engineRef.current = null;
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new DouaeQuestEngine(
      canvas,
      activeWorldId,
      save.crystals,
      save.settings,
      {
        onHudUpdate: (snap) => setHud(snap),
        onCrystalUnlocked: (powerId) => {
          setSkillCardPower(powerId);
          onUpdateSave((prev) => ({
            ...prev,
            crystals: prev.crystals.includes(powerId) ? prev.crystals : [...prev.crystals, powerId],
          }));
        },
        onRelicCollected: (relicId) => {
          onUpdateSave((prev) => ({
            ...prev,
            relics: prev.relics.includes(relicId) ? prev.relics : [...prev.relics, relicId],
          }));
        },
        onWorldClear: (info) => {
          setLastClearInfo(info);
          setScoreSaved(false);
          onUpdateSave((prev) => {
            const nextWorld = Math.min(6, info.worldId + 1) as WorldId;
            const unlocked = prev.unlockedWorlds.includes(nextWorld)
              ? prev.unlockedWorlds
              : [...prev.unlockedWorlds, nextWorld];
            const completed = prev.completedWorlds.includes(info.worldId)
              ? prev.completedWorlds
              : [...prev.completedWorlds, info.worldId];
            const prevBest = prev.bestTimes[info.worldId];
            const bestTimes = {
              ...prev.bestTimes,
              [info.worldId]: prevBest ? Math.min(prevBest, info.elapsedSec) : info.elapsedSec,
            };
            return {
              ...prev,
              unlockedWorlds: unlocked,
              completedWorlds: completed,
              highScore: Math.max(prev.highScore, info.score),
              bestTimes,
              totalXp: prev.totalXp + info.xp,
            };
          });
        },
        onGameOver: () => {
          // Handled via HUD snapshot status === 'game_over'
        },
      }
    );

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, screen, activeWorldId]);

  // Sync live settings changes into running engine
  useEffect(() => {
    engineRef.current?.updateSettings(save.settings);
  }, [save.settings]);

  // Keyboard bindings during gameplay
  useEffect(() => {
    if (!open || screen !== 'play') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const eng = engineRef.current;
      if (!eng) return;

      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a' || k === 'q') {
        e.preventDefault();
        eng.setInput('left', true);
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        eng.setInput('right', true);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || k === 'w' || k === 'z') {
        e.preventDefault();
        eng.setInput('jump', true);
      } else if (k === 'e') {
        e.preventDefault();
        eng.triggerInteract();
      } else if (k === 'p' || e.key === 'Escape') {
        e.preventDefault();
        if (skillCardPower) {
          setSkillCardPower(null);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (inventoryOpen) {
          setInventoryOpen(false);
        } else {
          const paused = eng.getSnapshot().status === 'paused';
          eng.setPaused(!paused);
        }
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const pw = POWERS.find((p) => p.key === e.key);
        if (pw) {
          e.preventDefault();
          eng.triggerPower(pw.id);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a' || k === 'q') {
        eng.setInput('left', false);
      } else if (e.key === 'ArrowRight' || k === 'd') {
        eng.setInput('right', false);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || k === 'w' || k === 'z') {
        eng.setInput('jump', false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [open, screen, skillCardPower, settingsOpen, inventoryOpen]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const updateSettings = (patch: Partial<QuestSettings>) => {
    onUpdateSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetSave = () => {
    onUpdateSave(() => ({
      unlockedWorlds: [1],
      completedWorlds: [],
      crystals: [],
      relics: [],
      highScore: 0,
      bestTimes: {},
      totalXp: 0,
      leaderboard: [],
      settings: { ...DEFAULT_QUEST_SETTINGS },
    }));
    setSettingsOpen(false);
    setScreen('title');
  };

  const handleSaveScore = () => {
    const name = playerAlias.trim() || (lang === 'fr' ? 'Explorateur' : 'Explorer');
    const score = lastClearInfo?.score || hud?.score || save.highScore;
    const timeSec = lastClearInfo?.elapsedSec || Math.round(hud?.elapsedSec || 0);
    onUpdateSave((prev) => ({
      ...prev,
      leaderboard: [
        ...prev.leaderboard,
        {
          id: `run-${Date.now()}`,
          playerName: name,
          score,
          timeSec,
          worldsCleared: Math.max(prev.completedWorlds.length, 1),
          dateIso: new Date().toISOString().slice(0, 10),
        },
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 15),
    }));
    setScoreSaved(true);
  };

  const launchWorld = (id: WorldId) => {
    setActiveWorldId(id);
    setSkillCardPower(null);
    setLastClearInfo(null);
    setScreen('play');
  };

  if (!open) return null;

  const activeWorld = getWorldById(activeWorldId);
  const highestUnlocked = Math.max(...save.unlockedWorlds, 1) as WorldId;
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="DOUAE QUEST — The Rise of a Financial Engineer"
      data-testid="douae-quest-modal"
      data-player-x={hud?.playerX ?? 0}
      data-player-y={hud?.playerY ?? 0}
      data-world-id={activeWorldId}
      className="fixed inset-0 z-[95] bg-slate-950/95 backdrop-blur-xl flex flex-col text-slate-100 overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="shrink-0 h-14 px-4 sm:px-6 border-b border-slate-800/90 bg-slate-950/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 font-display font-bold text-xs flex items-center justify-center shrink-0">
            DQ
          </span>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-white truncate">
              DOUAE QUEST
            </div>
            <div className="text-[10px] font-mono text-cyan-300 truncate">
              {screen === 'play' ? activeWorld.title[lang] : 'The Rise of a Financial Engineer'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {screen === 'play' && (
            <>
              <button
                type="button"
                onClick={() => setInventoryOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400/60 text-xs font-mono"
                title={lang === 'fr' ? 'Inventaire' : 'Inventory'}
              >
                <Backpack className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">{save.crystals.length}/6</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen('map')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400/60 text-xs font-mono"
              >
                <MapIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">{lang === 'fr' ? 'Carte' : 'Map'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const paused = hud?.status === 'paused';
                  engineRef.current?.setPaused(!paused);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400/60 text-xs font-mono"
                title={lang === 'fr' ? 'Pause (P)' : 'Pause (P)'}
              >
                {hud?.status === 'paused' ? (
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Pause className="w-3.5 h-3.5 text-slate-300" />
                )}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            data-testid="quest-settings-btn"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400/60 text-xs font-mono"
            title={lang === 'fr' ? 'Paramètres' : 'Settings'}
          >
            <Settings className="w-3.5 h-3.5 text-slate-300" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:inline-flex items-center p-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:border-cyan-400/60 text-slate-300"
            title={lang === 'fr' ? 'Plein écran' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            data-testid="quest-close-btn"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'fr' ? 'Portfolio' : 'Exit'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
        {/* ================= TITLE SCREEN ================= */}
        {screen === 'title' && (
          <div className="w-full max-w-4xl rounded-3xl border border-indigo-500/35 bg-gradient-to-b from-slate-900/95 via-[#291827] to-slate-950 p-6 sm:p-10 shadow-2xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>6 WORLDS · 6 SKILL POWERS · 6 BOSS CHALLENGES</span>
            </div>

            <div>
              <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
                DOUAE QUEST
              </h1>
              <p className="mt-2 text-lg sm:text-2xl font-display font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-amber-300">
                The Rise of a Financial Engineer
              </p>
              <p className="mt-2 text-sm text-slate-300 italic">
                « Every skill is a power. Every challenge is a new level. »
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                data-testid="quest-play-btn"
                onClick={() => launchWorld(1)}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-display font-bold text-base shadow-lg shadow-cyan-500/20 hover:scale-[1.02] transition"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>{lang === 'fr' ? 'JOUER — WORLD 1' : 'PLAY — WORLD 1'}</span>
              </button>

              {save.completedWorlds.length > 0 && (
                <button
                  type="button"
                  onClick={() => launchWorld(highestUnlocked)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10 text-emerald-300 font-semibold text-sm hover:bg-emerald-500/20 transition"
                >
                  <Crown className="w-4 h-4" />
                  <span>
                    {lang === 'fr' ? `Continuer (World ${highestUnlocked})` : `Continue (World ${highestUnlocked})`}
                  </span>
                </button>
              )}

              <button
                type="button"
                data-testid="quest-map-btn"
                onClick={() => setScreen('map')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60 text-sm font-semibold transition"
              >
                <MapIcon className="w-4 h-4 text-cyan-400" />
                <span>{lang === 'fr' ? 'Carte des Mondes' : 'World Map'}</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('leaderboard')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/60 text-sm font-semibold transition"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>{lang === 'fr' ? 'Classement local' : 'Local Scores'}</span>
              </button>
            </div>

            {/* Quick controls summary */}
            <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-left text-xs text-slate-300">
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                <div className="font-mono text-cyan-300 font-semibold mb-1">
                  {lang === 'fr' ? 'Déplacements' : 'Movement'}
                </div>
                <div>← / → ou A / D · {lang === 'fr' ? 'Saut' : 'Jump'} : Espace / ↑ / W</div>
              </div>
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                <div className="font-mono text-amber-300 font-semibold mb-1">
                  {lang === 'fr' ? '6 Pouvoirs & Interaction' : '6 Powers & Interact'}
                </div>
                <div>[1–6] {lang === 'fr' ? 'Pouvoirs' : 'Powers'} · [E] {lang === 'fr' ? 'Parler NPC' : 'Talk NPC'} · [P] Pause</div>
              </div>
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                <div className="font-mono text-emerald-300 font-semibold mb-1">
                  {lang === 'fr' ? 'Objectif par Monde' : 'World Objective'}
                </div>
                <div>
                  {lang === 'fr'
                    ? 'Collecte le Cristal, active les 3 nœuds Boss, franchis le portail.'
                    : 'Collect the Crystal, activate 3 Boss nodes, enter the exit portal.'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 6-WORLD MAP SELECTOR ================= */}
        {screen === 'map' && (
          <div className="w-full max-w-5xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {lang === 'fr' ? 'Carte Générale — 6 Mondes' : 'World Map — 6 Realms'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  {lang === 'fr'
                    ? 'Débloque chaque monde en progressant, ou active le Mode Jury dans Paramètres pour tester n’importe quel monde.'
                    : 'Unlock worlds sequentially, or toggle Jury Mode in Settings to play any of the 6 worlds immediately.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ unlockAllWorlds: !save.settings.unlockAllWorlds })}
                  data-testid="quest-jury-toggle"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono transition ${
                    save.settings.unlockAllWorlds
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  {save.settings.unlockAllWorlds ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>
                    {lang === 'fr' ? 'Mode Jury : Tous les mondes' : 'Jury Mode: Unlock All'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('title')}
                  className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  {lang === 'fr' ? 'Accueil' : 'Title'}
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {WORLDS.map((w) => {
                const isUnlocked = save.settings.unlockAllWorlds || save.unlockedWorlds.includes(w.id);
                const isCleared = save.completedWorlds.includes(w.id);
                const hasCrystal = save.crystals.includes(w.crystalPowerId);
                const best = save.bestTimes[w.id];
                const pw = POWER_MAP[w.crystalPowerId];

                return (
                  <div
                    key={w.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                      isUnlocked
                        ? 'border-slate-700/90 bg-slate-900/90 hover:border-cyan-400/60'
                        : 'border-slate-800/70 bg-slate-950/60 opacity-65'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span
                          className="px-2 py-0.5 rounded-md font-bold text-slate-950"
                          style={{ backgroundColor: w.theme.accent }}
                        >
                          {w.code}
                        </span>
                        <span className="text-slate-400">{w.difficulty[lang]}</span>
                      </div>
                      <h3 className="font-display font-bold text-base text-white">{w.title[lang]}</h3>
                      <p className="text-xs text-slate-300">{w.subtitle[lang]}</p>
                      <div className="text-[11px] font-mono text-cyan-300/90">{w.locationTag[lang]}</div>

                      <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono">
                        <span
                          className={`px-2 py-0.5 rounded-full border ${
                            hasCrystal
                              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-700 bg-slate-950 text-slate-400'
                          }`}
                        >
                          {pw.name[lang]} [{pw.key}]
                        </span>
                        <span className="px-2 py-0.5 rounded-full border border-slate-700 bg-slate-950 text-slate-300">
                          Boss: {w.boss.name.en}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <div className="text-[11px] font-mono text-slate-400">
                        {isCleared ? (
                          <span className="text-amber-300 flex items-center gap-1">
                            <Trophy className="w-3.5 h-3.5" />
                            {best ? formatTime(best) : 'OK'}
                          </span>
                        ) : isUnlocked ? (
                          <span>{lang === 'fr' ? 'Disponible' : 'Unlocked'}</span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Lock className="w-3 h-3" /> {lang === 'fr' ? 'Verrouillé' : 'Locked'}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        data-testid={`launch-world-${w.id}`}
                        onClick={() => launchWorld(w.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-cyan-300 transition"
                      >
                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                        <span>{lang === 'fr' ? 'Jouer' : 'Play'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= LOCAL LEADERBOARD ================= */}
        {screen === 'leaderboard' && (
          <div className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-400" />
                  <span>{lang === 'fr' ? 'Classement Local' : 'Local Leaderboard'}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === 'fr'
                    ? 'Classement local sauvegardé dans ton navigateur — aucun joueur ni score fictif.'
                    : 'Local browser leaderboard — zero fake players or invented scores.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('title')}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
              >
                {lang === 'fr' ? 'Retour' : 'Back'}
              </button>
            </div>

            {save.leaderboard.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                {lang === 'fr'
                  ? 'Aucun score enregistré pour le moment. Termine un monde et sauvegarde ton meilleur run !'
                  : 'No scores recorded yet. Clear a world and save your best run!'}
              </div>
            ) : (
              <div className="space-y-2">
                {save.leaderboard.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-amber-400 font-bold w-5">#{idx + 1}</span>
                      <span className="text-white font-semibold">{entry.playerName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-slate-300">
                      <span className="text-cyan-300 font-bold">{entry.score} pts</span>
                      <span>{formatTime(entry.timeSec)}</span>
                      <span className="text-slate-500 hidden sm:inline">{entry.dateIso}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= LIVE GAMEPLAY VIEW ================= */}
        {screen === 'play' && (
          <div className="w-full max-w-5xl space-y-3">
            {/* Compact HUD Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl border border-slate-800 bg-slate-900/90 text-xs font-mono">
              <div className="flex items-center gap-3">
                {/* Hearts */}
                <div className="flex items-center gap-1" aria-label="Lives">
                  {Array.from({ length: hud?.maxLives ?? 4 }).map((_, i) => (
                    <Heart
                      key={i}
                      className={`w-4 h-4 ${
                        i < (hud?.lives ?? 4)
                          ? 'text-rose-500 fill-rose-500'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-cyan-300 font-bold">SCORE {hud?.score ?? 0}</span>
                <span className="text-amber-300 hidden sm:inline">XP +{hud?.xp ?? 0}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-emerald-300">
                  NODES {hud?.bossNodesActivated ?? 0}/{hud?.bossNodesRequired ?? 3}
                </span>
                {save.settings.showTimer && (
                  <span className="text-slate-300 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {formatTime(hud?.elapsedSec ?? 0)}
                  </span>
                )}
              </div>
            </div>

            {/* 16:9 Game Canvas Container */}
            <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-2xl">
              <canvas
                ref={canvasRef}
                width={960}
                height={540}
                data-testid="douae-quest-canvas"
                className="w-full h-full block select-none"
              />

              {/* Intro / Objective subtle banner */}
              {hud?.hintText && hud.status === 'playing' && !hud.dialogue && (
                <div className="pointer-events-none absolute top-3 left-3 right-3 flex justify-center">
                  <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/85 border border-cyan-500/40 text-cyan-100 text-xs max-w-2xl text-center backdrop-blur-md">
                    {hud.hintText[lang]}
                  </div>
                </div>
              )}

              {/* NPC Dialogue Box */}
              {hud?.dialogue && (
                <div className="absolute bottom-4 left-4 right-4 z-20 rounded-2xl border border-cyan-400/50 bg-slate-950/95 p-4 shadow-xl backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="font-display font-bold text-sm text-cyan-300">
                      {hud.dialogue.speaker}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        · {hud.dialogue.role[lang]}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      {hud.dialogue.index + 1}/{hud.dialogue.lines.length}
                    </span>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    {hud.dialogue.lines[hud.dialogue.index][lang]}
                  </p>
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.triggerInteract()}
                      className="px-3 py-1 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs"
                    >
                      {hud.dialogue.index + 1 < hud.dialogue.lines.length
                        ? lang === 'fr'
                          ? 'Suivant [E]'
                          : 'Next [E]'
                        : lang === 'fr'
                        ? 'Continuer [E]'
                        : 'Continue [E]'}
                    </button>
                  </div>
                </div>
              )}

              {/* Non-intrusive Skill Unlocked Overlay */}
              {skillCardPower && (
                <div className="absolute top-3 right-3 z-20 w-80 max-w-[90%] rounded-2xl border border-amber-400/60 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Gem
                        className="w-5 h-5 shrink-0"
                        style={{ color: POWER_MAP[skillCardPower].color }}
                      />
                      <div>
                        <div className="text-[10px] font-mono uppercase text-amber-300">
                          {lang === 'fr' ? 'Compétence débloquée' : 'Skill Unlocked'} [{POWER_MAP[skillCardPower].key}]
                        </div>
                        <div className="font-display font-bold text-sm text-white">
                          {POWER_MAP[skillCardPower].name[lang]}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSkillCardPower(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-300">
                    {POWER_MAP[skillCardPower].description[lang]}
                  </p>
                  <div className="text-[11px] text-cyan-200/90 bg-cyan-500/10 border border-cyan-500/25 rounded-lg p-2">
                    <strong className="text-cyan-300">CV : </strong>
                    {POWER_MAP[skillCardPower].cvProof[lang]}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {POWER_MAP[skillCardPower].projectIds.map((pid) => {
                      const cs = publishedProjects.find((c) => c.id === pid);
                      if (!cs) return null;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProject(pid);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-cyan-300"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{cs.title[lang].slice(0, 22)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PAUSE OVERLAY */}
              {hud?.status === 'paused' && (
                <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center space-y-4">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {lang === 'fr' ? 'Pause' : 'Paused'}
                    </h3>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setPaused(false)}
                        className="w-full py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-sm"
                      >
                        {lang === 'fr' ? 'Reprendre' : 'Resume'}
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.retryWorld()}
                        className="w-full py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 font-semibold text-sm"
                      >
                        {lang === 'fr' ? 'Recommencer le monde' : 'Retry World'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setScreen('map')}
                        className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm"
                      >
                        {lang === 'fr' ? 'Carte des mondes' : 'World Map'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* GAME OVER OVERLAY */}
              {hud?.status === 'game_over' && (
                <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="w-full max-w-sm rounded-2xl border border-rose-500/50 bg-slate-900 p-6 text-center space-y-4">
                    <h3 className="font-display text-2xl font-bold text-rose-400">GAME OVER</h3>
                    <p className="text-xs text-slate-300">
                      {lang === 'fr'
                        ? 'Chaque obstacle est une étape vers la maîtrise. Réessaie avec tes pouvoirs !'
                        : 'Every obstacle is a step toward mastery. Retry with your powers!'}
                    </p>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.retryWorld()}
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{lang === 'fr' ? 'Réessayer ce monde' : 'Retry World'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScreen('map')}
                        className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-300 text-sm"
                      >
                        {lang === 'fr' ? 'Retour à la carte' : 'Return to Map'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* WORLD CLEAR OVERLAY (Worlds 1-5) */}
              {hud?.status === 'world_clear' && (
                <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="w-full max-w-md rounded-2xl border border-emerald-500/50 bg-slate-900 p-6 text-center space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-mono">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>{activeWorld.code} CLEARED</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      {activeWorld.title[lang]}
                    </h3>
                    <div className="flex justify-center gap-5 text-xs font-mono text-slate-300">
                      <span>SCORE: <strong className="text-cyan-300">{hud.score}</strong></span>
                      <span>TIME: <strong className="text-amber-300">{formatTime(hud.elapsedSec)}</strong></span>
                    </div>

                    {/* Save local score */}
                    {!scoreSaved ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={playerAlias}
                          onChange={(e) => setPlayerAlias(e.target.value)}
                          placeholder={lang === 'fr' ? 'Ton pseudo (classement local)' : 'Your alias (local scores)'}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleSaveScore}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs"
                        >
                          {lang === 'fr' ? 'Sauver' : 'Save'}
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-emerald-300 font-mono">
                        ✓ {lang === 'fr' ? 'Score enregistré localement' : 'Score saved locally'}
                      </div>
                    )}

                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => launchWorld(Math.min(6, activeWorldId + 1) as WorldId)}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-bold text-xs"
                      >
                        {lang === 'fr'
                          ? `Monde suivant (W${activeWorldId + 1})`
                          : `Next World (W${activeWorldId + 1})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProject(activeWorld.linkedProjectIds[0]);
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 font-semibold text-xs"
                      >
                        {lang === 'fr' ? 'Voir projet lié' : 'View Linked Project'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setScreen('map')}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs"
                      >
                        {lang === 'fr' ? 'Carte' : 'Map'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* GRAND FINALE VICTORY SCREEN (World 6 Summit!) */}
              {hud?.status === 'grand_victory' && (
                <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
                  <div className="w-full max-w-xl rounded-3xl border border-amber-400/60 bg-gradient-to-b from-slate-900 via-[#151233] to-slate-950 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-mono">
                      <Crown className="w-4 h-4" />
                      <span>FINANCIAL INTELLIGENCE TOWER · SUMMIT REACHED</span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      YOU HAVE DISCOVERED THE WORLD OF DOUAE RAHMANI.
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {lang === 'fr'
                        ? 'Élève ingénieure 5e année (5AF) en Génie Financier — Actuariat & Finance à l’EMSI Tanger, lauréate (3e place) du Forum Assur’Carrière 2026, forte d’expériences chez TMSA Tanger Med, DRI Tanger et STM, et en recherche d’un stage PFE de 4 mois (dès le 1er février 2027) ainsi que d’un M2 en Actuariat / Finance Quantitative.'
                        : '5th-year Financial Engineering student (Actuarial Science & Finance) at EMSI Tangier, 3rd place winner at Forum Assur’Carrière 2026, with internship experience at TMSA Tangier Med, DRI Tangier, and STM — seeking a 4-month PFE internship (from Feb 1, 2027) and an M2 in Actuarial Science / Quantitative Finance.'}
                    </p>

                    <div className="flex justify-center gap-6 text-xs font-mono text-slate-300">
                      <span>SCORE: <strong className="text-cyan-300">{hud.score}</strong></span>
                      <span>CRISTAUX: <strong className="text-amber-300">{save.crystals.length}/6</strong></span>
                      <span>TEMPS: <strong className="text-emerald-300">{formatTime(hud.elapsedSec)}</strong></span>
                    </div>

                    {!scoreSaved && (
                      <div className="flex max-w-sm mx-auto gap-2">
                        <input
                          type="text"
                          value={playerAlias}
                          onChange={(e) => setPlayerAlias(e.target.value)}
                          placeholder={lang === 'fr' ? 'Ton pseudo (classement local)' : 'Your alias (local scores)'}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={handleSaveScore}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs"
                        >
                          {lang === 'fr' ? 'Sauver' : 'Save'}
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('projects');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs"
                      >
                        <FolderKanban className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Mes projets' : 'Projects'}</span>
                      </button>
                      <a
                        href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                        download
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-amber-400/50 bg-amber-500/15 text-amber-200 font-bold text-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Mon CV' : 'Resume'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('contact');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-indigo-400/50 bg-indigo-500/15 text-indigo-200 font-bold text-xs"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Me contacter' : 'Contact'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => launchWorld(1)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 font-bold text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{lang === 'fr' ? 'Rejouer' : 'Replay'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 6-Power Hotbar [1-6] */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {POWERS.map((pw) => {
                const unlocked = hud?.powersUnlocked.includes(pw.id) ?? false;
                const activeRem = hud?.activePowers[pw.id] ?? 0;
                const cdRem = hud?.cooldowns[pw.id] ?? 0;
                const ready = unlocked && cdRem <= 0;

                return (
                  <button
                    key={pw.id}
                    type="button"
                    disabled={!ready}
                    onClick={() => engineRef.current?.triggerPower(pw.id)}
                    className={`relative rounded-xl border px-2.5 py-2 text-left transition ${
                      activeRem > 0
                        ? 'border-white bg-slate-800 shadow-lg'
                        : ready
                        ? 'border-slate-700 bg-slate-900 hover:border-cyan-400/70'
                        : 'border-slate-800/70 bg-slate-950/60 opacity-50 cursor-not-allowed'
                    }`}
                    title={pw.description[lang]}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span style={{ color: pw.color }} className="font-bold">
                        [{pw.key}]
                      </span>
                      {activeRem > 0 ? (
                        <span className="text-emerald-300">{activeRem.toFixed(1)}s</span>
                      ) : cdRem > 0 ? (
                        <span className="text-slate-400">{Math.ceil(cdRem)}s</span>
                      ) : unlocked ? (
                        <span className="text-cyan-300">READY</span>
                      ) : (
                        <Lock className="w-3 h-3 text-slate-500" />
                      )}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">
                      {pw.shortLabel[lang]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Responsive Mobile Touch Controls (visible on phones & tablets < lg) */}
            <div
              data-testid="quest-touch-controls"
              className="flex lg:hidden items-center justify-between gap-3 pt-1 select-none"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Move Left"
                  onPointerDown={() => engineRef.current?.setInput('left', true)}
                  onPointerUp={() => engineRef.current?.setInput('left', false)}
                  onPointerLeave={() => engineRef.current?.setInput('left', false)}
                  className="h-12 w-14 rounded-xl border border-slate-700 bg-slate-900 active:bg-cyan-500/30 flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Move Right"
                  onPointerDown={() => engineRef.current?.setInput('right', true)}
                  onPointerUp={() => engineRef.current?.setInput('right', false)}
                  onPointerLeave={() => engineRef.current?.setInput('right', false)}
                  className="h-12 w-14 rounded-xl border border-slate-700 bg-slate-900 active:bg-cyan-500/30 flex items-center justify-center"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {hud?.nearNpcName && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.triggerInteract()}
                    className="h-12 px-3 rounded-xl border border-amber-400/60 bg-amber-500/20 text-amber-200 font-mono text-xs font-bold"
                  >
                    [E]
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Jump"
                  onPointerDown={() => engineRef.current?.setInput('jump', true)}
                  onPointerUp={() => engineRef.current?.setInput('jump', false)}
                  onPointerLeave={() => engineRef.current?.setInput('jump', false)}
                  className="h-12 px-5 rounded-xl bg-cyan-400 text-slate-950 active:bg-cyan-300 font-bold text-xs flex items-center gap-1"
                >
                  <ArrowUp className="w-5 h-5" />
                  <span>{lang === 'fr' ? 'SAUT' : 'JUMP'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= INVENTORY MODAL ================= */}
      {inventoryOpen && (
        <div className="fixed inset-0 z-[98] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Backpack className="w-5 h-5 text-amber-400" />
                <span>{lang === 'fr' ? 'Inventaire — Cristaux & Reliques CV' : 'Inventory — Crystals & CV Relics'}</span>
              </h3>
              <button type="button" onClick={() => setInventoryOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {POWERS.map((pw) => {
                const owned = save.crystals.includes(pw.id);
                return (
                  <div
                    key={pw.id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      owned ? 'border-cyan-400/50 bg-cyan-500/10' : 'border-slate-800 bg-slate-950 opacity-50'
                    }`}
                  >
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Gem className="w-3.5 h-3.5" style={{ color: pw.color }} />
                      <span>{pw.name[lang]}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{pw.skillTitle[lang]}</div>
                  </div>
                );
              })}
            </div>
            <div className="pt-2 border-t border-slate-800">
              <div className="text-xs font-mono text-amber-300 mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>
                  {lang === 'fr' ? 'Reliques CV collectées' : 'Collected CV Relics'} ({save.relics.length}/6)
                </span>
              </div>
              <div className="space-y-1 text-xs text-slate-300">
                {WORLDS.map((w) => {
                  const relicCol = w.collectibles.find((c) => c.kind === 'relic');
                  const found = relicCol ? save.relics.includes(relicCol.id) : false;
                  return (
                    <div key={w.id} className="flex items-center justify-between">
                      <span className={found ? 'text-white' : 'text-slate-500'}>
                        {found ? '★ ' : '○ '}
                        {w.relicTitle[lang]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SETTINGS MODAL ================= */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[98] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-400" />
                <span>{lang === 'fr' ? 'Paramètres DOUAE QUEST' : 'DOUAE QUEST Settings'}</span>
              </h3>
              <button type="button" onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <span className="flex items-center gap-2">
                  {save.settings.soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                  {lang === 'fr' ? 'Effets sonores (OFF par défaut)' : 'Sound Effects (OFF by default)'}
                </span>
                <input
                  type="checkbox"
                  checked={save.settings.soundEnabled}
                  onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <span className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-indigo-400" />
                  {lang === 'fr' ? 'Ambiance musicale synth (OFF par défaut)' : 'Ambient Synth Music (OFF by default)'}
                </span>
                <input
                  type="checkbox"
                  checked={save.settings.musicEnabled}
                  onChange={(e) => updateSettings({ musicEnabled: e.target.checked })}
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  {lang === 'fr' ? 'Afficher le chronomètre' : 'Show Timer'}
                </span>
                <input
                  type="checkbox"
                  checked={save.settings.showTimer}
                  onChange={(e) => updateSettings({ showTimer: e.target.checked })}
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  {lang === 'fr' ? 'Animations réduites' : 'Reduced Motion'}
                </span>
                <input
                  type="checkbox"
                  checked={save.settings.reducedMotion}
                  onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-400/40 cursor-pointer">
                <span className="flex items-center gap-2 text-amber-200 font-medium">
                  <Unlock className="w-4 h-4 text-amber-400" />
                  {lang === 'fr' ? 'Mode Jury — Débloquer tous les mondes' : 'Jury Mode — Unlock All Worlds'}
                </span>
                <input
                  type="checkbox"
                  data-testid="settings-unlock-all-checkbox"
                  checked={save.settings.unlockAllWorlds}
                  onChange={(e) => updateSettings({ unlockAllWorlds: e.target.checked })}
                />
              </label>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetSave}
                className="text-xs text-rose-400 hover:text-rose-300 font-mono"
              >
                {lang === 'fr' ? 'Réinitialiser la sauvegarde' : 'Reset Save Data'}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs"
              >
                {lang === 'fr' ? 'Fermer' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
