import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface RecruiterModeProps {
  lang: Lang;
  onExitRecruiter: () => void;
  onSelectProject: (id: string) => void;
  children?: React.ReactNode;
}

export const RecruiterMode: React.FC<RecruiterModeProps> = ({
  lang,
  onExitRecruiter,
  onSelectProject,
  children,
}) => {
  const { data, publishedProjects: CASE_STUDIES, publishedCertifications: CERTIFICATIONS, publishedTimeline: TIMELINE_STEPS } = usePortfolioStore();
  const PROFILE = data.profile;
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const baseUrl = import.meta.env.BASE_URL;

  // Priority 05: Always start Recruiter / Professional view at its top & focus heading
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    if (window.location.hash !== '#recruiter-overview') {
      window.history.replaceState(null, '', '#recruiter-overview');
    }
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const internships = CASE_STUDIES.filter((c) => c.kind === 'internship');
  const featuredProjects = CASE_STUDIES.filter((c) => c.kind === 'project');
  const education = TIMELINE_STEPS.filter((t) => t.category === 'education');

  const copyEmail = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <main id="main-content" className="pt-24 pb-20 mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
      {/* Executive Header */}
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <picture>
              <source srcSet={`${baseUrl}portrait-douae.webp`} type="image/webp" />
              <img
                src={`${baseUrl}portrait-douae.jpg`}
                alt="Douae Rahmani"
                width={84}
                height={84}
                className="w-20 h-20 rounded-2xl object-cover border-2 shrink-0"
                style={{ borderColor: 'var(--lux-primary)' }}
              />
            </picture>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 mb-1.5">
                {PROFILE.availability[lang]}
              </div>
              <h1
                ref={headingRef}
                tabIndex={-1}
                data-testid="recruiter-heading"
                className="font-display text-3xl sm:text-4xl font-medium focus:outline-none"
                style={{ color: 'var(--lux-ink)' }}
              >
                {PROFILE.name}
              </h1>
              <p className="text-sm" style={{ color: 'var(--lux-ink-muted)' }}>
                {PROFILE.role[lang]} · EMSI Tanger
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
              download="CV_Douae_RAHMANI.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--lux-primary-deep)' }}
            >
              <Download className="w-4 h-4" />
              {lang === 'fr' ? 'Télécharger le CV' : 'Download Resume'}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-mono border"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              {copyStatus === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copyStatus === 'copied' ? (lang === 'fr' ? 'Email copié' : 'Email copied') : PROFILE.email}
            </button>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-medium border"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              LinkedIn <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onExitRecruiter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-medium border"
              style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-primary)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Portfolio complet' : 'Full Portfolio'}
            </button>
          </div>
        </div>

        {copyStatus === 'error' && (
          <p role="alert" className="mt-3 text-xs font-mono text-amber-700 dark:text-amber-300">
            {lang === 'fr' ? `Copie automatique bloquée. Adresse : ${PROFILE.email}` : `Clipboard blocked. Email: ${PROFILE.email}`}
          </p>
        )}
      </div>

      {/* Internships */}
      <section className="bento-card p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
          {lang === 'fr' ? 'Expériences & Stages' : 'Internships & Experience'}
        </h2>
        <div className="divide-y" style={{ borderColor: 'var(--lux-border)' }}>
          {internships.map((item) => (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base" style={{ color: 'var(--lux-ink)' }}>
                  {item.title[lang]} — <span style={{ color: 'var(--lux-primary)' }}>{item.organization[lang]}</span>
                </h3>
                <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--lux-ink-muted)' }}>{item.period[lang]}</p>
                <p className="text-sm mt-2" style={{ color: 'var(--lux-ink-muted)' }}>{item.tagline[lang]}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onExitRecruiter();
                  onSelectProject(item.id);
                }}
                className="shrink-0 text-xs font-semibold underline underline-offset-4"
                style={{ color: 'var(--lux-primary-deep)' }}
              >
                {lang === 'fr' ? 'Voir le cas' : 'View case'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Flagship Academic Projects */}
      <section className="bento-card p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
          {lang === 'fr' ? 'Projets Quantitatifs & Études Financières' : 'Quantitative Projects & Financial Studies'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {featuredProjects.map((item) => (
            <div key={item.id} className="p-4 rounded-xl border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
              <div className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>{item.period[lang]}</div>
              <h3 className="font-semibold text-sm mt-1" style={{ color: 'var(--lux-ink)' }}>{item.title[lang]}</h3>
              <p className="text-xs mt-1.5" style={{ color: 'var(--lux-ink-muted)' }}>{item.tagline[lang]}</p>
              <button
                type="button"
                onClick={() => {
                  onExitRecruiter();
                  onSelectProject(item.id);
                }}
                className="mt-3 text-xs font-semibold underline underline-offset-4"
                style={{ color: 'var(--lux-primary-deep)' }}
              >
                {lang === 'fr' ? 'Étude & modèle' : 'Case & model'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* v14 — Recruiter due diligence */}
      {children}

      {/* Education & Certifications */}
      <div className="grid sm:grid-cols-2 gap-6">
        <section className="bento-card p-6 space-y-3">
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
            {lang === 'fr' ? 'Formation' : 'Education'}
          </h2>
          {education.map((e) => (
            <div key={e.id} className="text-sm">
              <div className="font-semibold" style={{ color: 'var(--lux-ink)' }}>{e.title[lang]}</div>
              <div className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>{e.organization[lang]} · {e.period[lang]}</div>
            </div>
          ))}
        </section>

        <section className="bento-card p-6 space-y-3">
          <h2 className="font-display text-2xl font-semibold flex items-center gap-2" style={{ color: 'var(--lux-ink)' }}>
            <Award className="w-5 h-5" style={{ color: 'var(--lux-primary)' }} />
            {lang === 'fr' ? 'Certifications & Distinction' : 'Certifications & Award'}
          </h2>
          <ul className="space-y-2 text-sm" style={{ color: 'var(--lux-ink-muted)' }}>
            {CERTIFICATIONS.map((c) => (
              <li key={c.id}>
                <strong style={{ color: 'var(--lux-ink)' }}>{c.title[lang]}</strong> — {c.issuer} ({c.year})
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
};
