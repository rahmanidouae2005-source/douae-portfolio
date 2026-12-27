import React from 'react';
import {
  Compass,
  Crown,
  Database,
  FileText,
  Film,
  Gamepad2,
  KeyRound,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Lang } from '../data/types';
import { usePortfolioStore } from '../store/PortfolioStore';
import { isSupabaseConfigured } from '../services/supabaseClient';

interface DigitalTwinSectionProps {
  lang: Lang;
  onOpenOffice: () => void;
  onOpenGame: () => void;
  onOpenAdmin: () => void;
  onOpenDynamicCv: () => void;
}

const TOWER_SPACES_PREVIEW = [
  { id: 'lobby', floor: 'RDC', fr: 'Grand Entrance Lobby', en: 'Grand Entrance Lobby' },
  { id: 'command', floor: 'F12', fr: 'Financial Command Center', en: 'Financial Command Center' },
  { id: 'datalab', floor: 'F18', fr: 'Innovation & Data Lab', en: 'Innovation & Data Lab' },
  { id: 'gallery', floor: 'F24', fr: 'Achievement Gallery', en: 'Achievement Gallery' },
  { id: 'boardroom', floor: 'F30', fr: 'The Strategy Boardroom', en: 'The Strategy Boardroom' },
  { id: 'vault', floor: 'F36', fr: 'The Secret Vault', en: 'The Secret Vault' },
  { id: 'penthouse', floor: 'F42', fr: 'The Executive Penthouse', en: 'The Executive Penthouse' },
  { id: 'rooftop', floor: 'F48', fr: 'The Vision Rooftop', en: 'The Vision Rooftop' },
];

