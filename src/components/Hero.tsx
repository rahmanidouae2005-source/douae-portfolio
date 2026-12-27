import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Compass,
  Download,
  FileText,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, Theme } from '../data/types';
import { HeroCanvas } from './HeroCanvas';
import { DrMonogram, HandwrittenSignature, MinimalBotanicalAccent } from './DrMonogram';

interface HeroProps {
  lang: Lang;
  theme: Theme;
  onOpenRecruiter: () => void;
  onOpenJourney: () => void;
  onOpenLive: () => void;
  onOpenTerminal: () => void;
  onOpenOffice?: () => void;
  onOpenDynamicCv?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  lang,
  theme,
  onOpenRecruiter,
  onOpenJourney,
  onOpenLive,
  onOpenTerminal,
  onOpenOffice,
  onOpenDynamicCv,
}) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const settings = data.siteSettings;
  const [rotIndex, setRotIndex] = useState(0);
  const expertiseList = PROFILE.rotatingExpertise[lang];

  useEffect(() => {
    const id = window.setInterval(() => {
      setRotIndex((i) => (i + 1) % expertiseList.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [expertiseList.length]);

  const baseUrl = import.meta.env.BASE_URL;
  const animOn = settings.enableAnimations !== false;

  const handleDiscoverWorld = () => {
    if (onOpenOffice) {
      onOpenOffice();
      return;
    }
    const el = document.getElementById('digital-twin');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Pearlescent silk-ribbon & champagne particle canvas */}
      <div className="absolute inset-0 pointer-events-none opacity-95">
        <HeroCanvas theme={theme} animationsEnabled={animOn} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Identity Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top Status & Brand Eyebrow */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide border"
                style={{
                  backgroundColor: 'var(--lux-surface)',
                  borderColor: 'var(--lux-border-strong)',
                  color: 'var(--lux-primary-deep)',
                }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="dark:text-ivory">{PROFILE.availability[lang]}</span>
              </span>

              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-widest border"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                  color: 'var(--lux-primary)',
                }}
              >
                <Sparkles className="w-3 h-3" />
                {settings.heroSlogan[lang]}
              </span>
            </div>

            {/* Editorial Headline */}
            <div className="space-y-3">
              <p
                className="text-xs sm:text-sm font-mono uppercase tracking-[0.26em]"
                style={{ color: 'var(--lux-primary)' }}
              >
                {lang === 'fr'
                  ? 'ÉLÈVE-INGÉNIEURE EN GÉNIE FINANCIER · ACTUARIAT & FINANCE'
                  : 'FINANCIAL ENGINEERING STUDENT · ACTUARIAL SCIENCE & FINANCE'}
              </p>

              <h1
                className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.03] tracking-tight"
                style={{ color: 'var(--lux-ink)' }}
              >
                Douae Rahmani
                <span
                  className="block editorial-italic font-normal text-3xl sm:text-4xl lg:text-[2.65rem] mt-1.5"
                  style={{ color: 'var(--lux-primary)' }}
                >
                  The Pink Intelligence Empire
                </span>
              </h1>
            </div>

            {/* Signature Editorial Quote */}
            <p
              className="editorial-italic text-xl sm:text-2xl leading-snug border-l-2 pl-4"
              style={{
                borderColor: 'var(--lux-champagne)',
                color: 'var(--lux-ink)',
              }}
            >
              “{settings.heroSignaturePhrase[lang]}”
            </p>

            {/* Rotating Expertise Pill */}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--lux-ink-muted)' }}>
                {lang === 'fr' ? 'Expertise :' : 'Focus:'}
              </span>
              <span
                key={rotIndex}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border transition-all"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                  color: 'var(--lux-ink)',
                }}
              >
                {expertiseList[rotIndex]}
              </span>
            </div>

            {/* Executive Summary */}
            <p
              className="text-sm sm:text-base leading-relaxed max-w-2xl"
              style={{ color: 'var(--lux-ink-muted)' }}
            >
              {PROFILE.summary[lang]}
            </p>

            {/* Animated Handwritten Signature */}
            <div className="pt-1 flex items-center gap-4">
              <HandwrittenSignature animated={animOn} />
              <div className="hidden sm:block text-[11px] font-mono uppercase tracking-widest" style={{ color: 'var(--lux-champagne)' }}>
                EMSI Tanger · 5AF
              </div>
            </div>

            {/* Refined Luxury CTA Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDiscoverWorld}
                data-testid="discover-my-world-btn"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white shadow-luxury-glow transition-all hover:scale-[1.02] active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))',
                }}
              >
                <Compass className="w-4 h-4" />
                {lang === 'fr' ? 'Entrer dans la Tour 3D' : 'Enter Pink Tower 3D'}
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenRecruiter}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium border transition-all hover:shadow-sm"
                style={{
                  backgroundColor: 'var(--lux-surface)',
                  borderColor: 'var(--lux-border-strong)',
                  color: 'var(--lux-ink)',
                }}
              >
                <Briefcase className="w-4 h-4" style={{ color: 'var(--lux-primary)' }} />
                {lang === 'fr' ? 'Mode Recruteur' : 'Recruiter Mode'}
              </button>

              {onOpenDynamicCv ? (
                <button
                  type="button"
                  onClick={onOpenDynamicCv}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium border transition-all"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border)',
                    color: 'var(--lux-ink)',
                  }}
                >
                  <FileText className="w-4 h-4" style={{ color: 'var(--lux-champagne)' }} />
                  {lang === 'fr' ? 'CV Dynamique' : 'Dynamic CV'}
                </button>
              ) : null}

              <a
                href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                download="CV_Douae_RAHMANI.pdf"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-xs font-mono uppercase tracking-wider border transition-all"
                style={{
                  backgroundColor: 'var(--lux-surface)',
                  borderColor: 'var(--lux-border)',
                  color: 'var(--lux-ink-muted)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                PDF
              </a>
            </div>

            {/* Subtle Secondary Interactive Access Bar */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
              <button
                type="button"
                onClick={onOpenJourney}
                className="hover:underline underline-offset-4 transition-colors"
              >
                {lang === 'fr' ? '✦ Adapter à mon profil visiteur' : '✦ Tailor to my visitor profile'}
              </button>
              <button
                type="button"
                onClick={onOpenLive}
                className="hover:underline underline-offset-4 transition-colors"
              >
                {lang === 'fr' ? '✦ Présentation Live Jury' : '✦ Live Jury Presentation'}
              </button>
              <button
                type="button"
                onClick={onOpenTerminal}
                className="inline-flex items-center gap-1 hover:underline underline-offset-4 transition-colors"
              >
                <Terminal className="w-3 h-3" />
                {lang === 'fr' ? 'Terminal Analyste' : 'Analyst Terminal'}
              </button>
            </div>
          </div>

          {/* Right Architectural Portrait Column */}
          <div className="lg:col-span-5">
            <div
              className="bento-card spotlight-card p-5 sm:p-6 relative"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
                e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
              }}
            >
              <MinimalBotanicalAccent className="w-24 h-24 absolute -top-2 -right-2 opacity-60" />

              {/* Top Editorial Header */}
              <div className="relative z-10 flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <DrMonogram size={34} animated={animOn} />
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.22em]" style={{ color: 'var(--lux-primary)' }}>
                      DOUAE DIGITAL TWIN
                    </p>
                    <p className="text-xs font-medium" style={{ color: 'var(--lux-ink-muted)' }}>
                      {PROFILE.location[lang]}
                    </p>
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border)',
                    color: 'var(--lux-champagne)',
                  }}
                >
                  2026 · 2027
                </span>
              </div>

              {/* Architectural Double-Border Real Portrait Frame (Untouched Photo) */}
              <div
                className="relative z-10 rounded-2xl p-2 border"
                style={{
                  borderColor: 'var(--lux-border-strong)',
                  background: 'linear-gradient(145deg, var(--lux-surface-soft), var(--lux-surface-solid))',
                }}
              >
                <div className="relative rounded-xl overflow-hidden aspect-[4/4.35] bg-ivory dark:bg-midnight-900">
                  <picture>
                    <source srcSet={`${baseUrl}portrait-douae.webp`} type="image/webp" />
                    <img
                      width={480}
                      height={522}
                      decoding="async"
                      fetchPriority="high"
                      src={`${baseUrl}portrait-douae.jpg`}
                      alt="Douae Rahmani — Élève-ingénieure en Génie Financier"
                      className="w-full h-full object-cover object-top"
                    />
                  </picture>

                  {/* Subtle Editorial Bottom Overlay */}
                  <div
                    className="absolute inset-x-0 bottom-0 p-4 pt-10"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(48, 34, 43, 0.88) 0%, rgba(48, 34, 43, 0.45) 55%, transparent 100%)',
                    }}
                  >
                    <p className="font-display text-xl text-ivory font-medium leading-tight">
                      Douae Rahmani
                    </p>
                    <p className="text-xs text-ballet/95 mt-0.5">
                      {PROFILE.role[lang]}
                    </p>
                    <p className="text-[10px] font-mono text-champagne mt-1.5 tracking-wide">
                      Python · R · Excel · SPSS · Sage · SIMPL
                    </p>
                  </div>
                </div>
              </div>

              {/* Distinction Highlight Footer */}
              <div
                className="relative z-10 mt-4 rounded-xl p-3.5 border flex items-start gap-3"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--lux-surface-solid)',
                    color: 'var(--lux-champagne)',
                  }}
                >
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold" style={{ color: 'var(--lux-ink)' }}>
                    {PROFILE.distinction.badge[lang]}
                  </p>
                  <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--lux-ink-muted)' }}>
                    {PROFILE.distinction.date[lang]} · {PROFILE.distinction.detail[lang]}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
