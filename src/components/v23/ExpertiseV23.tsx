import React, { useState } from 'react';
import { Award, ChevronDown, ChevronUp, Link2, Wrench } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { CANONICAL_TOOLS_V23, matchSkillGroupProof, SKILL_GROUPS_V23 } from '../../engines/v23Engines';

interface ExpertiseV23Props {
  lang: Lang;
}

export const ExpertiseV23: React.FC<ExpertiseV23Props> = ({ lang }) => {
  const { publishedProjects, publishedCertifications, publishedTimeline } = usePortfolioStore();
  const [showTimeline, setShowTimeline] = useState(false);

  return (
    <section id="chapter-02" className="py-20 lg:py-24 bg-ivory border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-burgundy/20">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy">
              02 · {lang === 'fr' ? 'Expertise & Architecture de compétences' : 'Expertise & Capability Ledger'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
              {lang === 'fr'
                ? 'Trois disciplines reliées aux preuves.'
                : 'Three disciplines linked to verified proof.'}
            </h2>
          </div>
          <div className="lg:col-span-5 text-sm text-muted leading-relaxed">
            {lang === 'fr'
              ? 'Aucun pourcentage arbitraire : chaque compétence financière, statistique ou technologique est directement adossée aux projets, outils et certifications vérifiés du CV.'
              : 'No arbitrary percentages: every financial, statistical, or technical capability is directly tied to verified projects, tools, and certifications from the CV.'}
          </div>
        </div>

        <div className="divide-y divide-burgundy/15">
          {SKILL_GROUPS_V23.map((group) => {
            const proof = matchSkillGroupProof(group, publishedProjects, publishedCertifications, lang);
            return (
              <div
                key={group.id}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-4 space-y-2">
                  <span className="font-mono text-xs text-champagne font-semibold">
                    {group.index} / 03
                  </span>
                  <h3 className="font-serif text-2xl text-ink">
                    {lang === 'fr' ? group.labelFr : group.labelEn}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {lang === 'fr' ? group.subtitleFr : group.subtitleEn}
                  </p>
                </div>

                <div className="lg:col-span-4 space-y-2.5">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy/80">
                    {lang === 'fr' ? 'Compétences démontrées' : 'Demonstrated capabilities'}
                  </p>
                  <ul className="space-y-1.5">
                    {(lang === 'fr' ? group.skillsFr : group.skillsEn).map((skill) => (
                      <li key={skill} className="text-sm text-ink flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-burgundy shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-4 space-y-3 bg-pearl/70 rounded-2xl p-4 border border-line/70">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted flex items-center gap-1.5 mb-1.5">
                      <Wrench className="w-3 h-3 text-burgundy" />
                      {lang === 'fr' ? 'Outils' : 'Tools'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.tools.map((tool) => (
                        <span
                          key={tool}
                          className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-white border border-line text-ink"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted flex items-center gap-1.5 mb-1.5">
                      <Link2 className="w-3 h-3 text-burgundy" />
                      {lang === 'fr' ? 'Projets associés' : 'Linked projects'}
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {proof.projects.slice(0, 3).map((proj) => (
                        <a
                          key={proj.id}
                          href="#chapter-03"
                          className="text-xs text-burgundy underline decoration-champagne/80 underline-offset-2 hover:text-ink"
                        >
                          {proj.title[lang]}
                        </a>
                      ))}
                    </div>
                  </div>

                  {proof.certifications.length > 0 && (
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted flex items-center gap-1.5 mb-1">
                        <Award className="w-3 h-3 text-champagne" />
                        {lang === 'fr' ? 'Certifications' : 'Certifications'}
                      </p>
                      <p className="text-xs text-ink/80">
                        {proof.certifications.slice(0, 3).map((c) => c.issuer).join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-burgundy/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono uppercase tracking-[0.18em] text-muted">
              {lang === 'fr' ? 'Environnement technique :' : 'Core stack:'}
            </span>
            {CANONICAL_TOOLS_V23.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-full bg-white border border-burgundy/20 text-burgundy font-mono font-medium"
              >
                {t}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowTimeline((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-medium text-burgundy hover:text-ink transition-colors self-start sm:self-auto"
          >
            <span>
              {showTimeline
                ? lang === 'fr'
                  ? 'Masquer le parcours & certifications'
                  : 'Hide timeline & certifications'
                : lang === 'fr'
                  ? 'Voir parcours & certifications (' + publishedCertifications.length + ')'
                  : 'View timeline & certifications (' + publishedCertifications.length + ')'}
            </span>
            {showTimeline ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showTimeline && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
            <div className="space-y-3">
              <h3 className="font-serif text-lg text-ink">
                {lang === 'fr' ? 'Parcours académique & expériences' : 'Academic & Experience Timeline'}
              </h3>
              <ol className="space-y-3 border-l border-burgundy/25 pl-4">
                {publishedTimeline.slice(0, 6).map((step) => (
                  <li key={step.id} className="space-y-0.5">
                    <div className="text-[11px] font-mono text-burgundy">{step.period[lang]}</div>
                    <div className="text-sm font-medium text-ink">{step.title[lang]}</div>
                    <div className="text-xs text-muted">{step.organization[lang]}</div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-3">
              <h3 className="font-serif text-lg text-ink">
                {lang === 'fr' ? 'Certifications vérifiées' : 'Verified Certifications'}
              </h3>
              <ul className="space-y-2.5">
                {publishedCertifications.map((cert) => (
                  <li
                    key={cert.id}
                    className="p-3 rounded-xl bg-pearl border border-line/80 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-ink">{cert.title[lang]}</div>
                      <div className="text-xs text-muted">{cert.issuer}</div>
                    </div>
                    {cert.year && <span className="text-[11px] font-mono text-burgundy">{cert.year}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
