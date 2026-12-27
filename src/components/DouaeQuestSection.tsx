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
      className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl">
        <div
          className="relative rounded-3xl border p-6 sm:p-10 shadow-2xl overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, #291827 0%, #4A1935 48%, #291827 100%)',
            borderColor: 'rgba(232, 141, 178, 0.38)',
          }}
        >
          {/* Pearlescent Pink & Champagne Glow Orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl animate-pulse"
            style={{ background: 'rgba(232, 141, 178, 0.25)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl animate-pulse"
            style={{ background: 'rgba(217, 183, 140, 0.20)' }}
          />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* Left copy & CTA */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sigpink/40 bg-sigpink/15 text-ballet text-xs font-mono tracking-wider uppercase">
                <Gamepad2 className="w-3.5 h-3.5 text-champagne" />
                <span>
                  {lang === 'fr'
                    ? 'JEU VIDÉO D’AVENTURE 2D JOUABLE (60 FPS)'
                    : 'PLAYABLE 2D ADVENTURE VIDEO GAME (60 FPS)'}
                </span>
              </div>

              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-ivory">
                  DOUAE QUEST
                  <span className="block editorial-italic font-normal text-xl sm:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-ballet via-sigpink to-champagne mt-1">
                    The Rise of a Financial Engineer
                  </span>
                </h2>
                <p className="mt-3 text-sm sm:text-base text-ballet/90 editorial-italic">
                  « Every skill is a power. Every challenge is a new level. »
                </p>
                <p className="mt-3 text-sm text-ivory/85 leading-relaxed max-w-2xl">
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
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-sigpink via-deeprose to-champagne text-ivory font-semibold text-sm sm:text-base shadow-luxury-glow hover:scale-[1.02] active:scale-[0.99] transition"
                >
                  <Play className="w-4 h-4 fill-ivory" />
                  <span>ENTER MY WORLD</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEnterWorld('map')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-ballet/35 bg-midnight-900/80 text-ivory hover:border-sigpink hover:text-ballet text-sm font-semibold transition"
                >
                  <Sparkles className="w-4 h-4 text-champagne" />
                  <span>{lang === 'fr' ? 'Carte des 6 mondes' : '6-World Map'}</span>
                </button>
              </div>

              <p className="text-[11px] text-ballet/75">
                {lang === 'fr'
                  ? '100 % facultatif · Chargé à la demande · Clavier & commandes tactiles · Mode Jury inclus pour tester les 6 mondes.'
                  : '100% optional · Lazy-loaded · Keyboard & mobile touch controls · Jury Mode included to test all 6 worlds.'}
              </p>
            </div>

            {/* Right interactive preview card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-sigpink/30 bg-midnight-950/75 backdrop-blur-md p-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-ballet flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-champagne" />
                    {lang === 'fr' ? 'PROGRESSION LOCALE' : 'LOCAL PROGRESS'}
                  </span>
                  <span className="text-champagne">
                    {completedCount}/6 {lang === 'fr' ? 'mondes' : 'worlds'}
                  </span>
                </div>

                {/* 6 Crystals preview */}
                <div className="grid grid-cols-3 gap-2">
                  {POWERS.map((pw) => {
                    const unlocked = save.crystals.includes(pw.id);
                    return (
                      <div
                        key={pw.id}
                        className={`rounded-xl border px-2.5 py-2 text-xs transition ${
                          unlocked
                            ? 'border-champagne/50 bg-burgundy/40 text-ivory'
                            : 'border-sigpink/20 bg-midnight-900/70 text-ballet/65'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <Gem className="w-3 h-3" style={{ color: unlocked ? '#D9B78C' : pw.color }} />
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
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-midnight-900/80 border border-sigpink/20"
                      >
                        <span className="font-mono text-ivory/90 truncate">
                          <span style={{ color: '#E88DB2' }}>{w.code}</span>{' '}
                          {w.title.en.replace(`WORLD ${w.id} — `, '')}
                        </span>
                        {cleared && <Trophy className="w-3 h-3 text-champagne shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-sigpink/20 text-[11px] text-ballet/80 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-champagne" />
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
