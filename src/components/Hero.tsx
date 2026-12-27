import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Download,
  FlaskConical,
  Mail,
  Radio,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, Theme } from '../data/types';
import { HeroCanvas } from './HeroCanvas';

interface HeroProps {
  lang: Lang;
  theme: Theme;
  onOpenRecruiter: () => void;
  onOpenJourney: () => void;
  onOpenLive: () => void;
  onOpenTerminal: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  lang,
  theme,
  onOpenRecruiter,
  onOpenJourney,
  onOpenLive,
  onOpenTerminal,
}) => {
  const [roleIdx, setRoleIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const roles = PROFILE.rotatingExpertise[lang];
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [roles.length]);

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  return (
    <section
      id="top"
      className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden ambient-mesh"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Narrative */}
          <div className="lg:col-span-7 space-y-6">
            {/* Availability & Distinction Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {PROFILE.availability[lang]}
              </span>
              <a
                href="#timeline"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
              >
                <Award className="w-3.5 h-3.5" />
                {PROFILE.distinction.badge[lang]}
              </a>
            </div>

            {/* V2 Branding + Signature */}
            <div className="space-y-3">
              <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
                DOUAE RAHMANI — BEYOND THE PORTFOLIO
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.05]">
                Douae{' '}
                <span className="bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                  Rahmani
                </span>
              </h1>
              <p className="text-lg sm:text-2xl font-display font-medium text-slate-800 dark:text-slate-100">
                {lang === 'fr'
                  ? '« N’explorez pas seulement mon profil. Expérimentez mon expertise. »'
                  : '“Don’t just explore my profile. Experience my expertise.”'}
              </p>
            </div>

            {/* Rotating Expertise Ticker */}
            <div className="flex items-center gap-3 py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-midnight-900/70 w-fit max-w-full">
              <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0" />
              <span className="font-mono text-xs sm:text-sm text-slate-700 dark:text-cyan-200 transition-opacity duration-300">
                {roles[roleIdx]}
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {PROFILE.summary[lang]}
            </p>

            {/* Interactive CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#challenge"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 hover:scale-[1.03] active:scale-[0.99] transition-transform shadow-lg shadow-cyan-500/15"
              >
                <Sparkles className="w-4 h-4" />
                {lang === 'fr' ? 'Défis Analyste' : 'Analyst Challenges'}
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 hover:scale-[1.02] transition-all"
              >
                <FlaskConical className="w-4 h-4" />
                {lang === 'fr' ? 'Explorer les projets' : 'Explore Projects'}
              </a>

              <a
                href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                download="CV_Douae_RAHMANI.pdf"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-400/60 transition-colors"
              >
                <Download className="w-4 h-4" />
                {lang === 'fr' ? 'CV PDF' : 'Resume PDF'}
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
              >
                <Mail className="w-4 h-4" />
                {lang === 'fr' ? 'Contacter' : 'Contact'}
              </a>
            </div>

            {/* Quick Interactive Launchers */}
            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono">
              <button
                type="button"
                onClick={onOpenJourney}
                className="text-cyan-600 dark:text-cyan-300 hover:underline underline-offset-4"
              >
                {lang === 'fr' ? 'Personnaliser mon parcours →' : 'Personalize my journey →'}
              </button>
              <button
                type="button"
                onClick={onOpenRecruiter}
                className="text-slate-500 dark:text-slate-400 hover:text-cyan-500 underline underline-offset-4"
              >
                {lang === 'fr' ? 'Recruiter Mode (10s)' : 'Recruiter Mode (10s)'}
              </button>
              <button
                type="button"
                onClick={onOpenLive}
                className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-300 hover:underline underline-offset-4"
              >
                <Radio className="w-3.5 h-3.5" />
                Live Mode
              </button>
              <button
                type="button"
                onClick={onOpenTerminal}
                className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-cyan-400"
                title="Ctrl+Shift+T"
              >
                <Terminal className="w-3.5 h-3.5" />
                Terminal
              </button>
            </div>
          </div>

          {/* Right: 3D Financial Intelligence Sphere + Portrait Identity Card with 3D tilt */}
          <div className="lg:col-span-5 relative" style={{ perspective: '1000px' }}>
            <div
              onMouseMove={handleCardMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 0.2s ease-out',
              }}
              className="bento-card p-5 sm:p-6"
            >
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 mb-3">
                <span>BEYOND THE PORTFOLIO · 3D NODE</span>
                <span className="text-cyan-600 dark:text-cyan-400">LIVE · INTERACTIVE</span>
              </div>

              <div className="relative h-64 sm:h-72 w-full rounded-xl overflow-hidden bg-slate-100/70 dark:bg-midnight-950/70 border border-slate-200/70 dark:border-slate-800/80">
                <HeroCanvas theme={theme} />

                {/* Floating Portrait Identity Overlay */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 p-2.5 rounded-xl bg-white/90 dark:bg-midnight-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/70">
                  <picture>
                    <source srcSet={`${baseUrl}portrait-douae.webp`} type="image/webp" />
                    <img
                      src={`${baseUrl}portrait-douae.jpg`}
                      alt="Douae Rahmani"
                      width={52}
                      height={52}
                      className="w-13 h-13 rounded-lg object-cover border border-cyan-400/40 shrink-0"
                    />
                  </picture>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      Douae Rahmani
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {PROFILE.role[lang]}
                    </div>
                    <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400">
                      Python · R · Excel · SPSS · Sage · SIMPL
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
