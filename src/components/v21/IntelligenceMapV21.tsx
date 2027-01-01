import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, BookOpen, Layers, Wrench } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface IntelligenceMapV21Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

interface SkillEvidenceNode {
  id: string;
  name: string;
  categoryFr: string;
  categoryEn: string;
  methodsFr: string[];
  methodsEn: string[];
  educationFr: string;
  educationEn: string;
  matchKeywords: string[];
}

// Strict authentic order: Python, R, Excel, SPSS, Sage, SIMPL (zero percentage bars)
const ORDERED_SKILLS: SkillEvidenceNode[] = [
  {
    id: 'python',
    name: 'Python',
    categoryFr: 'Finance Quantitative & Automatisation',
    categoryEn: 'Quantitative Finance & Automation',
    methodsFr: ['Pandas & NumPy', 'Études d’événement CAPM (AR/CAR/CAAR)', 'Simulations Monte-Carlo & Stress Tests'],
    methodsEn: ['Pandas & NumPy', 'CAPM Event Studies (AR/CAR/CAAR)', 'Monte Carlo & Stress Testing'],
    educationFr: 'EMSI Tanger — 5e année Génie Financier · Stage TMSA',
    educationEn: 'EMSI Tangier — 5th-Year Financial Engineering · TMSA Internship',
    matchKeywords: ['python', 'capm', 'ipo', 'tmsa', 'data'],
  },
  {
    id: 'r',
    name: 'R',
    categoryFr: 'Actuariat, Économétrie & Tests Statistiques',
    categoryEn: 'Actuarial Science, Econometrics & Statistical Tests',
    methodsFr: ['Tests paramétriques & non paramétriques (Patell, Kolari-Pynnönen)', 'Modèles linéaires généralisés (GLM)', 'Analyse de données & probabilités actuarielles'],
    methodsEn: ['Parametric & non-parametric tests (Patell, Kolari-Pynnönen)', 'Generalized Linear Models (GLM)', 'Actuarial probability & data analysis'],
    educationFr: 'EMSI Tanger — Option Actuariat & Finance · Forum Assur’Carrière 2026',
    educationEn: 'EMSI Tangier — Actuarial & Finance Track · Forum Assur’Carrière 2026',
    matchKeywords: ['r', 'actuar', 'stat', 'ipo', 'econom'],
  },
  {
    id: 'excel',
    name: 'Excel',
    categoryFr: 'Modélisation Financière & Ingénierie Corporate',
    categoryEn: 'Financial Modeling & Corporate Engineering',
    methodsFr: ['DCF, VAN, TRI & WACC', 'Tableaux d’amortissement, BFR, FRNG & Plans de financement', 'Tableaux croisés dynamiques & KPI de pilotage'],
    methodsEn: ['DCF, NPV, IRR & WACC', 'Amortization schedules, Working Capital & Financing plans', 'Pivot tables & KPI reporting'],
    educationFr: 'EMSI Tanger · Stage TMSA (Financement infrastructures portuaires)',
    educationEn: 'EMSI Tangier · TMSA Internship (Port infrastructure financing)',
    matchKeywords: ['excel', 'montage', 'ocp', 'akdital', 'tmsa', 'business'],
  },
  {
    id: 'spss',
    name: 'SPSS',
    categoryFr: 'Analyse Statistique & Études Quantitatives',
    categoryEn: 'Statistical Analysis & Quantitative Studies',
    methodsFr: ['Statistiques descriptives & inférentielles', 'Tests d’hypothèses & corrélations', 'Segmentation et validation empirique'],
    methodsEn: ['Descriptive & inferential statistics', 'Hypothesis testing & correlation', 'Empirical validation'],
    educationFr: 'EMSI Tanger — Modules Statistiques & Analyse de Données',
    educationEn: 'EMSI Tangier — Statistics & Data Analysis Modules',
    matchKeywords: ['spss', 'stat', 'diagnostic', 'entrepreneuriat'],
  },
  {
    id: 'sage',
    name: 'Sage',
    categoryFr: 'Comptabilité Générale & Contrôle Interne',
    categoryEn: 'General Accounting & Internal Control',
    methodsFr: ['Saisie comptable & rapprochements bancaires', 'Contrôle des pièces justificatives & lettrage', 'Préparation des états de synthèse'],
    methodsEn: ['Bookkeeping & bank reconciliations', 'Voucher verification & account matching', 'Financial statement preparation'],
    educationFr: 'Stage STM (Comptabilité, Septembre 2024) · EMSI Tanger',
    educationEn: 'STM Internship (Accounting, Sept 2024) · EMSI Tangier',
    matchKeywords: ['sage', 'stm', 'comptab', 'ocp'],
  },
  {
    id: 'simpl',
    name: 'SIMPL',
    categoryFr: 'Fiscalité Marocaine & Télédéclaration',
    categoryEn: 'Moroccan Tax & E-Filing',
    methodsFr: ['Télédéclaration fiscale & procédures SIT', 'Contrôle de conformité déclarative', 'Suivi des dossiers fiscaux des entreprises'],
    methodsEn: ['Tax e-filing & SIT procedures', 'Tax compliance review', 'Corporate tax file follow-up'],
    educationFr: 'Stage Direction Régionale des Impôts (DRI Tanger, Juillet 2025)',
    educationEn: 'Regional Tax Directorate Internship (DRI Tangier, July 2025)',
    matchKeywords: ['simpl', 'dri', 'fisc', 'imp'],
  },
];

