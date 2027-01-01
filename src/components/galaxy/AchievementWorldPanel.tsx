import React, { useMemo, useState } from 'react';
import { Award, ExternalLink, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore, ManagedProject } from '../../store/PortfolioStore';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  onSelectProject: (id: string) => void;
  onCompleteQuest: () => void;
}

const CANONICAL_SKILLS_ORDER = ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'];

export const AchievementWorldPanel: React.FC<Props> = ({ lang, questCompleted, onSelectProject, onCompleteQuest }) => {
  const { data } = usePortfolioStore();
  const [inspectedAward, setInspectedAward] = useState<boolean>(false);
  const [activeCaseStudy, setActiveCaseStudy] = useState<ManagedProject | null>(null);

  const publishedProjects = useMemo(
    () => data.projects.filter((p) => p.status === 'published'),
    [data.projects]
  );
  const publishedCerts = useMemo(
    () => data.certifications.filter((c) => c.status === 'published'),
    [data.certifications]
  );
  const orderedSkills = useMemo(() => {
    const pub = data.skills.filter((s) => s.status === 'published');
    return [...pub].sort((a, b) => {
      const ia = CANONICAL_SKILLS_ORDER.findIndex((k) => a.name[lang].toLowerCase().includes(k.toLowerCase()));
      const ib = CANONICAL_SKILLS_ORDER.findIndex((k) => b.name[lang].toLowerCase().includes(k.toLowerCase()));
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [data.skills]);

  const checkUnlock = (awardDone: boolean, caseDone: boolean) => {
    if (!questCompleted && awardDone && caseDone) {
      onCompleteQuest();
    }
  };

  return (
    <div className="space-y-4">
      {/* 3rd Place Forum Assur'Carrière 2026 Spotlight */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2D5A7]/40 bg-gradient-to-r from-[#5A183B]/80 via-[#3B1028]/80 to-[#240D1B]/90 p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2D5A7]/20 text-[#F2D5A7]">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2D5A7]">
              {lang === 'fr' ? 'Distinction Phare · 26 Novembre 2026' : 'Flagship Distinction · November 26, 2026'}
            </div>
            <h4 className="mt-0.5 text-sm font-semibold text-[#FDF7F9]">
              {lang === 'fr'
                ? '3e place — Forum Assur’Carrière 2026 (Fédération Marocaine de l’Assurance · Prix Atlantic Re)'
                : '3rd Place — Forum Assur’Carrière 2026 (Moroccan Insurance Federation · Atlantic Re Prize)'}
            </h4>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setInspectedAward(true);
            checkUnlock(true, Boolean(activeCaseStudy));
          }}
          className="rounded-full border border-[#F2D5A7]/50 bg-[#F2D5A7]/15 px-3 py-1.5 text-xs font-medium text-[#FDF7F9] hover:bg-[#F2D5A7]/25"
        >
          {inspectedAward ? '✓ Distinction vérifiée' : lang === 'fr' ? 'Examiner le prix' : 'Inspect Award'}
        </button>
      </div>

      {/* Levitating Projects Gallery */}
      <div>
        <div className="mb-2 text-xs font-semibold text-[#F5D7E3]">
          {lang === 'fr'
            ? `Projets authentiques en lévitation (${publishedProjects.length}) — synchronisés sur la base centrale`
            : `Levitating Authentic Projects (${publishedProjects.length}) — synced to central store`}
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {publishedProjects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                setActiveCaseStudy(proj);
                checkUnlock(inspectedAward, true);
              }}
              className="group rounded-2xl border border-white/15 bg-white/[0.05] p-3.5 text-left transition duration-300 hover:-translate-y-1.5 hover:border-[#F2D5A7]/50 hover:bg-white/[0.09] hover:shadow-[0_14px_34px_rgba(242,213,167,0.14)]"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-[#F2D5A7]">
                <span>{proj.period[lang]}</span>
                <span className="opacity-70 group-hover:opacity-100">{lang === 'fr' ? 'Étude de cas →' : 'Case study →'}</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-[#FDF7F9]">{proj.title[lang]}</div>
              <p className="mt-1 line-clamp-2 text-xs text-[#E6CAD7]">{proj.context[lang]}</p>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {proj.tools.slice(0, 4).map((t) => (
                  <span key={t} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F5D7E3]">
                    {t}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Inline Immersive Case Study Modal */}
      {activeCaseStudy && (
        <div className="rounded-2xl border border-[#F2D5A7]/40 bg-[#180A15] p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#F2D5A7]">
                {activeCaseStudy.period[lang]} · {lang === 'fr' ? 'Étude de cas authentique' : 'Authentic Case Study'}
              </div>
              <h4 className="mt-0.5 text-base font-semibold text-[#FDF7F9]">{activeCaseStudy.title[lang]}</h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveCaseStudy(null)}
              aria-label="Fermer"
              className="rounded-full border border-white/15 p-1 text-[#E6CAD7] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] uppercase text-[#F2D5A7]">{lang === 'fr' ? 'Contexte' : 'Context'}</div>
              <p className="mt-1 text-[#FDF7F9]">{activeCaseStudy.context[lang]}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] uppercase text-[#F2D5A7]">{lang === 'fr' ? 'Méthode' : 'Method'}</div>
              <p className="mt-1 text-[#FDF7F9]">{activeCaseStudy.methodology[lang].join(' · ')}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] uppercase text-[#F2D5A7]">{lang === 'fr' ? 'Résultats vérifiés' : 'Verified Results'}</div>
              <p className="mt-1 text-[#FDF7F9]">{activeCaseStudy.results[lang]}</p>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => onSelectProject(activeCaseStudy.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2D5A7] px-3.5 py-1.5 text-xs font-semibold text-[#1B0D18]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Ouvrir dans le Centre d’Intelligence Projets' : 'Open in Full Project Center'}
            </button>
          </div>
        </div>
      )}

      {/* Certifications & Ordered Skills (No Percentage Bars) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="mb-2 text-xs font-semibold text-[#FDF7F9]">
            {lang === 'fr' ? `Certifications (${publishedCerts.length})` : `Certifications (${publishedCerts.length})`}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {publishedCerts.map((c) => (
              <span key={c.id} className="rounded-full border border-[#F2D5A7]/25 bg-[#F2D5A7]/10 px-2.5 py-1 text-[11px] text-[#FDF7F9]">
                {c.title[lang]} · <span className="text-[#E6CAD7]">{c.issuer}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="mb-2 text-xs font-semibold text-[#FDF7F9]">
            {lang === 'fr' ? 'Compétences techniques (ordre authentique)' : 'Technical Skills (Authentic Order)'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {orderedSkills.map((s) => (
              <span key={s.id} className="rounded-full border border-[#E8B4C8]/30 bg-[#E8B4C8]/15 px-2.5 py-1 font-mono text-[11px] text-[#FDF7F9]">
                {s.name[lang]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Quest Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-2 text-xs text-[#FDF7F9]">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F2D5A7]" />
          {questCompleted
            ? lang === 'fr'
              ? 'Artefact collecté : Étoile Assur’Carrière !'
              : 'Artifact collected: Assur’Carrière Star!'
            : lang === 'fr'
              ? `Puzzle Quête : Examinez le prix Assur’Carrière (${inspectedAward ? '✓' : '○'}) et ouvrez une étude de cas projet (${activeCaseStudy ? '✓' : '○'}).`
              : `Quest Puzzle: Inspect the Assur’Carrière distinction (${inspectedAward ? '✓' : '○'}) and open a project case study (${activeCaseStudy ? '✓' : '○'}).`}
        </span>
      </div>
    </div>
  );
};
