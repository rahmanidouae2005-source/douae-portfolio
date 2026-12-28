import React, { Suspense, lazy, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Gamepad2,
  KeyRound,
  SearchCheck,
  ShieldAlert,
  Smartphone,
  Sparkles,
  TimerOff,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Lang } from '../data/types';
import {
  ArcadeDifficulty,
  ArcadeSettings,
  GameId,
  GamificationState,
  VAULT_FRAGMENTS,
  VaultFragmentId,
} from '../utils/gamification';
import { playClick, triggerHaptic } from '../utils/soundFx';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

const EscapeRoomGame = lazy(() => import('./arcade/EscapeRoomGame'));
const FraudDetectiveGame = lazy(() => import('./arcade/FraudDetectiveGame'));
const TradingBattleGame = lazy(() => import('./arcade/TradingBattleGame'));
const FinancialGeniusGame = lazy(() => import('./arcade/FinancialGeniusGame'));

interface FinancialArcadeProps {
  lang: Lang;
  gamification: GamificationState;
  onUpdateSettings: (patch: Partial<ArcadeSettings>) => void;
  onGameComplete: (gameId: GameId, result: { score: number; xp: number; won: boolean }) => void;
  onCollectFragment: (id: VaultFragmentId) => void;
  onOpenVault: () => void;
  onSelectProject: (projectId: string) => void;
}