export const DigitalTwinSection: React.FC<DigitalTwinSectionProps> = ({
  lang,
  onOpenOffice,
  onOpenGame,
  onOpenAdmin,
  onOpenDynamicCv,
}) => {
  const { publishedProjects, publishedCertifications, publishedSkills, data, syncMode } =
    usePortfolioStore();
  const configured = isSupabaseConfigured;

  return (
    <section id="digital-twin" className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="bento-card p-6 sm:p-10 relative overflow-hidden">
          {/* Pearlescent Pink & Champagne Glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-35"
            style={{ background: 'radial-gradient(circle, #E88DB2 0%, transparent 70%)' }}
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full blur-3xl opacity-30"
            style={{ background: 'radial-gradient(circle, #D9B78C 0%, transparent 70%)' }}
          />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase border"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border-strong)',
                  color: 'var(--lux-primary-deep)',
                }}
              >
                <Crown className="w-3.5 h-3.5 text-champagne" />
                <span className="dark:text-ballet">
                  DR — MY WORLD, YOUR EXPERIENCE · CINEMATIC DIGITAL TWIN
                </span>
              </div>

              <div>
                <h2
                  className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold tracking-tight leading-[1.08]"
                  style={{ color: 'var(--lux-ink)' }}
                >
                  DR — MY WORLD, YOUR EXPERIENCE
                  <span
                    className="block editorial-italic font-normal text-2xl sm:text-3xl mt-1"
                    style={{ color: 'var(--lux-primary)' }}
                  >
                    One click. One journey. Welcome to Douae’s world.
                  </span>
                </h2>
                <p
                  className="mt-3 text-sm sm:text-base leading-relaxed max-w-2xl"
                  style={{ color: 'var(--lux-ink-muted)' }}
                >
                  {lang === 'fr'
                    ? 'Aussi simple que regarder un film et aussi immersif qu’un jeu vidéo moderne — zéro touche complexe obligatoire. Lance la visite cinématographique 3D (Watch My World), clique sur les éléments lumineux rose gold (Play My World) ou saute directement dans n’importe quelle salle (Quick Explore).'
                    : 'As effortless as watching a movie and as immersive as a modern video game — zero complex controls required. Watch the guided 3D film (Watch My World), point-and-click glowing rose-gold hotspots (Play My World), or jump straight to any floor (Quick Explore).'}
                </p>
              </div>

              {/* 3 Mode Highlights */}
              <div className="grid sm:grid-cols-3 gap-2.5">
                <div
                  className="rounded-2xl p-3 border"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--lux-ink)' }}>
                    <Film className="w-3.5 h-3.5 text-champagne" />
                    <span>1 · Watch My World</span>
                  </div>
                  <p className="text-[11px] mt-1" style={{ color: 'var(--lux-ink-muted)' }}>
                    {lang === 'fr'
                      ? 'Film 3D temps réel (10 scènes), lecteur vidéo, sous-titres & chapitres.'
                      : 'Real-time 10-scene 3D film with player bar, subtitles & chapters.'}
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3 border"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--lux-ink)' }}>
                    <Gamepad2 className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} />
                    <span>2 · Play My World</span>
                  </div>
                  <p className="text-[11px] mt-1" style={{ color: 'var(--lux-ink-muted)' }}>
                    {lang === 'fr'
                      ? '100 % point-and-click : 3 clés rose gold, monogramme DR & Coffre Secret.'
                      : '100% point-and-click: 3 rose-gold keys, DR monogram & Secret Vault.'}
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3 border"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--lux-ink)' }}>
                    <Compass className="w-3.5 h-3.5 text-champagne" />
                    <span>3 · Quick Explore</span>
                  </div>
                  <p className="text-[11px] mt-1" style={{ color: 'var(--lux-ink-muted)' }}>
                    {lang === 'fr'
                      ? 'Accès instantané recruteur : 8 salles fluides, CV & Projets en 1 clic.'
                      : 'Instant recruiter jump: 8 rooms, Dynamic CV & Projects in 1 click.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenOffice}
                  data-testid="open-virtual-office-btn"
                  className="btn-luxury-primary inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {lang === 'fr' ? 'START EXPERIENCE (Tour 3D)' : 'START EXPERIENCE (3D Tower)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenGame}
                  data-testid="open-day-game-btn"
                  className="btn-luxury-outline inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold"
                >
                  <Gamepad2 className="w-4 h-4" style={{ color: 'var(--lux-primary)' }} />
                  <span>The DR Experience (5 Missions)</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDynamicCv}
                  data-testid="open-dynamic-cv-btn"
                  className="btn-luxury-outline inline-flex items-center gap-2 px-4 py-3.5 rounded-full text-sm font-medium"
                >
                  <FileText className="w-4 h-4 text-champagne" />
                  <span>{lang === 'fr' ? 'CV Dynamique ATS' : 'Dynamic ATS CV'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenAdmin}
                  data-testid="open-admin-studio-btn"
                  className="btn-luxury-outline inline-flex items-center gap-2 px-4 py-3.5 rounded-full text-sm font-medium"
                >
                  <ShieldCheck className="w-4 h-4" style={{ color: 'var(--lux-primary)' }} />
                  <span>DR Admin Studio</span>
                </button>
              </div>

              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                {lang === 'fr'
                  ? 'Rendu 3D temps réel Three.js alimenté dynamiquement par ton store central + Panorama 2D accessible sans WebGL & mode mouvement réduit.'
                  : 'Real-time Three.js rendering fed live from the central portfolio store + accessible 2D Panorama fallback & reduced-motion support.'}
              </p>
            </div>

            {/* Right: Live Sync Status & 8-Space Architectural Preview */}
            <div className="lg:col-span-5 space-y-3">
              <div
                className="rounded-3xl p-5 border space-y-4"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border-strong)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-champagne">
                    <Database className="w-3.5 h-3.5" />
                    {configured ? `Realtime · ${syncMode}` : 'Central Store Live Sync'}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono border"
                    style={{
                      borderColor: 'var(--lux-border-strong)',
                      color: 'var(--lux-primary-deep)',
                    }}
                  >
                    <Sparkles className="w-3 h-3 text-champagne" />
                    {data.siteSettings.towerAmbiance || 'morning'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl p-2.5 bg-midnight-950/90 text-ivory border border-sigpink/25">
                    <div className="font-display text-xl font-bold text-sigpink">
                      {publishedProjects.length}
                    </div>
                    <div className="text-[10px] text-ballet/80">
                      {lang === 'fr' ? 'Projets' : 'Projects'}
                    </div>
                  </div>
                  <div className="rounded-2xl p-2.5 bg-midnight-950/90 text-ivory border border-champagne/30">
                    <div className="font-display text-xl font-bold text-champagne">
                      {publishedCertifications.length}
                    </div>
                    <div className="text-[10px] text-ballet/80">
                      {lang === 'fr' ? 'Certifs' : 'Certs'}
                    </div>
                  </div>
                  <div className="rounded-2xl p-2.5 bg-midnight-950/90 text-ivory border border-sigpink/25">
                    <div className="font-display text-xl font-bold text-ballet">
                      {publishedSkills.length}
                    </div>
                    <div className="text-[10px] text-ballet/80">Skills</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {TOWER_SPACES_PREVIEW.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={onOpenOffice}
                      className="text-left px-2.5 py-2 rounded-xl border transition-colors hover:border-champagne/60"
                      style={{
                        backgroundColor: 'var(--lux-surface)',
                        borderColor: 'var(--lux-border)',
                      }}
                    >
                      <div className="text-[10px] font-mono text-champagne">{sp.floor}</div>
                      <div className="text-xs font-medium truncate" style={{ color: 'var(--lux-ink)' }}>
                        {lang === 'fr' ? sp.fr : sp.en}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1" style={{ color: 'var(--lux-ink-muted)' }}>
                  <span className="inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-champagne" />
                    {lang === 'fr' ? '3 Clés Rose Gold & 4 Fragments DR' : '3 Rose-Gold Keys & 4 DR Fragments'}
                  </span>
                  <span className="font-mono text-champagne">v8.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
