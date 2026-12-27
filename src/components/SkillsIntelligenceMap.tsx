import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, CheckCircle2, Layers, Wrench } from 'lucide-react';
import {
  CASE_STUDIES,
  CERTIFICATIONS,
  PROFILE,
  SKILL_DOMAINS,
  SKILL_NODES,
} from '../data/portfolioData';
import { DomainId, Lang } from '../data/types';

interface SkillsIntelligenceMapProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

export const SkillsIntelligenceMap: React.FC<SkillsIntelligenceMapProps> = ({
  lang,
  onSelectProject,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<DomainId | 'all'>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(SKILL_NODES[0].id);

  const visibleNodes = useMemo(() => {
    if (selectedDomain === 'all') return SKILL_NODES;
    return SKILL_NODES.filter((s) => s.domainId === selectedDomain);
  }, [selectedDomain]);

  const activeSkill =
    SKILL_NODES.find((s) => s.id === selectedSkillId) || visibleNodes[0] || SKILL_NODES[0];

  const activeDomain = SKILL_DOMAINS.find((d) => d.id === activeSkill.domainId);
  const linkedProjects = CASE_STUDIES.filter((c) => activeSkill.projectIds.includes(c.id));
  const linkedCerts = CERTIFICATIONS.filter((c) => activeSkill.certificationIds.includes(c.id));

  return (
    <section id="skills" className="py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              {lang === 'fr' ? '02 · Cartographie interactive' : '02 · Interactive Mapping'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white mt-1">
              Skills Intelligence Map
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg">
            {lang === 'fr'
              ? 'Sélectionnez une compétence pour inspecter ses outils associés, les stages et projets où elle a été mobilisée et ses preuves concrètes.'
              : 'Select any skill node to inspect its associated tools, CV projects/internships, certifications, and concrete proof.'}
          </p>
        </div>

        {/* Ordered Tools Ribbon (exact CV order) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 mr-1">
            {lang === 'fr' ? 'STACK OUTILS :' : 'CORE STACK:'}
          </span>
          {PROFILE.toolsOrdered.map((tool) => (
            <span
              key={tool.name}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-midnight-900/70 text-slate-800 dark:text-slate-200"
            >
              <span className="font-semibold text-cyan-600 dark:text-cyan-300">{tool.name}</span>
              <span className="text-slate-500 dark:text-slate-400">· {tool.detail}</span>
            </span>
          ))}
        </div>

        {/* Domain Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedDomain('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
              selectedDomain === 'all'
                ? 'bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 border-transparent'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400/60'
            }`}
          >
            {lang === 'fr' ? 'Tous les domaines' : 'All domains'}
          </button>
          {SKILL_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setSelectedDomain(d.id);
                const first = SKILL_NODES.find((s) => s.domainId === d.id);
                if (first) setSelectedSkillId(first.id);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                selectedDomain === d.id
                  ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-200 border-cyan-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400/60'
              }`}
            >
              {d.shortLabel[lang]}
            </button>
          ))}
        </div>

        {/* Interactive Network + Proof Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Clickable Skill Nodes */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {visibleNodes.map((node) => {
              const dom = SKILL_DOMAINS.find((d) => d.id === node.domainId);
              const isSelected = node.id === activeSkill.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedSkillId(node.id)}
                  className={`bento-card p-4 text-left transition-all ${
                    isSelected
                      ? 'ring-2 ring-cyan-400 border-cyan-400/80'
                      : 'hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: dom?.accent || '#22D3EE' }}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                      {dom?.shortLabel[lang]}
                    </span>
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-950 dark:text-white leading-snug">
                    {node.name[lang]}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {node.tools.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Detailed Skill Proof Panel */}
          <div className="lg:col-span-6 bento-card p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-400">
              <Layers className="w-4 h-4" />
              <span>{activeDomain?.label[lang]}</span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                {activeSkill.name[lang]}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {activeSkill.description[lang]}
              </p>
            </div>

            {/* Proof */}
            <div className="p-4 rounded-xl bg-cyan-500/8 border border-cyan-500/25">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-cyan-700 dark:text-cyan-300 mb-1">
                <CheckCircle2 className="w-4 h-4" />
                {lang === 'fr' ? 'PREUVE CONCRÈTE (CV)' : 'CONCRETE PROOF (CV)'}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeSkill.proof[lang]}
              </p>
            </div>

            {/* Tools */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                <Wrench className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'OUTILS ASSOCIÉS' : 'ASSOCIATED TOOLS'}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeSkill.tools.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-lg text-xs font-mono font-medium bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-cyan-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Linked Projects */}
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                {lang === 'fr' ? 'STAGES & PROJETS MOBILISÉS' : 'LINKED INTERNSHIPS & PROJECTS'}
              </div>
              <div className="space-y-2">
                {linkedProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-400/60 bg-white/70 dark:bg-midnight-950/60 flex items-center justify-between gap-2 transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.title[lang]}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {p.organization[lang]} · {p.period[lang]}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-cyan-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Linked Certifications */}
            {linkedCerts.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                  <Award className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'CERTIFICATIONS CORRESPONDANTES' : 'MATCHING CERTIFICATIONS'}
                </div>
                <div className="space-y-1.5">
                  {linkedCerts.map((c) => (
                    <div
                      key={c.id}
                      className="text-xs px-3 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-800 dark:text-indigo-200"
                    >
                      <span className="font-semibold">{c.title[lang]}</span> — {c.issuer}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