export const FinancialArcade: React.FC<FinancialArcadeProps> = ({
  lang,
  gamification,
  onUpdateSettings,
  onGameComplete,
  onCollectFragment,
  onOpenVault,
  onSelectProject,
}) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const { settings } = gamification;

  const launchGame = (id: GameId) => {
    playClick(settings.soundEnabled);
    triggerHaptic(settings.hapticEnabled, 18);
    setActiveGame(id);
  };

  const GAMES: {
    id: GameId;
    badge: string;
    title: { fr: string; en: string };
    subtitle: { fr: string; en: string };
    desc: { fr: string; en: string };
    xpTag: string;
    accent: string;
    border: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'escape-room',
      badge: 'FLAGSHIP · 6 MISSIONS',
      title: { fr: 'MISSION: SURVIVAL', en: 'MISSION: SURVIVAL' },
      subtitle: { fr: 'Financial Escape Room · The Last 5 Minutes', en: 'Financial Escape Room · The Last 5 Minutes' },
      desc: {
        fr: 'Dirigez une entreprise fictive au bord de la faillite : crise BFR, anomalie comptable, contrôle interne, choc macro, financement et Conseil.',
        en: 'Lead a fictional company on the brink: liquidity squeeze, accounting anomaly, internal controls, market shock, financing & Board turnaround.',
      },
      xpTag: '+100 à +180 XP',
      accent: 'text-cyan-400',
      border: 'hover:border-cyan-400/70',
      icon: <ShieldAlert className="w-5 h-5 text-cyan-400" />,
    },
    {
      id: 'fraud-detective',
      badge: 'FORENSIC · 6 PIÈCES',
      title: { fr: 'THE FRAUD DETECTIVE', en: 'THE FRAUD DETECTIVE' },
      subtitle: { fr: 'Enquête Comptable, Loupe & Contrôle Interne', en: 'Forensic Audit, Magnifier & Internal Controls' },
      desc: {
        fr: 'Comparez 6 pièces fictives côte à côte, activez la loupe, reliez les 3 anomalies sur le tableau d’enquête et bâtissez la cartographie 5×5.',
        en: 'Compare 6 fictional documents side by side, toggle the magnifier, pin 3 real anomalies on the board, and uncover the 5×5 risk map.',
      },
      xpTag: '+80 à +125 XP',
      accent: 'text-amber-400',
      border: 'hover:border-amber-400/70',
      icon: <SearchCheck className="w-5 h-5 text-amber-400" />,
    },
    {
      id: 'trading-battle',
      badge: 'QUANT · 100 000 MAD',
      title: { fr: 'TRADING BATTLE', en: 'TRADING BATTLE' },
      subtitle: { fr: 'Simulation Multi-Actifs · 5 Tours & Benchmark', en: 'Multi-Asset Simulation · 5 Turns & Benchmark' },
      desc: {
        fr: 'Réallouez 100 000 MAD virtuels face à 5 chocs économiques. Suivez VaR 95 %, Drawdown, Diversification HHI et Ratio de Sharpe.',
        en: 'Rebalance 100,000 virtual MAD across 5 economic shocks. Track 95% VaR, Max Drawdown, HHI Diversification, and Sharpe Ratio.',
      },
      xpTag: '+80 à +120 XP',
      accent: 'text-emerald-400',
      border: 'hover:border-emerald-400/70',
      icon: <TrendingUp className="w-5 h-5 text-emerald-400" />,
    },
    {
      id: 'financial-genius',
      badge: 'QUIZ ARENA · 3 JOKERS',
      title: { fr: 'FINANCIAL GENIUS?', en: 'FINANCIAL GENIUS?' },
      subtitle: { fr: 'Culture Financière, Actuariat & 3 Jokers', en: 'Financial Culture, Actuarial Science & 3 Lifelines' },
      desc: {
        fr: 'Grimpez l’échelle pédagogique de 8 paliers avec 50:50, Indice analytique et Avis de l’actuaire (modes Discovery, Analyst et Expert).',
        en: 'Climb the 8-tier pedagogical ladder with 50:50, Analytical Hint, and Actuary Poll across Discovery, Analyst, and Expert modes.',
      },
      xpTag: '+60 à +160 XP',
      accent: 'text-violet-400',
      border: 'hover:border-violet-400/70',
      icon: <BrainCircuit className="w-5 h-5 text-violet-400" />,
    },
  ];

  return (
    <section id="arcade" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 text-xs font-mono uppercase tracking-widest">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>DR — FINANCIAL ARCADE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Play. Think. Decide. Discover.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {lang === 'fr'
              ? 'Un centre de simulations financières et ludiques 100 % interactives. Chaque mission utilise des modèles pédagogiques transparents et renvoie vers mes projets réels.'
              : 'A fully interactive financial simulation & gaming hub. Every mission runs transparent pedagogical models and connects directly to my real CV projects.'}
          </p>
        </div>

        {/* Global Arcade Control Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            {(['discovery', 'analyst', 'expert'] as ArcadeDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                data-testid={`arcade-diff-${d}`}
                onClick={() => {
                  playClick(settings.soundEnabled);
                  onUpdateSettings({ difficulty: d });
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase transition ${
                  settings.difficulty === d
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="arcade-notimer-btn"
            aria-label={lang === 'fr' ? 'Mode sans chrono' : 'No-timer mode'}
            onClick={() => onUpdateSettings({ noTimer: !settings.noTimer })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition ${
              settings.noTimer
                ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <TimerOff className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? 'Sans chrono' : 'No Timer'}</span>
          </button>

          <button
            type="button"
            data-testid="arcade-sound-btn"
            aria-label={lang === 'fr' ? 'Activer ou couper le son' : 'Toggle sound'}
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition ${
              settings.soundEnabled
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{settings.soundEnabled ? (lang === 'fr' ? 'Son ON' : 'SFX ON') : lang === 'fr' ? 'Son OFF' : 'SFX OFF'}</span>
          </button>

          <button
            type="button"
            aria-label={lang === 'fr' ? 'Activer ou désactiver les vibrations' : 'Toggle haptic feedback'}
            onClick={() => onUpdateSettings({ hapticEnabled: !settings.hapticEnabled })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono transition ${
              settings.hapticEnabled
                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'fr' ? 'Haptique' : 'Haptic'}</span>
          </button>

          <VaultFragmentTrigger
            fragmentId="VAR-05"
            code="α-05"
            collected={gamification.vaultFragments.includes('VAR-05')}
            lang={lang}
            onCollect={onCollectFragment}
          />
        </div>
      </div>

      {/* Active Game or Mission Hub */}
      {activeGame ? (
        <Suspense
          fallback={
            <div className="rounded-3xl border border-slate-800 bg-slate-950 text-cyan-300 py-20 text-center font-mono text-xs">
              {lang === 'fr' ? 'Chargement du moteur de jeu...' : 'Loading game engine...'}
            </div>
          }
        >
          {activeGame === 'escape-room' && (
            <EscapeRoomGame
              lang={lang}
              settings={settings}
              onExit={() => setActiveGame(null)}
              onComplete={(r) => onGameComplete('escape-room', r)}
              onSelectProject={onSelectProject}
            />
          )}
          {activeGame === 'fraud-detective' && (
            <FraudDetectiveGame
              lang={lang}
              settings={settings}
              onExit={() => setActiveGame(null)}
              onComplete={(r) => onGameComplete('fraud-detective', r)}
              onSelectProject={onSelectProject}
            />
          )}
          {activeGame === 'trading-battle' && (
            <TradingBattleGame
              lang={lang}
              settings={settings}
              onExit={() => setActiveGame(null)}
              onComplete={(r) => onGameComplete('trading-battle', r)}
              onSelectProject={onSelectProject}
            />
          )}
          {activeGame === 'financial-genius' && (
            <FinancialGeniusGame
              lang={lang}
              settings={settings}
              onExit={() => setActiveGame(null)}
              onComplete={(r) => onGameComplete('financial-genius', r)}
              onSelectProject={onSelectProject}
            />
          )}
        </Suspense>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GAMES.map((g) => {
              const completed = gamification.completedGames.includes(g.id);
              const best = gamification.bestScores[g.id];
              return (
                <div
                  key={g.id}
                  className={`group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/90 p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${g.border}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {g.icon}
                        <span>{g.badge}</span>
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-mono">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{best !== undefined ? `Best ${best}/100` : 'OK'}</span>
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                        {g.title[lang]}
                      </h3>
                      <div className={`text-xs font-medium mt-0.5 ${g.accent}`}>{g.subtitle[lang]}</div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {g.desc[lang]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{g.xpTag}</span>
                    <button
                      type="button"
                      data-testid={`arcade-launch-${g.id}`}
                      onClick={() => launchGame(g.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-semibold text-xs hover:bg-cyan-500 dark:hover:bg-cyan-400 hover:text-slate-950 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'fr' ? 'Jouer la mission' : 'Launch Mission'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Unlock My Portfolio Secret Game Banner */}
          <div className="rounded-3xl border border-fuchsia-500/35 bg-gradient-to-r from-slate-950 via-fuchsia-950/35 to-slate-950 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-fuchsia-300">
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  SECRET GAME · UNLOCK MY PORTFOLIO ({gamification.vaultFragments.length}/{VAULT_FRAGMENTS.length})
                </span>
              </div>
              <h3 className="text-lg font-display font-bold">
                {lang === 'fr'
                  ? 'Réunissez les 5 fragments cachés du portfolio pour ouvrir le Coffre Numérique 3D'
                  : 'Collect all 5 hidden portfolio fragments to open the 3D Digital Vault'}
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl">
                {lang === 'fr'
                  ? 'Chaque fragment est dissimulé près d’une section authentique (Dashboard, IPO Cash Plus, Skills Universe, Assur’Carrière, Arcade) sans jamais bloquer l’accès au CV.'
                  : 'Each fragment is tucked near an authentic section (Dashboard, Cash Plus IPO, Skills Universe, Assur’Carrière, Arcade) without ever blocking CV access.'}
              </p>
            </div>
            <button
              type="button"
              data-testid="arcade-open-vault-btn"
              onClick={onOpenVault}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold text-xs shrink-0 transition"
            >
              <KeyRound className="w-4 h-4" />
              <span>{lang === 'fr' ? 'Ouvrir le Coffre Numérique' : 'Open Digital Vault'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default FinancialArcade;
