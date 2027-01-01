import { useFocusTrap } from '../hooks/useFocusTrap';
import React, { useState } from 'react';
import { Award, Download, FileText, Globe, Printer, X } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { trackEvent } from '../services/analytics';

interface DynamicCvModalProps {
  open: boolean;
  initialLang: Lang;
  onClose: () => void;
}

export const DynamicCvModal: React.FC<DynamicCvModalProps> = ({ open, initialLang, onClose }) => {
  const {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
    publishedTimeline,
    publishedAchievements,
  } = usePortfolioStore();
  const [cvLang, setCvLang] = useState<Lang>(initialLang);
  const [includeSections, setIncludeSections] = useState({
    summary: true,
    education: true,
    experiences: true,
    projects: true,
    certifications: true,
    skills: true,
    distinctions: true,
  });

  const trapRef = useFocusTrap<HTMLDivElement>(open, onClose);
  if (!open) return null;

  const { profile } = data;
  const educationSteps = publishedTimeline.filter((t) => t.category === 'education');
  const experienceSteps = publishedTimeline.filter((t) => t.category === 'internship');

  const handlePrintPdf = () => {
    trackEvent('cv_download', 'dynamic-ats-' + cvLang);
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[96] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 print:static print:bg-white print:p-0"
      ref={trapRef} role="dialog"
      aria-modal="true"
      aria-label="CV Dynamique ATS"
      data-testid="dynamic-cv-modal"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl border border-slate-700/70 bg-slate-950 text-slate-100 shadow-2xl flex flex-col overflow-hidden print:max-h-none print:border-0 print:shadow-none print:bg-white print:text-black">
        {/* Toolbar (hidden on print) */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-cyan-300" />
            <div>
              <h2 className="font-display font-bold text-base text-white">
                {cvLang === 'fr' ? 'CV Digital Dynamique (Format ATS)' : 'Dynamic Digital Resume (ATS Format)'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {cvLang === 'fr'
                  ? 'CV généré en temps réel à partir des données du portfolio'
                  : 'CV generated in real time from live portfolio data'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCvLang(cvLang === 'fr' ? 'en' : 'fr')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-mono text-slate-200 hover:border-cyan-400/50"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-300" />
              {cvLang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#702D4B] hover:bg-[#5B223C] text-[#FCF7FA] font-semibold text-xs transition"
            >
              <Printer className="w-3.5 h-3.5" />
              {cvLang === 'fr' ? 'Générer / Imprimer PDF' : 'Generate / Print PDF'}
            </button>

            <a
              href={profile.cvStaticUrl}
              download="CV_Douae_RAHMANI.pdf"
              onClick={() => trackEvent('cv_download', 'static-original-pdf')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-slate-500 text-xs text-slate-300"
            >
              <Download className="w-3.5 h-3.5" />
              {cvLang === 'fr' ? 'CV PDF original (statique)' : 'Original PDF CV (static)'}
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section toggles (hidden on print) */}
        <div className="px-6 py-2.5 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center gap-3 text-xs text-slate-300 print:hidden">
          <span className="text-[11px] font-mono uppercase text-[#F5DCE7]">
            {cvLang === 'fr' ? 'Sections :' : 'Sections:'}
          </span>
          {(
            [
              ['summary', cvLang === 'fr' ? 'Profil' : 'Summary'],
              ['education', cvLang === 'fr' ? 'Formation' : 'Education'],
              ['experiences', cvLang === 'fr' ? 'Expériences' : 'Experience'],
              ['projects', cvLang === 'fr' ? 'Projets' : 'Projects'],
              ['certifications', 'Certifications'],
              ['skills', cvLang === 'fr' ? 'Compétences' : 'Skills'],
              ['distinctions', cvLang === 'fr' ? 'Distinctions' : 'Honors'],
            ] as [keyof typeof includeSections, string][]
          ).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSections[key]}
                onChange={(e) => setIncludeSections({ ...includeSections, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>

        {/* Printable ATS Sheet */}
        <div tabIndex={0} role="region" aria-label={cvLang === "fr" ? "Contenu du CV" : "CV content"} className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-900/40 print:p-0 print:bg-white print:overflow-visible">
          <article
            id="dynamic-ats-cv-sheet"
            className="mx-auto max-w-[820px] rounded-xl bg-white text-slate-900 p-6 sm:p-10 shadow-2xl space-y-6 print:shadow-none print:rounded-none print:p-0"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">{profile.name}</h1>
                <p className="text-sm sm:text-base font-semibold text-slate-700 mt-0.5">{profile.role[cvLang]}</p>
                <p className="text-xs text-slate-600 mt-1">{profile.availability[cvLang]}</p>
              </div>
              <div className="text-xs text-slate-700 space-y-0.5 sm:text-right">
                <p>{profile.location[cvLang]}</p>
                <p>{profile.email}</p>
                <p>LinkedIn : linkedin.com/in/douae-rahmani-706a262aa</p>
                <p>GitHub : github.com/rahmanidouae2005-source</p>
              </div>
            </div>

            {includeSections.summary && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr' ? 'Profil Professionnel' : 'Professional Profile'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{profile.summary[cvLang]}</p>
              </section>
            )}

            {includeSections.education && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr' ? 'Formation Académique' : 'Education'}
                </h2>
                <div className="space-y-2.5">
                  {educationSteps.map((ed) => (
                    <div key={ed.id} className="text-xs sm:text-sm">
                      <div className="flex justify-between gap-2 font-semibold text-slate-900">
                        <span>{ed.title[cvLang]}</span>
                        <span className="text-slate-600 shrink-0">{ed.period[cvLang]}</span>
                      </div>
                      <p className="text-xs text-slate-700">{ed.organization[cvLang]}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{ed.description[cvLang]}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {includeSections.experiences && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr' ? 'Expériences & Stages' : 'Internships & Experience'}
                </h2>
                <div className="space-y-2.5">
                  {experienceSteps.map((exp) => (
                    <div key={exp.id} className="text-xs sm:text-sm">
                      <div className="flex justify-between gap-2 font-semibold text-slate-900">
                        <span>
                          {exp.title[cvLang]} — {exp.organization[cvLang]}
                        </span>
                        <span className="text-slate-600 shrink-0">{exp.period[cvLang]}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{exp.description[cvLang]}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {includeSections.projects && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr'
                    ? 'Projets Analytiques & Quantitatifs (' + publishedProjects.length + ')'
                    : 'Analytical & Quantitative Projects (' + publishedProjects.length + ')'}
                </h2>
                <div className="space-y-2">
                  {publishedProjects.map((p) => (
                    <div key={p.id} className="text-xs">
                      <div className="flex justify-between gap-2 font-semibold text-slate-900">
                        <span>
                          {p.title[cvLang]} · {p.organization[cvLang]}
                        </span>
                        <span className="text-slate-600 shrink-0">{p.period[cvLang]}</span>
                      </div>
                      <p className="text-slate-600">{p.tagline[cvLang]}</p>
                      <p className="text-[11px] text-slate-500">Outils : {p.tools.join(', ')}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {includeSections.certifications && (
              <section data-testid="dynamic-cv-certifications">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  {cvLang === 'fr'
                    ? 'Certifications (' + publishedCertifications.length + ')'
                    : 'Certifications (' + publishedCertifications.length + ')'}
                </h2>
                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {publishedCertifications.map((c) => (
                    <li key={c.id}>
                      <strong className="text-slate-900">{c.title[cvLang]}</strong> — {c.issuer}
                      {c.platform ? ' (' + c.platform + ')' : ''}
                      {c.date ? ' · ' + c.date : ''}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {includeSections.skills && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr' ? 'Compétences & Outils' : 'Skills & Tools'}
                </h2>
                <p className="text-xs text-slate-700">
                  <strong>{cvLang === 'fr' ? 'Outils :' : 'Tools:'}</strong>{' '}
                  {profile.toolsOrdered.map((t) => t.name + ' (' + t.detail + ')').join(' · ')}
                </p>
                <p className="text-xs text-slate-700 mt-1">
                  <strong>{cvLang === 'fr' ? 'Expertises :' : 'Expertise:'}</strong>{' '}
                  {publishedSkills.map((s) => s.name[cvLang]).join(' · ')}
                </p>
                <p className="text-xs text-slate-700 mt-1">
                  <strong>{cvLang === 'fr' ? 'Langues :' : 'Languages:'}</strong>{' '}
                  {profile.languages.map((l) => l.name[cvLang] + ' (' + l.level[cvLang] + ')').join(' · ')}
                </p>
              </section>
            )}

            {includeSections.distinctions && publishedAchievements.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  {cvLang === 'fr' ? 'Distinctions & Engagements' : 'Honors & Engagements'}
                </h2>
                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {publishedAchievements.map((a) => (
                    <li key={a.id}>
                      <strong className="text-slate-900">{a.title[cvLang]}</strong> — {a.organization[cvLang]} ({a.date})
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};

export default DynamicCvModal;
