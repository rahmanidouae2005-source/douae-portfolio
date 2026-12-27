import React from 'react';
import { Crown, Gamepad2, Gem, Play, Sparkles, Swords, Trophy } from 'lucide-react';
import { Lang } from '../data/types';
import { POWERS, QuestSaveData } from '../game/types';
import { WORLDS } from '../game/worlds';

interface DouaeQuestSectionProps {
  lang: Lang;
  save: QuestSaveData;
  onEnterWorld: (startScreen?: 'title' | 'map') => void;
}

export const DouaeQuestSection: React.FC<DouaeQuestSectionProps> = ({
  lang,
  save,
  onEnterWorld,
}) => {
  const crystalsCount = save.crystals.length;
  const completedCount = save.completedWorlds.length;

  return (
    <section
      id="douae-quest"
      className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl">
        <div className="relative rounded-3xl border border-indigo-500/35 bg-gradient-to-br from-slate-950 via-[#0e1530] to-slate-950 p-6 sm:p-10 shadow-2xl overflow-hidden">
          {/* Subtle animated FinTech glow orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl animate-pulse"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl animate-pulse"
          />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* Left copy & CTA */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 text-xs font-mono tracking-wider uppercase">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>
                  {lang === 'fr'
                    ? 'V4 · JEU VIDÉO D’AVENTURE 2D JOUABLE (60 FPS)'
                    : 'V4 · PLAYABLE 2D ADVENTURE VIDEO GAME (60 FPS)'}
                </span>
              </div>

              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                  DOUAE QUEST
                  <span className="block text-lg sm:text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-amber-300 mt-1">
                    The Rise of a Financial Engineer
                  </span>
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 italic">
                  « Every skill is a power. Every challenge is a new level. »
                </p>
                <p className="mt-3 text-sm text-slate-300/90 leading-relaxed max-w-2xl">
                  {lang === 'fr'
                    ? 'Incarne mon avatar 2D à travers 6 mondes originaux (EMSI Campus, Finance City, Data Universe, Risk Guardian, Quantum Market, Beyond Limits). Saute, explore, débloque 6 pouvoirs issus de mes vraies compétences, collecte des reliques CV et affronte les boss finaux.'
                    : 'Play as my stylized 2D avatar across 6 original worlds (EMSI Campus, Finance City, Data Universe, Risk Guardian, Quantum Market, Beyond Limits). Jump, explore, unlock 6 real-skill powers, collect authentic CV relics, and defeat each world boss.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterWorld('title')}
                  data-testid="enter-my-world-btn"
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 text-slate-950 font-display font-bold text-sm sm:text-base shadow-lg shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.99] transition"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>ENTER MY WORLD</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEnterWorld('map')}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 text-sm font-semibold transition"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{lang === 'fr' ? 'Carte des 6 mondes' : '6-World Map'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400">
                {lang === 'fr'
                  ? '100 % facultatif · Chargé à la demande · Clavier & commandes tactiles · Mode Jury inclus pour tester les 6 mondes.'
                  : '100% optional · Lazy-loaded · Keyboard & mobile touch controls · Jury Mode included to test all 6 worlds.'}
              </p>
            </div>

            {/* Right interactive preview card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-400" />
                    {lang === 'fr' ? 'PROGRESSION LOCALE' : 'LOCAL PROGRESS'}
                  </span>
                  <span className="text-slate-400">
                    {completedCount}/6 {lang === 'fr' ? 'mondes' : 'worlds'}
                  </span>
                </div>

                {/* 6 Crystals preview */}
                <div className="grid grid-cols-3 gap-2">
                  {POWERS.map((pw) => {
                    const owned = save.crystals.includes(pw.id);
                    return (
                      <div
                        key={pw.id}
                        className={`rounded-xl border px-2.5 py-2 text-center transition ${
                          owned
                            ? 'border-cyan-400/50 bg-cyan-500/10 text-white'
                            : 'border-slate-800 bg-slate-950/70 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1 text-[10px] font-mono">
                          <Gem className="w-3 h-3" style={{ color: pw.color }} />
                          <span>[{pw.key}]</span>
                        </div>
                        <div className="text-[11px] font-semibold truncate mt-0.5">
                          {pw.shortLabel[lang]}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mini worlds list */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {WORLDS.map((w) => {
                    const cleared = save.completedWorlds.includes(w.id);
                    return (
                      <div
                        key={w.id}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800/80"
                      >
                        <span className="font-mono text-slate-300 truncate">
                          <span style={{ color: w.theme.accent }}>{w.code}</span>{' '}
                          {w.title.en.replace(`WORLD ${w.id} — `, '')}
                        </span>
                        {cleared && <Trophy className="w-3 h-3 text-amber-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-indigo-400" />
                    6 Boss · 6 Reliques CV
                  </span>
                  <span>
                    {crystalsCount}/6 {lang === 'fr' ? 'Cristaux' : 'Crystals'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
