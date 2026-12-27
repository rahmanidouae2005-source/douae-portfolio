import React from 'react';
import { Award, KeyRound, RotateCcw, Sparkles, Trophy, Volume2, VolumeX, Smartphone, TimerOff, X } from 'lucide-react';
import { Lang } from '../data/types';
import {
  ARCADE_BADGES,
  ArcadeSettings,
  GamificationState,
  VAULT_FRAGMENTS,
  XP_LEVELS,
  getLevelInfo,
} from '../utils/gamification';

interface XpHudProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  state: GamificationState;
  onUpdateSettings: (patch: Partial<ArcadeSettings>) => void;
  onReset: () => void;
  onOpenVault: () => void;
  onNavigate: (sectionId: string) => void;
}

export const XpHud: React.FC<XpHudProps> = ({
  open,
  onClose,
  lang,
  state,
  onUpdateSettings,
  onReset,
  onOpenVault,
  onNavigate,
}) => {
  if (!open) return null;

  const levelInfo = getLevelInfo(state.xp);
  const allFragments = state.vaultFragments.length >= VAULT_FRAGMENTS.length;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Tableau de progression XP' : 'XP Progression Board'}
    >
      <div className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 text-[11px] font-mono uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Progression & Gamification' : 'XP & Gamification'}</span>
            </div>
            <h2 className="mt-2 text-2xl font-display font-bold text-slate-900 dark:text-white">
              {levelInfo.current.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fr'
                ? 'Niveau ' + levelInfo.current.rank + '/5 · ' + state.xp + ' XP symboliques'
                : 'Level ' + levelInfo.current.rank + '/5 · ' + state.xp + ' symbolic XP'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* XP Bar */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {state.xp} XP
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {levelInfo.next
                ? lang === 'fr'
                  ? `Encore ${levelInfo.xpToNext} XP → ${levelInfo.next.name}`
                  : `${levelInfo.xpToNext} XP to ${levelInfo.next.name}`
                : lang === 'fr'
                ? 'Niveau maximal atteint'
                : 'Maximum level reached'}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${levelInfo.progressPct}%`,
                background: `linear-gradient(90deg, #06b6d4, ${levelInfo.current.accent})`,
              }}
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5 pt-2">
            {XP_LEVELS.map((lvl) => {
              const reached = state.xp >= lvl.minXp;
              return (
                <div
                  key={lvl.rank}
                  className={`p-2 rounded-lg border text-center transition ${
                    reached
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold">L{lvl.rank}</div>
                  <div className="text-[9px] leading-tight mt-0.5 truncate" title={lvl.name}>
                    {lvl.name.split(' ')[0]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-cyan-500" />
              <span>
                {lang === 'fr' ? 'Distinctions ludiques' : 'Playful Badges'} ({state.badges.length}/{ARCADE_BADGES.length})
              </span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ARCADE_BADGES.map((badge) => {
              const earned = state.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3 rounded-xl border flex items-start gap-3 transition ${
                    earned
                      ? 'border-cyan-500/35 bg-cyan-500/5'
                      : 'border-slate-200 dark:border-slate-800 opacity-55'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: earned ? `${badge.color}22` : 'rgba(148,163,184,0.12)', color: earned ? badge.color : '#64748b' }}
                  >
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {badge.title[lang]}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {badge.description[lang]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Secret Vault Quick Status */}
        <div className="p-4 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <KeyRound className="w-5 h-5 text-fuchsia-500 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Unlock My Portfolio · {state.vaultFragments.length}/{VAULT_FRAGMENTS.length}{' '}
                {lang === 'fr' ? 'fragments' : 'fragments'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {allFragments
                  ? lang === 'fr'
                    ? 'Tous les fragments sont réunis : le Coffre Numérique 3D est prêt !'
                    : 'All fragments collected: the 3D Digital Vault is ready!'
                  : lang === 'fr'
                  ? 'Explorez le portfolio pour trouver les clés cachées.'
                  : 'Explore the portfolio to discover hidden key fragments.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenVault();
            }}
            className="px-3 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold shrink-0 transition"
          >
            {lang === 'fr' ? 'Ouvrir le Coffre' : 'Open Vault'}
          </button>
        </div>

        {/* Preferences */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !state.settings.soundEnabled })}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition ${
              state.settings.soundEnabled
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {state.settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{lang === 'fr' ? (state.settings.soundEnabled ? 'Son : Activé' : 'Son : Coupé') : state.settings.soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ noTimer: !state.settings.noTimer })}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition ${
              state.settings.noTimer
                ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <TimerOff className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? (state.settings.noTimer ? 'Sans chrono : Oui' : 'Chrono : Actif') : state.settings.noTimer ? 'No Timer: On' : 'Timer: On'}</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ hapticEnabled: !state.settings.hapticEnabled })}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition ${
              state.settings.hapticEnabled
                ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? (state.settings.hapticEnabled ? 'Haptique : Oui' : 'Haptique : Non') : state.settings.hapticEnabled ? 'Haptic: On' : 'Haptic: Off'}</span>
          </button>
        </div>

        {/* Disclaimer + Actions */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md">
            {lang === 'fr'
              ? 'Récompenses ludiques enregistrées localement dans votre navigateur (sans compte). Ces titres ne constituent pas des certifications professionnelles.'
              : 'Playful rewards stored locally in your browser (no account required). These titles are not professional certifications.'}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('arcade');
              }}
              className="px-3 py-1.5 rounded-lg border border-cyan-500/40 text-cyan-600 dark:text-cyan-300 text-xs font-semibold hover:bg-cyan-500/10 transition"
            >
              {lang === 'fr' ? 'Aller à l’Arcade' : 'Go to Arcade'}
            </button>
            <button
              type="button"
              data-testid="xp-reset-btn"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/10 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Réinitialiser' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
