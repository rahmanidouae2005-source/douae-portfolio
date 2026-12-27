import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Backpack,
  Building2,
  Captions,
  Compass,
  Crown,
  DoorOpen,
  FileText,
  Film,
  FolderKanban,
  Gamepad2,
  Home,
  KeyRound,
  Keyboard,
  Layers,
  ListVideo,
  Lock,
  Mail,
  Map,
  Maximize2,
  Mic,
  Minimize2,
  Moon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Lang } from '../data/types';
import { TowerAmbiance, usePortfolioStore } from '../store/PortfolioStore';
import { trackEvent } from '../services/analytics';
import {
  ALL_FRAGMENT_IDS,
  ALL_KEY_IDS,
  AMBIANCE_CONFIG,
  buildStoryboard,
  CINEMATIC_SPACES,
  CinematicSpaceId,
  ExperienceMode,
  INTERIOR_SPACES,
  RenderMode,
  TOWER_HOTSPOTS,
  TowerHotspot,
} from '../digitalTwin/cinematicConfig';
import { cinematicAudio, speakSubtitle, stopNarration } from '../digitalTwin/cinematicAudio';
import {
  createTowerScene,
  detectWebGL,
  ProjectedHotspot,
  TowerSceneController,
} from '../digitalTwin/towerScene';
import {
  FinaleIdentityCard,
  InspectorPayload,
  InventoryModal,
  ObjectInspectorModal,
  Panorama2DStage,
  VaultPuzzleModal,
} from '../digitalTwin/CinematicOverlays';

interface DigitalTwinOfficeProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onOpenDynamicCv: () => void;
  onOpenGame: (missionIndex?: number) => void;
  onOpenLive?: () => void;
}

const STORAGE_GAME_KEY = 'dr-cinematic-twin-v8-state';

interface PersistedGameState {
  keys: string[];
  fragments: string[];
  skillCards: string[];
  visited: string[];
  vaultUnlocked: boolean;
}

