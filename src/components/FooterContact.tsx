import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { Lang } from '../data/types';

interface FooterContactProps {
  lang: Lang;
}

export const FooterContact: React.FC<FooterContactProps> = ({ lang }) => {
  const [copied, setCopied] = useState(false);
  const baseUrl = import.meta.env.BASE_URL;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <footer id="contact" className="py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="bento-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Portrait & About */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start gap-5">
            <picture>
              <source srcSet={`${baseUrl}portrait-douae.webp`} type="image/webp" />
              <img
                src={`${baseUrl}portrait-douae.jpg`}
                alt="Douae Rahmani"
                loading="lazy"
                width={112}
                height={112}
                className="w-28 h-28 rounded-2xl object-cover border-2 border-cyan-400/50 shadow-lg"
              />
            </picture>
            <div className="space-y-2">
              <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400">
                {PROFILE.availability[lang]}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
                {lang === 'fr' ? 'Échangeons sur votre équipe & mon PFE' : 'Let’s Discuss Your Team & My PFE'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {PROFILE.location[lang]}
              </p>
            </div>
          </div>

          {/* Contact Actions (No phone, no street address) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Mail className="w-5 h-5 text-cyan-500 shrink-0" />
                <span className="font-mono text-sm text-slate-900 dark:text-white truncate">
                  {PROFILE.email}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied
                    ? lang === 'fr'
                      ? 'Copié !'
                      : 'Copied!'
                    : lang === 'fr'
                    ? 'Copier'
                    : 'Copy'}
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-400"
                >
                  {lang === 'fr' ? 'Écrire' : 'Email'}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-400/60 bg-white/70 dark:bg-midnight-950/60 text-sm font-medium text-slate-800 dark:text-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Linkedin className="w-4 h-4 text-cyan-500" />
                  LinkedIn
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-400/60 bg-white/70 dark:bg-midnight-950/60 text-sm font-medium text-slate-800 dark:text-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Github className="w-4 h-4 text-indigo-400" />
                  GitHub
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>

              <a
                href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                download="CV_Douae_RAHMANI.pdf"
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-sm font-semibold text-cyan-700 dark:text-cyan-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  {lang === 'fr' ? 'CV PDF' : 'Resume PDF'}
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>© 2026 Douae Rahmani — Financial Intelligence Portfolio</span>
          <span>
            {lang === 'fr'
              ? 'Données 100 % issues du CV · Simulateurs pédagogiques identifiés'
              : '100% CV-verified data · Educational simulators explicitly labeled'}
          </span>
        </div>
      </div>
    </footer>
  );
};
