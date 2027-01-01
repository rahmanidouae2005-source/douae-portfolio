import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, BookOpen, Calendar, ChevronDown, ChevronUp, ExternalLink, Layers, Wrench } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import {
  CANONICAL_TOOL_ORDER,
  EXPERTISE_FAMILIES_V22,
  PROBLEM_SOLVING_STEPS_V22,
  matchFamilyEvidence,
} from '../../engines/v22Engines';

interface ExpertiseV22Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

const VERIFIED_GITHUB_REPOS = [
  {
    name: 'douae-portfolio',
    lang: 'TypeScript',
    url: 'https://github.com/rahmanidouae2005-source/douae-portfolio',
    descFr: 'Plateforme interactive d’intelligence financière & simulateurs pédagogiques',
    descEn: 'Interactive financial intelligence platform & pedagogical simulators',
  },
  {
    name: 'rahmanidouae2005-source',
    lang: 'Profile',
    url: 'https://github.com/rahmanidouae2005-source/rahmanidouae2005-source',
    descFr: 'Profil GitHub officiel de Douae Rahmani',
    descEn: 'Official GitHub profile of Douae Rahmani',
  },
];

export const ExpertiseV22: React.FC<ExpertiseV22Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();

  const [familyId, setFamilyId] = useState<string>(EXPERTISE_FAMILIES_V22[0].id);
  const [toolFilter, setToolFilter] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [showActivity, setShowActivity] = useState<boolean>(false);

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);
  const publishedCerts = useMemo(() => data.certifications.filter((c) => c.status === 'published'), [data.certifications]);
  const publishedTimeline = useMemo(() => data.timeline.filter((t) => t.status === 'published'), [data.timeline]);

  const activeFamily = EXPERTISE_FAMILIES_V22.find((f) => f.id === familyId) ?? EXPERTISE_FAMILIES_V22[0];
  const evidence = useMemo(
    () => matchFamilyEvidence(activeFamily, publishedProjects, publishedCerts, toolFilter),
    [activeFamily, publishedProjects, publishedCerts, toolFilter]
  );

  const activeStep = PROBLEM_SOLVING_STEPS_V22[activeStepIdx] ?? PROBLEM_SOLVING_STEPS_V22[0];

  return (
    <section id="chapter-02" aria-label="02 — EXPERTISE" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      {/* PART A: 6-FAMILY FINANCIAL EXPERTISE MAP */}
      <div className="mb-8 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          02 · EXPERTISE · FINANCIAL EXPERTISE MAP
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Six familles d’expertise, ' : 'Six domains of expertise, '}
          <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">
            {fr ? 'reliées à leurs preuves.' : 'linked to real proof.'}
          </span>
        </h2>
      </div>

      {/* Canonical Tool Filter Bar (Strict order: Python, R, Excel, SPSS, Sage, SIMPL — zero percentages) */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C243E] dark:text-[#C9A87C]">
          {fr ? 'Filtrer par outil :' : 'Filter by tool:'}
        </span>
        <button
          type="button"
          onClick={() => setToolFilter(null)}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
            toolFilter === null
              ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA] dark:border-[#C9A87C] dark:bg-[#C9A87C] dark:text-[#241A25]'
              : 'border-[#DCA5B5] bg-white text-[#3C2233] hover:bg-[#F5DCE7]/60 dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
          }`}
        >
          {fr ? 'Tous' : 'All'}
        </button>
        {CANONICAL_TOOL_ORDER.map((tool) => (
          <button
            key={tool}
            type="button"
            onClick={() => setToolFilter(toolFilter === tool ? null : tool)}
            className={`rounded-full border px-3 py-1 font-mono text-xs font-semibold transition ${
              toolFilter === tool
                ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA] dark:border-[#C9A87C] dark:bg-[#C9A87C] dark:text-[#241A25]'
                : 'border-[#DCA5B5] bg-white text-[#3C2233] hover:bg-[#F5DCE7]/60 dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
            }`}
          >
            {tool}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4" role="tablist" aria-label="6 Financial Expertise Families">
          {EXPERTISE_FAMILIES_V22.map((fam, idx) => {
            const active = fam.id === activeFamily.id;
            return (
              <button
                key={fam.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => { setFamilyId(fam.id); setToolFilter(null); }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  active
                    ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA] shadow-md dark:border-[#C9A87C] dark:bg-[#C9A87C] dark:text-[#241A25]'
                    : 'border-[#DCA5B5]/70 bg-white text-[#241A25] hover:border-[#B76E91] hover:bg-[#F5DCE7]/40 dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
                }`}
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold">0{idx + 1}</span>
                  <p className="font-serif text-lg font-medium">{fr ? fam.titleFr : fam.titleEn}</p>
                  <p className={`font-mono text-[10px] ${active ? 'text-[#FCF7FA] dark:text-[#241A25]' : 'text-[#5C243E] dark:text-[#DCA5B5]'}`}>
                    {fam.tools.join(' · ')}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="rounded-[28px] border border-[#DCA5B5]/65 bg-white p-6 shadow-sm lg:col-span-8 dark:border-white/15 dark:bg-[#2B1D2D]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCA5B5]/45 pb-4 dark:border-white/10">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">
                {toolFilter ? `${fr ? 'PREUVES OUTIL' : 'TOOL PROOF'} · ${toolFilter}` : fr ? 'FAMILLE SÉLECTIONNÉE' : 'SELECTED FAMILY'}
              </span>
              <h3 className="mt-1 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                {fr ? activeFamily.titleFr : activeFamily.titleEn}
              </h3>
            </div>
            <span className="rounded-full border border-[#B76E91]/50 bg-[#F5DCE7]/70 px-3 py-1 font-mono text-[11px] font-semibold text-[#5C243E] dark:bg-white/10 dark:text-[#F5DCE7]">
              {evidence.projects.length} {fr ? 'projet(s)' : 'project(s)'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#DCA5B5]/50 bg-[#FCF7FA] p-4 dark:border-white/10 dark:bg-white/5">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#702D4B] dark:text-[#C9A87C]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fr ? 'Compétences & Modèles' : 'Skills & Models'}</span>
              </p>
              <ul className="space-y-1 text-xs text-[#241A25] dark:text-[#F0E3EA]">
                {(fr ? activeFamily.skillsFr : activeFamily.skillsEn).map((s) => <li key={s}>• {s}</li>)}
                {(fr ? activeFamily.modelsFr : activeFamily.modelsEn).map((m) => (
                  <li key={m} className="font-mono text-[11px] text-[#5C243E] dark:text-[#DCA5B5]">→ {m}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DCA5B5]/50 bg-[#FCF7FA] p-4 dark:border-white/10 dark:bg-white/5">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#702D4B] dark:text-[#C9A87C]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fr ? 'Formation & Certifications' : 'Education & Certifications'}</span>
              </p>
              <p className="text-xs leading-relaxed text-[#241A25] dark:text-[#F0E3EA]">
                {fr ? activeFamily.educationFr : activeFamily.educationEn}
              </p>
              <ul className="mt-2.5 space-y-1 border-t border-[#DCA5B5]/40 pt-2 text-[11px] text-[#3E2736] dark:border-white/10 dark:text-[#E8D4DF]">
                {evidence.certifications.slice(0, 3).map((c) => (
                  <li key={c.id} className="flex items-start gap-1">
                    <Award className="mt-0.5 h-3 w-3 shrink-0 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                    <span>{c.title[lang]} ({c.issuer})</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#702D4B] dark:text-[#C9A87C]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fr ? 'Projets où cette expertise est démontrée' : 'Projects demonstrating this expertise'}</span>
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {evidence.projects.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p.id)}
                  className="group flex items-center justify-between rounded-xl border border-[#DCA5B5]/60 bg-[#FCF7FA] px-3.5 py-2.5 text-left transition hover:border-[#702D4B] dark:border-white/10 dark:bg-white/5 dark:hover:border-[#C9A87C]"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#241A25] group-hover:text-[#702D4B] dark:text-[#FCF7FA] dark:group-hover:text-[#C9A87C]">
                      {p.title[lang]}
                    </p>
                    <p className="font-mono text-[10px] text-[#5C243E] dark:text-[#DCA5B5]">{p.tools.join(' · ')}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PART B: HOW I SOLVE FINANCIAL PROBLEMS (Interactive 6-Step Methodology) */}
      <div className="mt-14 rounded-[30px] border border-[#DCA5B5]/55 bg-gradient-to-br from-[#241A25] via-[#321C2E] to-[#1D1220] p-6 text-[#FCF7FA] shadow-xl sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A87C]">
              HOW I SOLVE FINANCIAL PROBLEMS · 6-STEP METHODOLOGY
            </p>
            <h3 className="mt-1.5 font-serif text-2xl font-medium sm:text-3xl">
              UNDERSTAND → COLLECT → MODEL → ANALYZE → VISUALIZE → DECIDE
            </h3>
          </div>
          <span className="font-mono text-xs text-[#F5DCE7]">
            {fr ? 'Étape' : 'Step'} 0{activeStep.step} / 06
          </span>
        </div>

        {/* Interactive 6-Step Pipeline Pills */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {PROBLEM_SOLVING_STEPS_V22.map((s, idx) => {
            const active = idx === activeStepIdx;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25] shadow-md'
                    : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                }`}
              >
                <span className="block font-mono text-[9px] font-bold">0{s.step}</span>
                <span className="block font-mono text-[11px] font-bold">{s.code}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Step Detail Panel */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-black/25 p-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            <h4 className="font-serif text-xl font-medium text-[#FCF7FA]">
              0{activeStep.step} · {fr ? activeStep.titleFr : activeStep.titleEn}
            </h4>
            <p className="text-xs leading-relaxed text-[#F5E9F0]">{fr ? activeStep.goalFr : activeStep.goalEn}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeStep.tools.map((t) => (
                <span key={t} className="rounded-full border border-[#C9A87C]/50 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#C9A87C]">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-1.5 lg:col-span-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DCA5B5]">
              {fr ? 'Méthodes mobilisées' : 'Methods Used'}
            </p>
            <ul className="space-y-1 text-xs text-[#F5E9F0]">
              {(fr ? activeStep.methodsFr : activeStep.methodsEn).map((m) => <li key={m}>• {m}</li>)}
            </ul>
            <p className="pt-2 text-[11px] text-[#C9A87C]">
              <strong>{fr ? 'Livrable :' : 'Expected output:'}</strong> {fr ? activeStep.outputFr : activeStep.outputEn}
            </p>
          </div>
          <div className="flex flex-col justify-between rounded-xl border border-[#C9A87C]/35 bg-[#702D4B]/35 p-3.5 lg:col-span-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C9A87C]">
                {fr ? 'Exemple authentique' : 'Authentic Example'}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#FCF7FA]">
                {fr ? activeStep.exampleFr : activeStep.exampleEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectProject(activeStep.exampleProjectId)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#C9A87C] underline underline-offset-4 hover:text-white"
            >
              <span>{fr ? 'Ouvrir l’étude de cas' : 'Open Case Study'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* PART C: PROFESSIONAL ACTIVITY TIMELINE (Progressive Disclosure) */}
      <div className="mt-8 rounded-3xl border border-[#DCA5B5]/65 bg-white p-5 dark:border-white/15 dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">
                {fr ? 'Activité Professionnelle & Timeline Authentique' : 'Professional Activity & Authentic Timeline'}
              </p>
              <p className="text-xs text-[#5C243E] dark:text-[#DCA5B5]">
                {fr
                  ? 'Forum Assur’Carrière (26 nov. 2026 · 3e place), stages TMSA / DRI / STM, EMSI Tanger & dépôts GitHub vérifiés.'
                  : 'Forum Assur’Carrière (Nov 26, 2026 · 3rd place), TMSA / DRI / STM internships, EMSI Tangier & verified GitHub repos.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowActivity((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/60 bg-[#FCF7FA] px-4 py-2 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/10 dark:text-[#FCF7FA]"
          >
            <span>{showActivity ? (fr ? 'Masquer la timeline' : 'Hide Timeline') : (fr ? 'Voir la timeline & GitHub' : 'View Timeline & GitHub')}</span>
            {showActivity ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>

        {showActivity && (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-8">
              {publishedTimeline.map((step) => (
                <div key={step.id} className="rounded-2xl border border-[#DCA5B5]/50 bg-[#FCF7FA] p-3.5 dark:border-white/10 dark:bg-[#241A25]/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#241A25] dark:text-[#FCF7FA]">
                      {step.title[lang]} — {step.organization[lang]}
                    </p>
                    <span className="font-mono text-[10px] font-semibold text-[#702D4B] dark:text-[#C9A87C]">
                      {step.period[lang]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#3E2736] dark:text-[#E8D4DF]">{step.description[lang]}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2.5 lg:col-span-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#702D4B] dark:text-[#C9A87C]">
                GITHUB PUBLIC · rahmanidouae2005-source
              </p>
              {VERIFIED_GITHUB_REPOS.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-2xl border border-[#DCA5B5]/55 bg-[#FCF7FA] p-3.5 transition hover:border-[#702D4B] dark:border-white/10 dark:bg-[#241A25]/80"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#241A25] dark:text-[#FCF7FA]">{repo.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-[11px] text-[#3E2736] dark:text-[#E8D4DF]">{fr ? repo.descFr : repo.descEn}</p>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
