import React from 'react';
import {
  Building2,
  Crown,
  Database,
  FileText,
  Gamepad2,
  KeyRound,
  Layers,
  ShieldCheck,
  Sparkles,
  Sun,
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
                  DR HEADQUARTERS · THE PINK FINANCIAL TOWER (3D)
                </span>
              </div>

              <div>
                <h2
                  className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold tracking-tight leading-[1.08]"
                  style={{ color: 'var(--lux-ink)' }}
                >
                  DR HEADQUARTERS
                  <span
                    className="block editorial-italic font-normal text-2xl sm:text-3xl mt-1"
                    style={{ color: 'var(--lux-primary)' }}
                  >
                    The Pink Financial Tower — 8 Architectural Spaces
                  </span>
                </h2>
                <p
                  className="mt-3 text-sm sm:text-base leading-relaxed max-w-2xl"
                  style={{ color: 'var(--lux-ink-muted)' }}
                >
                  {lang === 'fr'
                    ? 'Oublie le petit bureau classique : visite une tour financière futuriste en marbre rose & ivoire, verre panoramique et champagne doré. Déplace-toi librement (WASD, ascenseur panoramique, visite cinématique ou accès rapide recruteur), bascule entre 3 ambiances lumineuses et débloque le Coffre Secret via The DR Experience.'
                    : 'Far beyond a small room: explore a futuristic pink-and-ivory marble, champagne-gold & panoramic-glass financial tower. Walk freely (WASD, glass elevator, cinematic tour, or instant recruiter jump), switch between 3 time-of-day ambiances, and unlock The Secret Vault via The DR Experience.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenOffice}
                  data-testid="open-virtual-office-btn"
                  className="btn-luxury-primary inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  <Building2 className="w-4 h-4" />
                  <span>
                    {lang === 'fr' ? 'Entrer dans la Tour 3D' : 'Enter The Pink Tower 3D'}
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
                  ? 'Transparence : cette tour virtuelle symbolise mes ambitions en ingénierie financière & actuariat (elle ne représente pas une entreprise réelle). Rendu PBR procédural Three.js + repli interactif 2D accessible sans WebGL.'
                  : 'Transparency: this virtual tower symbolizes my ambitions in financial engineering & actuarial science (not a real owned company). Custom procedural PBR Three.js architecture + accessible 2D interactive blueprint fallback.'}
              </p>
            </div>

            {/* Right: 8-Space Architectural Directory + Live Sync */}
            <div className="lg:col-span-5">
              <div
                className="rounded-2xl p-5 space-y-4 border"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border-strong)',
                }}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span
                    className="flex items-center gap-1.5 font-semibold"
                    style={{ color: 'var(--lux-primary-deep)' }}
                  >
                    <Database className="w-3.5 h-3.5 dark:text-sigpink" />
                    <span className="dark:text-ballet">SINGLE SOURCE OF TRUTH</span>
                  </span>
                  <span
                    className={
                      configured && syncMode === 'supabase'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-burgundy dark:text-champagne'
                    }
                  >
                    {configured && syncMode === 'supabase'
                      ? '● Supabase Realtime'
                      : '● Sync Live Locale'}
                  </span>
                </div>

                {/* Live Store Counters */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div
                    className="rounded-xl p-2.5 border"
                    style={{
                      backgroundColor: 'var(--lux-surface)',
                      borderColor: 'var(--lux-border)',
                    }}
                  >
                    <div
                      className="text-xl font-display font-bold"
                      style={{ color: 'var(--lux-primary)' }}
                      data-testid="live-projects-count"
                    >
                      {publishedProjects.length}
                    </div>
                    <div className="text-[10px] font-mono uppercase" style={{ color: 'var(--lux-ink-muted)' }}>
                      {lang === 'fr' ? 'Projets' : 'Projects'}
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-2.5 border"
                    style={{
                      backgroundColor: 'var(--lux-surface)',
                      borderColor: 'var(--lux-border)',
                    }}
                  >
                    <div
                      className="text-xl font-display font-bold text-champagne"
                      data-testid="live-certs-count"
                    >
                      {publishedCertifications.length}
                    </div>
                    <div className="text-[10px] font-mono uppercase" style={{ color: 'var(--lux-ink-muted)' }}>
                      Certifs
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-2.5 border"
                    style={{
                      backgroundColor: 'var(--lux-surface)',
                      borderColor: 'var(--lux-border)',
                    }}
                  >
                    <div
                      className="text-xl font-display font-bold"
                      style={{ color: 'var(--lux-primary-deep)' }}
                      data-testid="live-skills-count"
                    >
                      <span className="dark:text-ballet">{publishedSkills.length}</span>
                    </div>
                    <div className="text-[10px] font-mono uppercase" style={{ color: 'var(--lux-ink-muted)' }}>
                      Skills
                    </div>
                  </div>
                </div>

                {/* 8 Interconnected Spaces Directory */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {TOWER_SPACES_PREVIEW.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={onOpenOffice}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition hover:border-deeprose/60"
                      style={{
                        backgroundColor: 'var(--lux-surface)',
                        borderColor: 'var(--lux-border)',
                        color: 'var(--lux-ink)',
                      }}
                    >
                      <span className="font-mono text-[10px] font-semibold text-deeprose dark:text-sigpink shrink-0">
                        {sp.floor}
                      </span>
                      <span className="truncate">{sp[lang]}</span>
                    </button>
                  ))}
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px] font-mono"
                  style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Sun className="w-3 h-3 text-champagne" />3 Ambiances
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3 h-3 text-deeprose dark:text-sigpink" />
                    High · Balanced · 2D
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <KeyRound className="w-3 h-3 text-champagne" />
                    Vault 4 DR
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-deeprose dark:text-sigpink" />
                    {data.siteSettings.towerAmbiance || 'morning'}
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
