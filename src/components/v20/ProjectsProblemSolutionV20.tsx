import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { ManagedProject, usePortfolioStore } from '../../store/PortfolioStore';

interface ProjectsProblemSolutionV20Props {
  lang: Lang;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
  onProjectViewed?: (id: string) => void;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'montage-financier', 'diagnostic-ocp'];

export const ProjectsProblemSolutionV20: React.FC<ProjectsProblemSolutionV20Props> = ({
  lang,
  externalProjectId,
  onClearExternalProject,
  onProjectViewed,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [compareSlider, setCompareSlider] = useState<Record<string, number>>({
    'ipo-cash-plus': 68,
    'montage-financier': 72,
    'diagnostic-ocp': 65,
  });
  const [showArchive, setShowArchive] = useState(false);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'project' | 'internship'>('all');

  const published = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);
  const flagship = useMemo(() => {
    const picked = FLAGSHIP_IDS.map((id) => published.find((p) => p.id === id)).filter(Boolean) as ManagedProject[];
    return picked.length === 3 ? picked : published.slice(0, 3);
  }, [published]);

  const secondary = useMemo(() => {
    const flagSet = new Set(flagship.map((p) => p.id));
    return published.filter((p) => !flagSet.has(p.id));
  }, [published, flagship]);

  const filteredSecondary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return secondary.filter((p) => {
      if (kindFilter !== 'all' && p.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        p.title[lang].toLowerCase().includes(q) ||
        p.context[lang].toLowerCase().includes(q) ||
        p.tools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [secondary, query, kindFilter, lang]);

  const openStudy = (id: string) => {
    setActiveId(id);
    onProjectViewed?.(id);
  };

  const openModalId = externalProjectId || activeId;
  const activeProject = published.find((p) => p.id === openModalId) ?? null;

  const closeModal = () => {
    setActiveId(null);
    onClearExternalProject?.();
  };

  return (
    <section
      id="chapter-03"
      aria-label="CHAPTER 03 — WHAT I CREATE"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          CHAPTER 03 · WHAT I CREATE · FROM PROBLEM TO SOLUTION
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'De la problématique ' : 'From problem '}
          <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
            {fr ? 'à l’impact mesuré.' : 'to measured impact.'}
          </span>
        </h2>
        <p className="mt-2 max-w-xl text-sm text-[#4F3846] dark:text-[#E8D4DF]">
          {fr
            ? 'Chaque étude majeure se déploie en quatre séquences authentiques avec comparateur interactif Avant / Après.'
            : 'Each flagship study unfolds in four authentic sequences with an interactive Before / After comparator.'}
        </p>
      </div>

      {/* 3 Flagship Problem-to-Solution Case Studies */}
      <div className="space-y-6">
        {flagship.map((proj, idx) => {
          const sliderVal = compareSlider[proj.id] ?? 65;
          return (
            <article
              key={proj.id}
              className="overflow-hidden rounded-[28px] border border-[#E9B5CF]/50 bg-[#241A25] p-6 text-[#FCF7FA] shadow-[0_20px_50px_rgba(36,26,37,0.16)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A87C]">
                    0{idx + 1} · {proj.period[lang]} · {proj.tools.slice(0, 3).join(' · ')}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">{proj.title[lang]}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => openStudy(proj.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF7FA] px-4 py-2 text-xs font-semibold text-[#241A25] transition hover:bg-[#C9A87C]"
                >
                  <span>{fr ? 'Étude complète' : 'Full Case Study'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* 4 Sequences: THE PROBLEM -> MY THINKING -> THE SOLUTION -> THE IMPACT */}
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#E9B5CF]">01 · THE PROBLEM</div>
                  <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-[#E8D4DF]">{proj.context[lang]}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#E9B5CF]">02 · MY THINKING</div>
                  <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-[#E8D4DF]">{proj.methodology[lang].slice(0, 2).join(' · ')}</p>
                </div>
                <div className="rounded-2xl border border-[#C9A87C]/30 bg-white/[0.05] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#C9A87C]">03 · THE SOLUTION</div>
                  <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-[#FCF7FA]">{proj.tagline[lang]}</p>
                </div>
                <div className="rounded-2xl border border-[#C9A87C]/45 bg-[#702D4B]/35 p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#C9A87C]">04 · THE IMPACT</div>
                  <p className="mt-1.5 line-clamp-4 text-xs leading-relaxed text-[#FCF7FA]">{proj.results[lang]}</p>
                </div>
              </div>

              {/* Interactive Before / After Comparator Slider */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-[#C9A87C]">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {fr ? 'Comparateur Avant (Situation initiale) ↔ Après (Solution structurée)' : 'Before (Initial Situation) ↔ After (Structured Solution) Comparator'}
                  </span>
                  <span className="font-mono text-[#E9B5CF]">{sliderVal}% {fr ? 'Solution' : 'Solution'}</span>
                </div>
                <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[11px] text-[#E8D4DF] sm:col-span-5" style={{ opacity: Math.max(0.35, 1 - sliderVal / 130) }}>
                    <strong className="text-[#E9B5CF]">{fr ? 'Avant :' : 'Before:'}</strong> {proj.objectives[lang][0]}
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderVal}
                      aria-label={`Before/After comparator for ${proj.title[lang]}`}
                      onChange={(e) => setCompareSlider((prev) => ({ ...prev, [proj.id]: Number(e.target.value) }))}
                      className="w-full accent-[#C9A87C]"
                    />
                  </div>
                  <div className="rounded-xl border border-[#C9A87C]/40 bg-[#C9A87C]/10 p-2.5 text-[11px] text-[#FCF7FA] sm:col-span-5" style={{ opacity: Math.max(0.35, sliderVal / 100) }}>
                    <strong className="text-[#C9A87C]">{fr ? 'Après :' : 'After:'}</strong> {proj.modelsAndAnalyses[lang][0]}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Collapsible Searchable Secondary Gallery */}
      <div className="mt-8 rounded-[26px] border border-[#E9B5CF]/50 bg-[#F5DCE7]/40 p-5 dark:border-white/10 dark:bg-[#2C1E2E]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
              {fr ? `Galerie secondaire — Autres réalisations & stages (${secondary.length})` : `Secondary Gallery — Additional Projects & Internships (${secondary.length})`}
            </h3>
            <p className="text-xs text-[#4F3846] dark:text-[#E9B5CF]">
              TMSA (Tanger Med), DRI Tanger, STM, Akdital, Entrepreneuriat
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#702D4B]/35 bg-[#FCF7FA] px-4 py-2 text-xs font-semibold text-[#702D4B] hover:bg-[#F5DCE7] dark:border-[#C9A87C]/40 dark:bg-white/5 dark:text-[#FCF7FA]"
          >
            <span>{showArchive ? (fr ? 'Masquer' : 'Hide') : (fr ? 'Explorer la galerie' : 'Browse gallery')}</span>
            {showArchive ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showArchive && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#702D4B]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={fr ? 'Rechercher un projet, stage ou outil...' : 'Search project, internship, or tool...'}
                  className="w-full rounded-full border border-[#E9B5CF]/70 bg-[#FCF7FA] py-2 pl-9 pr-4 text-xs text-[#241A25] dark:border-white/15 dark:bg-[#241A25] dark:text-[#FCF7FA]"
                />
              </div>
              {(['all', 'internship', 'project'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    kindFilter === k ? 'bg-[#702D4B] text-[#FCF7FA] dark:bg-[#C9A87C] dark:text-[#241A25]' : 'border border-[#E9B5CF]/60 bg-[#FCF7FA] text-[#241A25] dark:bg-white/5 dark:text-[#FCF7FA]'
                  }`}
                >
                  {k === 'all' ? (fr ? 'Tous' : 'All') : k === 'internship' ? (fr ? 'Stages' : 'Internships') : (fr ? 'Projets' : 'Projects')}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredSecondary.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openStudy(p.id)}
                  className="rounded-2xl border border-[#E9B5CF]/50 bg-[#FCF7FA] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#702D4B] dark:border-white/10 dark:bg-[#241A25]"
                >
                  <div className="font-mono text-[10px] uppercase text-[#702D4B] dark:text-[#C9A87C]">{p.period[lang]}</div>
                  <div className="mt-1 font-serif text-lg font-medium text-[#241A25] dark:text-[#FCF7FA]">{p.title[lang]}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#4F3846] dark:text-[#E8D4DF]">{p.tagline[lang]}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Case Study Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/75 p-4 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-[30px] border border-[#C9A87C]/50 bg-[#FCF7FA] p-6 shadow-2xl sm:p-8 dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E9B5CF]/40 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
                  {activeProject.organization[lang]} · {activeProject.period[lang]}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                  {activeProject.title[lang]}
                </h3>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close" className="rounded-full border border-[#E9B5CF]/60 p-2">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E9B5CF]/40 bg-[#F5DCE7]/40 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="font-mono text-[10px] uppercase text-[#702D4B] dark:text-[#C9A87C]">THE PROBLEM</div>
                <p className="mt-1.5 leading-relaxed text-[#241A25] dark:text-[#FCF7FA]">{activeProject.context[lang]}</p>
              </div>
              <div className="rounded-2xl border border-[#E9B5CF]/40 bg-[#F5DCE7]/40 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="font-mono text-[10px] uppercase text-[#702D4B] dark:text-[#C9A87C]">THE IMPACT & LIMITS</div>
                <p className="mt-1.5 leading-relaxed text-[#241A25] dark:text-[#FCF7FA]">{activeProject.results[lang]}</p>
                {activeProject.resultsNote?.[lang] && (
                  <p className="mt-2 font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">{activeProject.resultsNote[lang]}</p>
                )}
                {activeProject.limitsAndPerspectives?.[lang] && (
                  <p className="mt-2 text-xs text-[#4F3846] dark:text-[#E8D4DF]">{activeProject.limitsAndPerspectives[lang]}</p>
                )}
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-[#E9B5CF]/40 p-4 dark:border-white/10">
              <div className="font-mono text-[10px] uppercase text-[#702D4B] dark:text-[#C9A87C]">MY THINKING & METHODOLOGY</div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#4F3846] dark:text-[#E8D4DF]">
                {activeProject.methodology[lang].map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