function loadGameState(): PersistedGameState {
  try {
    const raw = localStorage.getItem(STORAGE_GAME_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        keys: Array.isArray(parsed.keys) ? parsed.keys : [],
        fragments: Array.isArray(parsed.fragments) ? parsed.fragments : [],
        skillCards: Array.isArray(parsed.skillCards) ? parsed.skillCards : [],
        visited: Array.isArray(parsed.visited) ? parsed.visited : ['lobby'],
        vaultUnlocked: Boolean(parsed.vaultUnlocked),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    keys: [],
    fragments: [],
    skillCards: [],
    visited: ['lobby'],
    vaultUnlocked: false,
  };
}

export const DigitalTwinOffice: React.FC<DigitalTwinOfficeProps> = ({
  open,
  lang,
  onClose,
  onNavigate,
  onSelectProject,
  onOpenDynamicCv,
  onOpenGame,
}) => {
  const {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
  } = usePortfolioStore();

  const defaultAmbiance: TowerAmbiance = data.siteSettings.towerAmbiance || 'morning';
  const [ambiance, setAmbiance] = useState<TowerAmbiance>(defaultAmbiance);
  const [mode, setMode] = useState<ExperienceMode>('intro');
  const [activeSpace, setActiveSpace] = useState<CinematicSpaceId>('exterior');
  const [spaceHistory, setSpaceHistory] = useState<CinematicSpaceId[]>(['exterior']);
  const [isIntroTransitioning, setIsIntroTransitioning] = useState(false);

  // Graphics & Accessibility
  const [renderMode, setRenderMode] = useState<RenderMode>(() => {
    if (typeof window === 'undefined') return 'high';
    if (!detectWebGL()) return '2d';
    return window.innerWidth < 768 ? 'balanced' : 'high';
  });
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  });
  const [keyboardEnabled, setKeyboardEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Audio & Narration
  const [soundOn, setSoundOn] = useState(false);
  const [narrationOn, setNarrationOn] = useState(false);
  const [subtitlesOn, setSubtitlesOn] = useState(true);

  // Watch My World Storyboard Player State
  const [watchPlaying, setWatchPlaying] = useState(true);
  const [watchElapsedSec, setWatchElapsedSec] = useState(0);
  const [chaptersOpen, setChaptersOpen] = useState(false);

  // Play My World Game & UI State
  const [gameState, setGameState] = useState<PersistedGameState>(loadGameState);
  const [projectedHotspots, setProjectedHotspots] = useState<ProjectedHotspot[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [inspector, setInspector] = useState<InspectorPayload | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<TowerSceneController | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);

  const is2D = renderMode === '2d' || webglFailed;

  // Persist game state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GAME_KEY, JSON.stringify(gameState));
    } catch {
      // ignore
    }
  }, [gameState]);

  // Live sync ambiance from Admin Studio
  useEffect(() => {
    setAmbiance(data.siteSettings.towerAmbiance || 'morning');
  }, [data.siteSettings.towerAmbiance]);

  // Build 10-scene real-time storyboard from live PortfolioStore
  const storyboard = useMemo(
    () =>
      buildStoryboard({
        profile: data.profile,
        projects: publishedProjects,
        certifications: publishedCertifications,
        skills: publishedSkills,
        lang,
      }),
    [data.profile, publishedProjects, publishedCertifications, publishedSkills, lang]
  );

  const totalWatchDuration = useMemo(
    () => storyboard.reduce((acc, s) => acc + s.durationSec, 0),
    [storyboard]
  );

  const currentWatchInfo = useMemo(() => {
    let acc = 0;
    for (const sc of storyboard) {
      if (watchElapsedSec < acc + sc.durationSec) {
        const localProgress = Math.max(0, Math.min(1, (watchElapsedSec - acc) / sc.durationSec));
        return { scene: sc, localProgress, sceneStartSec: acc };
      }
      acc += sc.durationSec;
    }
    const last = storyboard[storyboard.length - 1];
    return {
      scene: last,
      localProgress: 1,
      sceneStartSec: Math.max(0, totalWatchDuration - last.durationSec),
    };
  }, [storyboard, watchElapsedSec, totalWatchDuration]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  // Sync audio enabled
  useEffect(() => {
    cinematicAudio.setEnabled(soundOn && open);
  }, [soundOn, open]);

  // Clean up audio & narration on close
  useEffect(() => {
    if (!open) {
      cinematicAudio.stopAmbient();
      stopNarration();
    }
  }, [open]);

  // Watch mode playback timer
  useEffect(() => {
    if (!open || mode !== 'watch' || !watchPlaying) return;
    let lastTs = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setWatchElapsedSec((prev) => {
        const next = prev + dt;
        if (next >= totalWatchDuration) {
          setWatchPlaying(false);
          return totalWatchDuration;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [open, mode, watchPlaying, totalWatchDuration]);

  // Sync Watch mode scene to 3D controller & optional speech narration
  useEffect(() => {
    if (!open || mode !== 'watch') return;
    const { scene, localProgress } = currentWatchInfo;
    setActiveSpace(scene.spaceId);
    controllerRef.current?.setWatchState(scene, localProgress, !watchPlaying);

    if (narrationOn && watchPlaying && lastSpokenSceneRef.current !== scene.index) {
      lastSpokenSceneRef.current = scene.index;
      speakSubtitle(scene.subtitle[lang], lang, true);
    }
  }, [open, mode, currentWatchInfo, watchPlaying, narrationOn, lang]);

  useEffect(() => {
    if (!narrationOn || mode !== 'watch' || !watchPlaying) {
      stopNarration();
    }
  }, [narrationOn, mode, watchPlaying]);

  // Show brief 4s tutorial pill when entering Play My World
  useEffect(() => {
    if (!open || mode !== 'play') {
      setShowTutorial(false);
      return;
    }
    setShowTutorial(true);
    const t = window.setTimeout(() => setShowTutorial(false), 4500);
    return () => window.clearTimeout(t);
  }, [open, mode]);

  // Track visited spaces
  useEffect(() => {
    if (activeSpace === 'exterior') return;
    setGameState((prev) =>
      prev.visited.includes(activeSpace)
        ? prev
        : { ...prev, visited: [...prev.visited, activeSpace] }
    );
  }, [activeSpace]);

  // Mount Three.js Architectural Scene
  const tickerText =
    data.siteSettings.towerTicker?.[lang] ||
    'DR — MY WORLD, YOUR EXPERIENCE · ACTUARIAT & FINANCE QUANTITATIVE · PFE FÉV. 2027';

  useEffect(() => {
    if (!open || is2D) return;
    const container = mountRef.current;
    if (!container) return;

    const ctrl = createTowerScene(
      container,
      ambiance,
      activeSpace,
      mode,
      renderMode,
      {
        projectsCount: publishedProjects.length,
        certsCount: publishedCertifications.length,
        skillsCount: publishedSkills.length,
        topProjectTitle:
          publishedProjects[0]?.title[lang] || 'TMSA Tanger Med · Financial & Actuarial Analysis',
        tickerText,
      },
      {
        onProjectHotspots: (items) => setProjectedHotspots(items),
        onWebGLFailed: () => setWebglFailed(true),
      }
    );

    controllerRef.current = ctrl;
    if (ctrl) {
      ctrl.setReducedMotion(reducedMotion);
      ctrl.setVaultUnlocked(gameState.vaultUnlocked);
      ctrl.setKeyboardEnabled(keyboardEnabled);
    }

    return () => {
      ctrl?.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    is2D,
    renderMode,
    publishedProjects.length,
    publishedCertifications.length,
    publishedSkills.length,
    tickerText,
    lang,
  ]);

  // Push lightweight state changes into live Three.js controller
  useEffect(() => {
    controllerRef.current?.setAmbiance(ambiance);
  }, [ambiance]);

  useEffect(() => {
    controllerRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setVaultUnlocked(gameState.vaultUnlocked);
  }, [gameState.vaultUnlocked]);

  useEffect(() => {
    controllerRef.current?.setKeyboardEnabled(keyboardEnabled);
  }, [keyboardEnabled]);

  // Navigate smoothly to any space
  const navigateToSpace = useCallback(
    (target: CinematicSpaceId, pushHistory = true) => {
      if (pushHistory && target !== activeSpace) {
        setSpaceHistory((prev) => [...prev.slice(-10), target]);
      }
      setActiveSpace(target);
      controllerRef.current?.setActiveSpace(target, reducedMotion);
      cinematicAudio.playChime('elevator');
    },
    [activeSpace, reducedMotion]
  );

  const handleBackSpace = useCallback(() => {
    if (spaceHistory.length > 1) {
      const nextHist = spaceHistory.slice(0, -1);
      const prevSpace = nextHist[nextHist.length - 1];
      setSpaceHistory(nextHist);
      setActiveSpace(prevSpace);
      controllerRef.current?.setActiveSpace(prevSpace, reducedMotion);
    } else {
      setMode('intro');
      setActiveSpace('exterior');
      controllerRef.current?.setActiveSpace('exterior', reducedMotion);
    }
  }, [spaceHistory, reducedMotion]);

  // START EXPERIENCE animated sequence
  const handleStartExperience = useCallback(
    (targetMode: 'watch' | 'play' = 'watch') => {
      trackEvent('office_interaction', `start_experience:${targetMode}`);
      cinematicAudio.playChime('door');
      setIsIntroTransitioning(true);
      controllerRef.current?.setEntranceDoorsOpen(true);

      const finish = () => {
        setIsIntroTransitioning(false);
        setActiveSpace('lobby');
        setSpaceHistory(['exterior', 'lobby']);
        if (targetMode === 'watch') {
          const lobbyStartSec = storyboard
            .slice(0, 2)
            .reduce((acc, s) => acc + s.durationSec, 0);
          setWatchElapsedSec(lobbyStartSec);
          setWatchPlaying(true);
          setMode('watch');
        } else {
          setMode('play');
        }
      };

      if (controllerRef.current && !is2D) {
        controllerRef.current.playIntroSequence(finish);
      } else {
        window.setTimeout(finish, reducedMotion ? 80 : 450);
      }
    },
    [is2D, reducedMotion, storyboard]
  );

  const handleSkipIntro = useCallback(() => {
    trackEvent('office_interaction', 'skip_intro');
    setMode('play');
    setActiveSpace('lobby');
    setSpaceHistory(['exterior', 'lobby']);
    controllerRef.current?.setActiveSpace('lobby', true);
  }, []);

  const switchMode = useCallback(
    (nextMode: ExperienceMode) => {
      stopNarration();
      setChaptersOpen(false);
      setDestinationsOpen(false);
      setMode(nextMode);
      cinematicAudio.playChime('click');

      if (nextMode === 'intro') {
        setActiveSpace('exterior');
        controllerRef.current?.setEntranceDoorsOpen(false);
        controllerRef.current?.setActiveSpace('exterior', reducedMotion);
      } else if (nextMode === 'watch') {
        if (watchElapsedSec >= totalWatchDuration - 1) {
          setWatchElapsedSec(0);
        }
        lastSpokenSceneRef.current = -1;
        setWatchPlaying(true);
      } else if (nextMode === 'play' || nextMode === 'quick') {
        if (activeSpace === 'exterior') {
          setActiveSpace('lobby');
          controllerRef.current?.setActiveSpace('lobby', reducedMotion);
        } else {
          controllerRef.current?.resetView();
        }
      }
    },
    [activeSpace, reducedMotion, totalWatchDuration, watchElapsedSec]
  );

  const jumpToChapter = useCallback(
    (chapterIndex: number) => {
      const clamped = Math.max(0, Math.min(storyboard.length - 1, chapterIndex));
      const startSec = storyboard
        .slice(0, clamped)
        .reduce((acc, s) => acc + s.durationSec, 0);
      lastSpokenSceneRef.current = -1;
      setWatchElapsedSec(startSec);
      setChaptersOpen(false);
      cinematicAudio.playChime('click');
    },
    [storyboard]
  );

  const handleHotspotClick = useCallback(
    (hs: TowerHotspot) => {
      trackEvent('office_interaction', `hotspot:${hs.id}`);
      controllerRef.current?.flyTo(hs.zoomPos, hs.zoomLook, 850, false);

      if (hs.kind === 'door' && hs.targetSpace) {
        cinematicAudio.playChime('door');
        if (hs.spaceId === 'exterior') {
          controllerRef.current?.setEntranceDoorsOpen(true);
        }
        window.setTimeout(() => {
          navigateToSpace(hs.targetSpace!);
        }, reducedMotion ? 60 : 420);
        return;
      }

      if (hs.kind === 'elevator') {
        cinematicAudio.playChime('elevator');
        controllerRef.current?.setElevatorDoorsOpen(true);
        setInspector({ kind: 'elevator' });
        return;
      }

      if (hs.kind === 'computer') {
        cinematicAudio.playChime('click');
        setInspector({ kind: 'computer', spaceId: hs.spaceId });
        return;
      }

      if (hs.kind === 'dossier') {
        cinematicAudio.playChime('click');
        const proj =
          publishedProjects[hs.projectIndex ?? 0] || publishedProjects[0];
        if (proj) {
          setInspector({ kind: 'dossier', project: proj });
        }
        return;
      }

      if (hs.kind === 'diploma') {
        cinematicAudio.playChime('click');
        const cert =
          publishedCertifications[hs.certIndex ?? 0] || publishedCertifications[0];
        if (cert) {
          setInspector({ kind: 'diploma', cert });
        }
        return;
      }

      if (hs.kind === 'key' && hs.itemId) {
        cinematicAudio.playChime('collect');
        setGameState((prev) => {
          if (prev.keys.includes(hs.itemId!)) return prev;
          const nextKeys = [...prev.keys, hs.itemId!];
          showToast(
            lang === 'fr'
              ? `🗝️ ${hs.label.fr} collectée ! (${nextKeys.length}/3)`
              : `🗝️ ${hs.label.en} collected! (${nextKeys.length}/3)`
          );
          return { ...prev, keys: nextKeys };
        });
        return;
      }

      if (hs.kind === 'fragment' && hs.itemId) {
        cinematicAudio.playChime('collect');
        setGameState((prev) => {
          if (prev.fragments.includes(hs.itemId!)) return prev;
          const nextFrags = [...prev.fragments, hs.itemId!];
          showToast(
            lang === 'fr'
              ? `✨ ${hs.label.fr} collecté ! (${nextFrags.length}/4)`
              : `✨ ${hs.label.en} collected! (${nextFrags.length}/4)`
          );
          return { ...prev, fragments: nextFrags };
        });
        return;
      }

      if (hs.kind === 'skill-card' && hs.itemId) {
        cinematicAudio.playChime('collect');
        setGameState((prev) => {
          if (prev.skillCards.includes(hs.itemId!)) return prev;
          return { ...prev, skillCards: [...prev.skillCards, hs.itemId!] };
        });
        setInspector({
          kind: 'skill-card',
          skill: publishedSkills[hs.skillIndex ?? 0] || null,
          label: hs.label[lang],
        });
        return;
      }

      if (hs.kind === 'vault') {
        cinematicAudio.playChime('click');
        setVaultModalOpen(true);
      }
    },
    [
      lang,
      navigateToSpace,
      publishedCertifications,
      publishedProjects,
      publishedSkills,
      reducedMotion,
      showToast,
    ]
  );

  const handleUnlockVault = useCallback(() => {
    cinematicAudio.playChime('victory');
    setGameState((prev) => ({ ...prev, vaultUnlocked: true }));
    controllerRef.current?.setVaultUnlocked(true);
    showToast(
      lang === 'fr'
        ? '👑 Coffre Secret DR déverrouillé ! La porte champagne s’ouvre.'
        : '👑 DR Secret Vault unlocked! The champagne vault door swings open.'
    );
  }, [lang, showToast]);

  const toggleFullscreen = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  if (!open) return null;

  const currentSpaceMeta =
    CINEMATIC_SPACES.find((s) => s.id === activeSpace) || CINEMATIC_SPACES[0];
  const currentRoomHotspots = TOWER_HOTSPOTS.filter((h) => h.spaceId === activeSpace);
  const collectedSet = new Set([
    ...gameState.keys,
    ...gameState.fragments,
    ...gameState.skillCards,
  ]);
  const watchProgressPct =
    totalWatchDuration > 0
      ? Math.min(100, (watchElapsedSec / totalWatchDuration) * 100)
      : 0;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[110] flex flex-col bg-midnight-950 text-ivory overflow-hidden select-none"
      data-testid="digital-twin-modal"
    >
      {/* MINIMAL UNCLUTTERED LUXURY TOP HUD */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-sigpink/25 bg-midnight-950/90 backdrop-blur-xl">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={handleBackSpace}
            data-testid="hud-back-btn"
            title={lang === 'fr' ? 'Retour' : 'Back'}
            className="p-2 rounded-full border border-sigpink/30 text-ballet hover:bg-burgundy/40 hover:text-ivory transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => switchMode('intro')}
            data-testid="hud-home-btn"
            title={lang === 'fr' ? 'Accueil Tour DR' : 'DR Tower Intro'}
            className="p-2 rounded-full border border-sigpink/30 text-ballet hover:bg-burgundy/40 hover:text-ivory transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>
          <div className="hidden md:flex flex-col leading-tight pl-1">
            <span className="font-display text-sm font-semibold text-ivory tracking-wide">
              DR — MY WORLD, YOUR EXPERIENCE
            </span>
            <span className="text-[10px] font-mono text-champagne">
              {currentSpaceMeta.floor} · {currentSpaceMeta.title[lang]}
            </span>
          </div>
        </div>

        {/* Center: 3 Ultra-Intuitive Mode Switcher */}
        <div
          className="flex items-center gap-1 p-1 rounded-full bg-midnight-900/90 border border-sigpink/30"
          role="tablist"
          aria-label="Visit modes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'watch'}
            data-testid="mode-watch-btn"
            onClick={() => switchMode('watch')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === 'watch'
                ? 'bg-gradient-to-r from-deeprose to-burgundy text-ivory shadow-sm border border-champagne/40'
                : 'text-ballet hover:text-ivory'
            }`}
          >
            <Film className="w-3.5 h-3.5 text-champagne" />
            <span>Watch</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'play'}
            data-testid="mode-play-btn"
            onClick={() => switchMode('play')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === 'play'
                ? 'bg-gradient-to-r from-deeprose to-burgundy text-ivory shadow-sm border border-champagne/40'
                : 'text-ballet hover:text-ivory'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 text-champagne" />
            <span>Play</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quick'}
            data-testid="mode-quick-btn"
            onClick={() => switchMode('quick')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === 'quick'
                ? 'bg-gradient-to-r from-deeprose to-burgundy text-ivory shadow-sm border border-champagne/40'
                : 'text-ballet hover:text-ivory'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-champagne" />
            <span>Quick</span>
          </button>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="hud-destinations-btn"
            onClick={() => setDestinationsOpen((v) => !v)}
            className="px-2.5 py-1.5 rounded-full border border-sigpink/30 text-xs text-ballet hover:border-champagne hover:text-ivory inline-flex items-center gap-1.5"
          >
            <Map className="w-3.5 h-3.5 text-champagne" />
            <span className="hidden sm:inline">{lang === 'fr' ? 'Salles' : 'Map'}</span>
          </button>

          <div className="hidden lg:flex items-center gap-0.5 p-0.5 rounded-full border border-sigpink/25 bg-midnight-900/70">
            {(['morning', 'golden', 'midnight'] as TowerAmbiance[]).map((amb) => (
              <button
                key={amb}
                type="button"
                data-testid={`ambiance-${amb}-btn`}
                title={AMBIANCE_CONFIG[amb].label[lang]}
                onClick={() => setAmbiance(amb)}
                className={`p-1.5 rounded-full transition-all ${
                  ambiance === amb
                    ? 'bg-champagne text-midnight-950'
                    : 'text-ballet hover:text-ivory'
                }`}
              >
                {amb === 'morning' ? (
                  <Sun className="w-3.5 h-3.5" />
                ) : amb === 'golden' ? (
                  <Sunset className="w-3.5 h-3.5" />
                ) : (
                  <Moon className="w-3.5 h-3.5" />
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="toggle-2d-btn"
            onClick={() => {
              setRenderMode((prev) => (prev === '2d' ? 'high' : '2d'));
              setReducedMotion((prev) => (renderMode === '2d' ? false : prev));
            }}
            title={lang === 'fr' ? 'Basculer 3D / Panorama 2D léger' : 'Toggle 3D / Lite 2D Panorama'}
            className={`px-2.5 py-1.5 rounded-full border text-[11px] font-mono transition-colors ${
              is2D
                ? 'bg-champagne text-midnight-950 border-champagne font-semibold'
                : 'border-sigpink/30 text-ballet hover:text-ivory'
            }`}
          >
            {is2D ? '2D' : '3D'}
          </button>

          <button
            type="button"
            data-testid="hud-sound-btn"
            onClick={() => setSoundOn((v) => !v)}
            title={soundOn ? 'Mute' : 'Enable Ambient Sound'}
            className={`p-2 rounded-full border transition-colors ${
              soundOn
                ? 'bg-champagne/20 border-champagne text-champagne'
                : 'border-sigpink/30 text-ballet hover:text-ivory'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            data-testid="fullscreen-btn"
            onClick={toggleFullscreen}
            title={lang === 'fr' ? 'Plein écran' : 'Fullscreen'}
            className="hidden sm:inline-flex p-2 rounded-full border border-sigpink/30 text-ballet hover:text-ivory"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            data-testid="exit-twin-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-burgundy/80 hover:bg-deeprose border border-sigpink/40 text-xs font-semibold text-ivory"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'fr' ? 'Quitter' : 'Exit'}</span>
          </button>
        </div>
      </header>

      {/* MAIN 3D / 2D INTERACTIVE VIEWPORT */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {is2D ? (
          <Panorama2DStage
            lang={lang}
            activeSpace={activeSpace}
            mode={mode}
            collectedItems={collectedSet}
            onSelectSpace={(sp) => navigateToSpace(sp)}
            onTriggerHotspot={handleHotspotClick}
          />
        ) : (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {toastMsg && (
          <div
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-midnight-950/90 border border-champagne/60 text-xs font-medium text-champagne shadow-xl backdrop-blur-md"
            data-testid="twin-toast"
          >
            {toastMsg}
          </div>
        )}

        {/* CINEMATIC EXTERIOR INTRO OVERLAY */}
        {mode === 'intro' && (
          <div
            className="absolute inset-0 z-20 flex flex-col items-center justify-between p-5 sm:p-8 bg-gradient-to-t from-midnight-950/88 via-midnight-950/20 to-midnight-950/55"
            data-testid="cinematic-intro-overlay"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-midnight-950/75 border border-champagne/45 backdrop-blur-md text-[11px] font-mono tracking-widest uppercase text-champagne">
              <Crown className="w-3.5 h-3.5" />
              <span>DR HEADQUARTERS · THE PINK FINANCIAL TOWER</span>
            </div>

            <div className="max-w-2xl text-center space-y-4 mt-auto mb-6 rounded-3xl bg-midnight-950/65 border border-champagne/30 backdrop-blur-md px-6 py-6 shadow-2xl">
              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ivory drop-shadow-lg">
                  DR — MY WORLD, YOUR EXPERIENCE
                </h2>
                <p className="text-sm sm:text-base text-ballet font-medium">
                  One click. One journey. Welcome to Douae’s world.
                </p>
                <p className="text-xs sm:text-sm text-ivory/80 max-w-lg mx-auto">
                  {lang === 'fr'
                    ? 'Regarde la visite cinématographique comme un film ou clique simplement sur les éléments lumineux rose gold pour explorer la tour.'
                    : 'Watch the guided cinematic film or simply click glowing rose-gold elements to explore the tower — zero complex controls.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={isIntroTransitioning}
                  data-testid="start-experience-btn"
                  onClick={() => handleStartExperience('watch')}
                  className="px-7 py-3.5 rounded-full bg-gradient-to-r from-champagne via-[#ECCEA6] to-champagne text-midnight-950 font-semibold text-sm shadow-[0_0_32px_rgba(217,183,140,0.45)] hover:scale-[1.02] transition-transform inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isIntroTransitioning
                      ? lang === 'fr'
                        ? 'Ouverture des portes...'
                        : 'Opening Glass Doors...'
                      : 'START EXPERIENCE'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="start-play-btn"
                  onClick={() => handleStartExperience('play')}
                  className="px-5 py-3.5 rounded-full bg-burgundy/80 hover:bg-deeprose border border-sigpink/50 text-ivory font-semibold text-sm inline-flex items-center gap-2 backdrop-blur-md transition-colors"
                >
                  <Gamepad2 className="w-4 h-4 text-champagne" />
                  <span>Play My World</span>
                </button>

                <button
                  type="button"
                  data-testid="skip-intro-btn"
                  onClick={handleSkipIntro}
                  className="px-4 py-3.5 rounded-full bg-midnight-950/75 hover:bg-midnight-900 border border-sigpink/35 text-ballet text-xs font-medium backdrop-blur-md"
                >
                  {lang === 'fr' ? 'Passer l’intro' : 'Skip Intro'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-ballet/85">
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-midnight-950/70 border border-sigpink/30 hover:border-champagne"
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5 text-champagne" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>
                  {soundOn
                    ? lang === 'fr'
                      ? 'Ambiance sonore activée'
                      : 'Ambient Sound On'
                    : lang === 'fr'
                      ? 'Activer l’ambiance sonore'
                      : 'Enable Ambient Sound'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('quick')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-midnight-950/70 border border-sigpink/30 hover:border-champagne"
              >
                <Compass className="w-3.5 h-3.5 text-champagne" />
                <span>{lang === 'fr' ? 'Accès rapide Recruteur' : 'Recruiter Quick Explore'}</span>
              </button>
            </div>
          </div>
        )}

        {/* MODE 1 — WATCH MY WORLD */}
        {mode === 'watch' && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-midnight-950/80 border border-champagne/40 backdrop-blur-md text-xs">
                <Film className="w-3.5 h-3.5 text-champagne" />
                <span className="font-semibold text-ivory">{currentWatchInfo.scene.title[lang]}</span>
                <span className="font-mono text-[10px] text-champagne">
                  {currentWatchInfo.scene.index + 1}/{storyboard.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => switchMode('play')}
                className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-burgundy/85 hover:bg-deeprose border border-sigpink/45 text-xs font-semibold text-ivory backdrop-blur-md"
              >
                {lang === 'fr' ? 'Prendre le contrôle' : 'Take Control'}
              </button>
            </div>

            {currentWatchInfo.scene.isFinale && (
              <div className="my-auto">
                <FinaleIdentityCard
                  lang={lang}
                  profile={data.profile}
                  projectsCount={publishedProjects.length}
                  certsCount={publishedCertifications.length}
                  onOpenCv={() => {
                    onClose();
                    onOpenDynamicCv();
                  }}
                  onGoProjects={() => {
                    onClose();
                    onNavigate('projects');
                  }}
                  onGoContact={() => {
                    onClose();
                    onNavigate('contact');
                  }}
                  onSwitchToPlay={() => switchMode('play')}
                />
              </div>
            )}

            <div className="space-y-3 mt-auto">
              {subtitlesOn && (
                <div
                  className="mx-auto max-w-2xl text-center px-4 py-2 rounded-2xl bg-midnight-950/82 border border-sigpink/30 backdrop-blur-md text-xs sm:text-sm text-ivory shadow-lg"
                  data-testid="watch-subtitle-box"
                >
                  {currentWatchInfo.scene.subtitle[lang]}
                </div>
              )}

              {chaptersOpen && (
                <div
                  className="pointer-events-auto mx-auto max-w-2xl rounded-2xl border border-champagne/40 bg-midnight-950/95 backdrop-blur-xl p-3 grid sm:grid-cols-2 gap-1.5 shadow-2xl max-h-56 overflow-y-auto"
                  data-testid="watch-chapters-menu"
                >
                  {storyboard.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      data-testid={`chapter-item-${sc.index}`}
                      onClick={() => jumpToChapter(sc.index)}
                      className={`text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 ${
                        currentWatchInfo.scene.index === sc.index
                          ? 'bg-burgundy/80 border border-champagne/50 text-ivory font-semibold'
                          : 'bg-midnight-900/70 text-ballet hover:bg-burgundy/40'
                      }`}
                    >
                      <span className="truncate">{sc.title[lang]}</span>
                      <span className="font-mono text-[10px] text-champagne">{sc.durationSec}s</span>
                    </button>
                  ))}
                </div>
              )}

              <div
                className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-sigpink/35 bg-midnight-950/90 backdrop-blur-xl px-4 py-3 shadow-2xl space-y-2.5"
                data-testid="watch-player-bar"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-champagne w-9">
                    {Math.floor(watchElapsedSec)}s
                  </span>
                  <div
                    role="slider"
                    aria-label="Timeline progress"
                    aria-valuemin={0}
                    aria-valuemax={totalWatchDuration}
                    aria-valuenow={Math.round(watchElapsedSec)}
                    tabIndex={0}
                    data-testid="watch-progress-bar"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      setWatchElapsedSec(ratio * totalWatchDuration);
                    }}
                    className="relative flex-1 h-2.5 rounded-full bg-midnight-900 border border-sigpink/25 cursor-pointer overflow-hidden"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-sigpink via-champagne to-ballet transition-all duration-100"
                      style={{ width: `${watchProgressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-ballet/75 w-9 text-right">
                    {totalWatchDuration}s
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="watch-prev-btn"
                      onClick={() => jumpToChapter(currentWatchInfo.scene.index - 1)}
                      title={lang === 'fr' ? 'Scène précédente' : 'Previous Scene'}
                      className="p-2 rounded-full border border-sigpink/30 text-ballet hover:text-ivory hover:border-champagne"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      data-testid="watch-play-pause-btn"
                      onClick={() => {
                        if (watchElapsedSec >= totalWatchDuration) {
                          setWatchElapsedSec(0);
                          setWatchPlaying(true);
                        } else {
                          setWatchPlaying((p) => !p);
                        }
                      }}
                      className="px-4 py-2 rounded-full bg-champagne text-midnight-950 font-semibold text-xs inline-flex items-center gap-1.5"
                    >
                      {watchPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>{lang === 'fr' ? 'Pause' : 'Pause'}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{lang === 'fr' ? 'Lecture' : 'Play'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="watch-next-btn"
                      onClick={() => jumpToChapter(currentWatchInfo.scene.index + 1)}
                      title={lang === 'fr' ? 'Scène suivante' : 'Next Scene'}
                      className="p-2 rounded-full border border-sigpink/30 text-ballet hover:text-ivory hover:border-champagne"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="watch-chapters-btn"
                      onClick={() => setChaptersOpen((v) => !v)}
                      className={`px-3 py-1.5 rounded-full border text-xs inline-flex items-center gap-1.5 ${
                        chaptersOpen
                          ? 'bg-burgundy border-champagne text-ivory'
                          : 'border-sigpink/30 text-ballet hover:text-ivory'
                      }`}
                    >
                      <ListVideo className="w-3.5 h-3.5 text-champagne" />
                      <span>{lang === 'fr' ? 'Chapitres' : 'Chapters'}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="watch-subtitles-btn"
                      onClick={() => setSubtitlesOn((v) => !v)}
                      title={lang === 'fr' ? 'Sous-titres' : 'Subtitles'}
                      className={`p-2 rounded-full border ${
                        subtitlesOn
                          ? 'bg-champagne/20 border-champagne text-champagne'
                          : 'border-sigpink/30 text-ballet'
                      }`}
                    >
                      <Captions className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      data-testid="watch-narration-btn"
                      onClick={() => setNarrationOn((v) => !v)}
                      title={lang === 'fr' ? 'Narration vocale facultative' : 'Optional Voice Narration'}
                      className={`p-2 rounded-full border ${
                        narrationOn
                          ? 'bg-champagne/20 border-champagne text-champagne'
                          : 'border-sigpink/30 text-ballet'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2 — PLAY MY WORLD */}
        {mode === 'play' && (
          <>
            {showTutorial && (
              <div
                className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-midnight-950/90 border border-champagne/60 text-xs sm:text-sm font-medium text-ivory shadow-2xl backdrop-blur-md flex items-center gap-2"
                data-testid="play-tutorial-pill"
              >
                <Sparkles className="w-4 h-4 text-champagne shrink-0" />
                <span>
                  {lang === 'fr'
                    ? '« Cliquez sur les éléments lumineux pour explorer mon univers. »'
                    : '"Click glowing elements to explore my world."'}
                </span>
              </div>
            )}

            {!is2D &&
              projectedHotspots.map((pin) => {
                if (!pin.visible) return null;
                const hs = TOWER_HOTSPOTS.find((h) => h.id === pin.id);
                if (!hs) return null;
                const collected = hs.itemId ? collectedSet.has(hs.itemId) : false;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    data-testid={`hotspot-pin-${hs.id}`}
                    onClick={() => handleHotspotClick(hs)}
                    style={{ left: pin.x, top: pin.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold backdrop-blur-md transition-transform hover:scale-105 shadow-[0_0_24px_rgba(232,141,178,0.55)] ${
                      collected
                        ? 'bg-champagne/25 border-champagne/60 text-champagne'
                        : 'bg-midnight-950/85 border-sigpink text-ivory hover:border-champagne'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-champagne animate-ping absolute -left-0.5 opacity-60" />
                    <span className="relative w-2 h-2 rounded-full bg-champagne shrink-0" />
                    <span className="whitespace-nowrap">{hs.label[lang]}</span>
                  </button>
                );
              })}

            <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="inventory-btn"
                onClick={() => setInventoryOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-midnight-950/85 border border-champagne/45 backdrop-blur-md text-xs font-semibold text-ivory hover:border-champagne shadow-lg"
              >
                <Backpack className="w-3.5 h-3.5 text-champagne" />
                <span>
                  🗝️ {gameState.keys.length}/{ALL_KEY_IDS.length} · ✨ {gameState.fragments.length}/
                  {ALL_FRAGMENT_IDS.length}
                </span>
              </button>

              {!is2D && (
                <button
                  type="button"
                  data-testid="toggle-keyboard-btn"
                  onClick={() => {
                    setKeyboardEnabled((v) => !v);
                    showToast(
                      !keyboardEnabled
                        ? lang === 'fr'
                          ? 'Option avancée clavier (WASD / Flèches) activée.'
                          : 'Advanced keyboard option (WASD / Arrows) enabled.'
                        : lang === 'fr'
                          ? 'Navigation 100 % point-and-click.'
                          : '100% point-and-click mode.'
                    );
                  }}
                  title={lang === 'fr' ? 'Option avancée clavier (facultative)' : 'Optional advanced keyboard'}
                  className={`p-2 rounded-full border backdrop-blur-md transition-colors ${
                    keyboardEnabled
                      ? 'bg-champagne text-midnight-950 border-champagne'
                      : 'bg-midnight-950/75 border-sigpink/30 text-ballet hover:text-ivory'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
              <div className="pointer-events-auto max-w-4xl w-full rounded-2xl border border-sigpink/35 bg-midnight-950/88 backdrop-blur-xl px-3.5 py-2.5 shadow-2xl">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-champagne font-semibold">
                      {currentSpaceMeta.floor}
                    </span>
                    <span className="font-display font-semibold text-ivory">
                      {currentSpaceMeta.title[lang]}
                    </span>
                  </div>
                  <span className="text-[10px] text-ballet/75 hidden sm:inline">
                    {lang === 'fr'
                      ? 'Glisse pour regarder autour · Clique un élément lumineux'
                      : 'Drag to look around · Click any glowing element'}
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {currentRoomHotspots.map((hs) => {
                    const done = hs.itemId ? collectedSet.has(hs.itemId) : false;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        data-testid={`hotspot-dock-${hs.id}`}
                        onClick={() => handleHotspotClick(hs)}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                          done
                            ? 'bg-champagne/15 border-champagne/50 text-champagne'
                            : 'bg-midnight-900/80 border-sigpink/40 text-ivory hover:border-champagne hover:bg-burgundy/50'
                        }`}
                      >
                        {hs.kind === 'key' ? (
                          <KeyRound className="w-3.5 h-3.5 text-champagne" />
                        ) : hs.kind === 'door' ? (
                          <DoorOpen className="w-3.5 h-3.5 text-sigpink" />
                        ) : hs.kind === 'vault' ? (
                          <Lock className="w-3.5 h-3.5 text-champagne" />
                        ) : hs.kind === 'diploma' ? (
                          <Award className="w-3.5 h-3.5 text-champagne" />
                        ) : hs.kind === 'dossier' ? (
                          <FolderKanban className="w-3.5 h-3.5 text-sigpink" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-champagne" />
                        )}
                        <span>{hs.label[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* MODE 3 — QUICK EXPLORE */}
        {mode === 'quick' && (
          <div
            className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-center gap-2"
            data-testid="quick-explore-bar"
          >
            <div className="pointer-events-auto max-w-5xl w-full rounded-3xl border border-champagne/40 bg-midnight-950/90 backdrop-blur-xl p-4 shadow-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-champagne">
                    {lang === 'fr' ? 'MODE 3 · ACCÈS RAPIDE RECRUTEUR' : 'MODE 3 · RECRUITER QUICK EXPLORE'}
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-ivory">
                    {currentSpaceMeta.floor} · {currentSpaceMeta.title[lang]}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="quick-cv-btn"
                    onClick={() => {
                      onClose();
                      onOpenDynamicCv();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-champagne text-midnight-950 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'CV Dynamique' : 'Dynamic CV'}
                  </button>
                  <button
                    type="button"
                    data-testid="quick-projects-btn"
                    onClick={() => {
                      onClose();
                      onNavigate('projects');
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-deeprose text-ivory text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FolderKanban className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Projets' : 'Projects'}
                  </button>
                  <button
                    type="button"
                    data-testid="quick-contact-btn"
                    onClick={() => {
                      onClose();
                      onNavigate('contact');
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-burgundy/80 border border-sigpink/40 text-ivory text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Contact
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGame(0);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-midnight-900 border border-sigpink/35 text-ballet text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5 text-champagne" />
                    5 Missions
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CINEMATIC_SPACES.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    data-testid={`quick-space-${sp.id}`}
                    onClick={() => navigateToSpace(sp.id)}
                    className={`shrink-0 px-3 py-2 rounded-xl border text-left transition-all ${
                      activeSpace === sp.id
                        ? 'bg-burgundy/85 border-champagne text-ivory'
                        : 'bg-midnight-900/75 border-sigpink/25 text-ballet hover:border-champagne/60'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-champagne">{sp.floor}</div>
                    <div className="text-xs font-semibold whitespace-nowrap">{sp.title[lang]}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SLIDE-OVER DESTINATIONS MAP DRAWER */}
        {destinationsOpen && (
          <div
            className="absolute top-3 right-3 z-30 w-72 max-h-[82%] overflow-y-auto rounded-3xl border border-champagne/40 bg-midnight-950/95 backdrop-blur-xl p-4 shadow-2xl space-y-3"
            data-testid="destinations-drawer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-champagne">
                {lang === 'fr' ? 'Carte des destinations' : 'Destinations Map'}
              </span>
              <button
                type="button"
                onClick={() => setDestinationsOpen(false)}
                className="p-1 rounded-full text-ballet hover:text-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {CINEMATIC_SPACES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    if (mode === 'intro' || mode === 'watch') setMode('play');
                    navigateToSpace(sp.id);
                    setDestinationsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    activeSpace === sp.id
                      ? 'bg-burgundy/80 border-champagne text-ivory'
                      : 'bg-midnight-900/70 border-sigpink/20 text-ballet hover:border-sigpink/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-champagne">{sp.floor}</div>
                    <div className="text-xs font-semibold truncate">{sp.title[lang]}</div>
                  </div>
                  <Building2 className="w-3.5 h-3.5 text-champagne shrink-0" />
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-sigpink/20 text-[10px] text-ballet/75">
              {lang === 'fr'
                ? `Salles explorées : ${Math.min(8, gameState.visited.length)}/${INTERIOR_SPACES.length}`
                : `Rooms explored: ${Math.min(8, gameState.visited.length)}/${INTERIOR_SPACES.length}`}
            </div>
          </div>
        )}
      </div>

      {/* INTERACTIVE MODALS */}
      {vaultModalOpen && (
        <VaultPuzzleModal
          lang={lang}
          keysCount={gameState.keys.length}
          fragmentsCount={gameState.fragments.length}
          vaultUnlocked={gameState.vaultUnlocked}
          onUnlock={handleUnlockVault}
          onClose={() => setVaultModalOpen(false)}
          onOpenCv={() => {
            onClose();
            onOpenDynamicCv();
          }}
        />
      )}

      {inventoryOpen && (
        <InventoryModal
          lang={lang}
          collectedKeys={gameState.keys}
          collectedFragments={gameState.fragments}
          collectedSkillCards={gameState.skillCards}
          visitedSpaces={gameState.visited}
          vaultUnlocked={gameState.vaultUnlocked}
          onClose={() => setInventoryOpen(false)}
          onGoToVault={() => {
            setMode('play');
            navigateToSpace('vault');
          }}
        />
      )}

      {inspector && (
        <ObjectInspectorModal
          lang={lang}
          payload={inspector}
          projectsCount={publishedProjects.length}
          certsCount={publishedCertifications.length}
          skillsCount={publishedSkills.length}
          activeSpace={activeSpace}
          onClose={() => {
            setInspector(null);
            controllerRef.current?.setElevatorDoorsOpen(false);
            controllerRef.current?.resetView();
          }}
          onSelectSpace={(sp) => navigateToSpace(sp)}
          onOpenProject={(projectId) => {
            onClose();
            onSelectProject(projectId);
          }}
          onOpenDynamicCv={() => {
            onClose();
            onOpenDynamicCv();
          }}
        />
      )}
    </div>
  );
};

export default DigitalTwinOffice;
