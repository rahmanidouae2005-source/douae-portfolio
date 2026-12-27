import React, { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface RecruiterModeProps {
  lang: Lang;
  onExitRecruiter: () => void;
  onSelectProject: (id: string) => void;
}

export const RecruiterMode: React.FC<RecruiterModeProps> = ({
  lang,
  onExitRecruiter,
  onSelectProject,
}) => {
  const { data, publishedProjects: CASE_STUDIES, publishedCertifications: CERTIFICATIONS, publishedTimeline: TIMELINE_STEPS } = usePortfolioStore();
  const PROFILE = data.profile;
  const [copied, setCopied] = useState(false);
  const baseUrl = import.meta.env.BASE_URL;

  const internships = CASE_STUDIES.filter((c) => c.kind === 'internship');
  const featuredProjects = CASE_STUDIES.filter((c) => c.kind === 'project');
  const education = TIMELINE_STEPS.filter((t) => t.category === 'education');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <main className="pt-24 pb-20 mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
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
                className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-400/50 shrink-0"
              />
            </picture>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 mb-1.5">
                {PROFILE.availability[lang]}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
                {PROFILE.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {PROFILE.role[lang]} · EMSI Tanger
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
              download="CV_Douae_RAHMANI.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950"
            >
              <Download className="w-4 h-4" />
              {lang === 'fr' ? 'Télécharger le CV' : 'Download Resume'}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-mono border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-400"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? (lang === 'fr' ? 'Email copié' : 'Email copied') : PROFILE.email}
            </button>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-400"
            >
              LinkedIn <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 mt-5 leading-relaxed">
          {PROFILE.summary[lang]}
        </p>

        {/* Distinction + Core Tools */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <Award className="w-4 h-4 shrink-0" />
            {PROFILE.distinction.badge[lang]} ({PROFILE.distinction.date[lang]})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PROFILE.toolsOrdered.slice(0, 6).map((t) => (
              <span
                key={t.name}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-cyan-200"
              >
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Internships */}
      <div className="bento-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
          {lang === 'fr' ? 'Stages professionnels (3)' : 'Professional Internships (3)'}
        </h2>
        <div className="space-y-3">
          {internships.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-bold text-slate-950 dark:text-white">
                  {item.title[lang]} — <span className="text-cyan-600 dark:text-cyan-400">{item.organization[lang]}</span>
                </div>
                <div className="text-xs font-mono text-slate-500 mt-0.5">{item.period[lang]}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">{item.tagline[lang]}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onExitRecruiter();
                  onSelectProject(item.id);
                }}
                className="shrink-0 text-xs font-mono text-cyan-600 dark:text-cyan-300 hover:underline"
              >
                {lang === 'fr' ? 'Détails →' : 'Details →'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Academic Projects */}
      <div className="bento-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
          {lang === 'fr' ? 'Projets académiques clés (5)' : 'Key Academic Projects (5)'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {featuredProjects.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
            >
              <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">{p.period[lang]}</div>
              <div className="text-sm font-bold text-slate-950 dark:text-white">{p.title[lang]}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{p.results[lang]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Education + Certifications + Languages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bento-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {lang === 'fr' ? 'Formation & Langues' : 'Education & Languages'}
          </h2>
          {education.map((e) => (
            <div key={e.id} className="text-xs border-b border-slate-200/70 dark:border-slate-800 pb-2">
              <div className="font-semibold text-slate-900 dark:text-white">{e.title[lang]}</div>
              <div className="text-slate-500">{e.organization[lang]} · {e.period[lang]}</div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            {PROFILE.languages.map((l) => (
              <span key={l.name.fr} className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-800">
                {l.name[lang]}: {l.level[lang]}
              </span>
            ))}
          </div>
        </div>

        <div className="bento-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            {lang === 'fr' ? 'Certifications (5)' : 'Certifications (5)'}
          </h2>
          <ul className="space-y-2 text-xs">
            {CERTIFICATIONS.map((c) => (
              <li key={c.id} className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-950 dark:text-white">{c.title[lang]}</strong> — {c.issuer}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={onExitRecruiter}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
        >
          <Sparkles className="w-4 h-4" />
          {lang === 'fr' ? 'Revenir à l’expérience immersive complète' : 'Return to Full Immersive Experience'}
        </button>
      </div>
    </main>
  );
};