export const IntelligenceMapV21: React.FC<IntelligenceMapV21Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [selectedId, setSelectedId] = useState<string>('python');

  const activeSkill = ORDERED_SKILLS.find((s) => s.id === selectedId) ?? ORDERED_SKILLS[0];

  const linkedProjects = useMemo(() => {
    const published = data.projects.filter((p) => p.status === 'published');
    return published.filter((p) => {
      const hay = `${p.id} ${p.title.fr} ${p.title.en} ${p.tools.join(' ')} ${p.domains.join(' ')}`.toLowerCase();
      return activeSkill.matchKeywords.some((kw) => hay.includes(kw));
    });
  }, [data.projects, activeSkill]);

  const linkedCerts = useMemo(() => {
    const certs = data.certifications.filter((c) => c.status === 'published');
    const matched = certs.filter((c) => {
      const hay = `${c.title.fr} ${c.title.en} ${c.issuer}`.toLowerCase();
      return activeSkill.matchKeywords.some((kw) => hay.includes(kw));
    });
    return matched.length > 0 ? matched : certs.slice(0, 2);
  }, [data.certifications, activeSkill]);

  return (
    <section
      id="chapter-02"
      aria-label="02 — THE WAY I THINK"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-10 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          02 · THE WAY I THINK · THE INTELLIGENCE MAP
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Chaque compétence prouvée ' : 'Every skill backed by '}
          <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
            {fr ? 'par un projet réel.' : 'real project proof.'}
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#3E2736] dark:text-[#F0E3EA]">
          {fr
            ? 'Aucune barre de pourcentage arbitraire : sélectionnez un outil pour explorer les méthodes appliquées, les projets liés, le parcours académique et les certifications authentiques.'
            : 'No arbitrary percentage bars: select any tool to inspect applied methods, linked projects, education, and verified certifications.'}
        </p>
      </div>

      {/* Interactive Ordered Skill Nodes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4" role="tablist" aria-label="Skill Intelligence Map">
          {ORDERED_SKILLS.map((skill, idx) => {
            const active = skill.id === activeSkill.id;
            return (
              <button
                key={skill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(skill.id)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                  active
                    ? 'border-[#702D4B] bg-[#702D4B] text-[#FCF7FA] shadow-md dark:border-[#C9A87C] dark:bg-[#C9A87C] dark:text-[#241A25]'
                    : 'border-[#E9B5CF]/70 bg-white text-[#241A25] hover:border-[#B76E91] hover:bg-[#F5DCE7]/40 dark:border-white/15 dark:bg-white/5 dark:text-[#FCF7FA]'
                }`}
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold">0{idx + 1}</span>
                  <p className="font-serif text-lg font-medium">{skill.name}</p>
                  <p className={`text-[11px] ${active ? 'text-[#FCF7FA] dark:text-[#241A25]' : 'text-[#5C243E] dark:text-[#E9B5CF]'}`}>
                    {fr ? skill.categoryFr : skill.categoryEn}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Dynamic Proof Panel synced to PortfolioStore */}
        <div className="rounded-[28px] border border-[#E9B5CF]/65 bg-[#FAF5EF]/80 p-6 shadow-sm lg:col-span-8 dark:border-white/15 dark:bg-[#2B1D2D]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9B5CF]/50 pb-4 dark:border-white/10">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
                {fr ? 'CARTOGRAPHIE DE PREUVES' : 'EVIDENCE GRAPH'} · {activeSkill.name}
              </span>
              <h3 className="mt-1 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                {fr ? activeSkill.categoryFr : activeSkill.categoryEn}
              </h3>
            </div>
            <span className="rounded-full border border-[#B76E91]/50 bg-[#F5DCE7]/70 px-3 py-1 font-mono text-[11px] font-semibold text-[#5C243E] dark:bg-white/10 dark:text-[#F5DCE7]">
              {linkedProjects.length} {fr ? 'projet(s) lié(s)' : 'linked project(s)'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Methods & Tools */}
            <div className="rounded-2xl border border-[#E9B5CF]/55 bg-white p-4 dark:border-white/10 dark:bg-white/5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#702D4B] dark:text-[#C9A87C]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fr ? 'Méthodes appliquées' : 'Applied Methods'}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#241A25] dark:text-[#F0E3EA]">
                {(fr ? activeSkill.methodsFr : activeSkill.methodsEn).map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
            </div>

            {/* Education & Context */}
            <div className="rounded-2xl border border-[#E9B5CF]/55 bg-white p-4 dark:border-white/10 dark:bg-white/5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#702D4B] dark:text-[#C9A87C]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fr ? 'Formation & Terrain' : 'Education & Experience'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#241A25] dark:text-[#F0E3EA]">
                {fr ? activeSkill.educationFr : activeSkill.educationEn}
              </p>
              <div className="mt-3 border-t border-[#E9B5CF]/40 pt-2.5 dark:border-white/10">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#5C243E] dark:text-[#E9B5CF]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fr ? 'Certifications authentiques' : 'Verified Certifications'}</span>
                </div>
                <ul className="space-y-1 text-[11px] text-[#3E2736] dark:text-[#F0E3EA]">
                  {linkedCerts.slice(0, 3).map((c) => (
                    <li key={c.id}>• {c.title[lang]} ({c.issuer})</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Linked Projects from Central Store */}
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#702D4B] dark:text-[#C9A87C]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fr ? 'Projets & stages associés' : 'Connected Projects & Internships'}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {linkedProjects.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p.id)}
                  className="group flex items-center justify-between rounded-xl border border-[#E9B5CF]/65 bg-white px-3.5 py-2.5 text-left transition hover:border-[#702D4B] dark:border-white/10 dark:bg-white/5 dark:hover:border-[#C9A87C]"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#241A25] group-hover:text-[#702D4B] dark:text-[#FCF7FA] dark:group-hover:text-[#C9A87C]">
                      {p.title[lang]}
                    </p>
                    <p className="font-mono text-[10px] text-[#5C243E] dark:text-[#E9B5CF]">{p.tools.join(' · ')}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
