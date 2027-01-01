import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { ManagedProject, usePortfolioStore } from '../../store/PortfolioStore';

interface SelectedWorkV19Props {
  lang: Lang;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'montage-financier', 'diagnostic-ocp'];

const MiniDashboardArt: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'ipo-cash-plus') {
    return (
      <svg viewBox="0 0 280 96" className="h-24 w-full" aria-hidden="true">
        <line x1="12" y1="68" x2="268" y2="68" stroke="rgba(201,168,124,0.35)" strokeDasharray="3 3" />
        <path d="M16,66 L66,60 L118,52 L168,26 L218,32 L264,20" fill="none" stroke="#C9A87C" strokeWidth="2.5" />
        {[16, 66, 118, 168, 218, 264].map((x, i) => (
          <circle key={x} cx={x} cy={[66, 60, 52, 26, 32, 20][i]} r="3.5" fill={i === 3 ? '#B76E91' : '#FCF6F8'} stroke="#702D4B" strokeWidth="1.5" />
        ))}
        <text x="16" y="88" fill="#DCA5B5" fontSize="9" fontFamily="monospace">CAR[-2,+2] · Modèle de marché (illustratif)</text>
      </svg>
    );
  }
  if (id === 'montage-financier') {
    return (
      <svg viewBox="0 0 280 96" className="h-24 w-full" aria-hidden="true">
        {[28, 44, 58, 72, 82].map((h, i) => (
          <rect key={i} x={24 + i * 48} y={80 - h} width="26" height={h} rx="6" fill={i % 2 === 0 ? '#B76E91' : '#C9A87C'} opacity="0.88" />
        ))}
        <text x="24" y="92" fill="#DCA5B5" fontSize="9" fontFamily="monospace">VAN · TRI · WACC · Stress DSCR</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 96" className="h-24 w-full" aria-hidden="true">
      <path d="M18,72 C75,58 115,30 165,36 C210,40 238,24 264,18" fill="none" stroke="#DCA5B5" strokeWidth="2.4" />
      <path d="M18,78 C85,74 135,56 185,54 C225,52 248,44 264,38" fill="none" stroke="#C9A87C" strokeWidth="2" strokeDasharray="4 3" />
      <text x="18" y="92" fill="#DCA5B5" fontSize="9" fontFamily="monospace">Rentabilité · Solvabilité · BFR</text>
    </svg>
  );
};

export const SelectedWorkV19: React.FC<SelectedWorkV19Props> = ({
  lang,
  externalProjectId,
  onClearExternalProject,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showArchive, setShowArchive] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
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

  const openModalId = externalProjectId || activeId;
  const activeProject = published.find((p) => p.id === openModalId) ?? null;

  const closeModal = () => {
    setActiveId(null);
    onClearExternalProject?.();
  };

  return (
    <section
      id="work"
      aria-label="Chapter 3 — WHAT I BUILD"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          03 · WHAT I BUILD · SELECTED WORK
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF6F8]">
          {fr ? 'Trois études phares. ' : 'Three flagship studies. '}
          <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">
            {fr ? 'Présentées à l’essentiel.' : 'Distilled to their essence.'}
          </span>
        </h2>
        <p className="mt-2 max-w-xl text-sm text-[#4F3846] dark:text-[#E8D4DF]">
          {fr
            ? 'Problématique, méthodologie et résultats authentiques. Ouvrez une étude pour explorer l’analyse complète.'
            : 'Problem, methodology, and authentic results. Open any study for the complete breakdown.'}
        </p>
      </div>

      {/* 3 Keynote-Style Flagship Product Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {flagship.map((proj, idx) => (
          <article
            key={proj.id}
            className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#DCA5B5]/45 bg-[#241A25] p-6 text-[#FCF6F8] shadow-[0_20px_50px_rgba(36,26,37,0.16)] transition duration-300 hover:-translate-y-1.5 hover:border-[#C9A87C]/70"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A87C]">
                <span>0{idx + 1} · {proj.period[lang]}</span>
                <span>{proj.tools.slice(0, 2).join(' · ')}</span>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <MiniDashboardArt id={proj.id} />
              </div>

              <h3 className="mt-5 font-serif text-2xl font-medium leading-snug text-[#FCF6F8]">
                {proj.title[lang]}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#E8D4DF]">{proj.tagline[lang]}</p>

              <div className="mt-4 rounded-2xl border border-[#C9A87C]/25 bg-white/[0.04] p-3 text-xs text-[#F5DFE8]">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#C9A87C]">
                  {fr ? 'Résultat clé' : 'Key Result'}
                </div>
                <p className="mt-1 line-clamp-3 leading-relaxed">{proj.results[lang]}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveId(proj.id)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FCF6F8] px-4 py-2.5 text-xs font-semibold text-[#241A25] transition hover:bg-[#C9A87C]"
            >
              <span>{fr ? 'Explore the full study' : 'Explore the full study'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </article>
        ))}
      </div>

      {/* Progressive Disclosure: Secondary Projects & Internships Gallery */}
      <div className="mt-10 rounded-[26px] border border-[#DCA5B5]/45 bg-[#F5DFE8]/35 p-5 dark:border-white/10 dark:bg-[#2C1E2E]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-medium text-[#241A25] dark:text-[#FCF6F8]">
              {fr
                ? `Autres réalisations & stages (${secondary.length})`
                : `Additional Projects & Internships (${secondary.length})`}
            </h3>
            <p className="text-xs text-[#4F3846] dark:text-[#DCA5B5]">
              {fr ? 'TMSA (Tanger Med), DRI Tanger, STM, Akdital, Entrepreneuriat — recherche & filtres.' : 'TMSA (Tanger Med), DRI Tangier, STM, Akdital, Entrepreneurship — searchable archive.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#702D4B]/35 bg-[#FCF6F8] px-4 py-2 text-xs font-semibold text-[#702D4B] hover:bg-[#F5DFE8] dark:border-[#C9A87C]/40 dark:bg-white/5 dark:text-[#FCF6F8]"
          >
            <span>{showArchive ? (fr ? 'Masquer la galerie' : 'Hide gallery') : (fr ? 'Ouvrir la galerie' : 'Open gallery')}</span>
            {showArchive ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showArchive && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#702D4B]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={fr ? 'Filtrer par mot-clé ou outil...' : 'Filter by keyword or tool...'}
                  className="w-full rounded-full border border-[#DCA5B5]/60 bg-[#FCF6F8] py-2 pl-9 pr-4 text-xs text-[#241A25] placeholder-[#4F3846]/70 dark:border-white/15 dark:bg-[#241A25] dark:text-[#FCF6F8]"
                />
              </div>
              {(['all', 'internship', 'project'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    kindFilter === k
                      ? 'bg-[#702D4B] text-[#FCF6F8] dark:bg-[#C9A87C] dark:text-[#241A25]'
                      : 'border border-[#DCA5B5]/50 bg-[#FCF6F8] text-[#241A25] dark:bg-white/5 dark:text-[#FCF6F8]'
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
                  onClick={() => setActiveId(p.id)}
                  className="rounded-2xl border border-[#DCA5B5]/45 bg-[#FCF6F8] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#702D4B] dark:border-white/10 dark:bg-[#241A25]"
                >
                  <div className="font-mono text-[10px] uppercase text-[#702D4B] dark:text-[#C9A87C]">{p.period[lang]}</div>
                  <div className="mt-1 font-serif text-lg font-medium text-[#241A25] dark:text-[#FCF6F8]">{p.title[lang]}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#4F3846] dark:text-[#E8D4DF]">{p.tagline[lang]}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Smooth Card-to-Case-Study Morph Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title[lang]}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/75 p-4 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-[30px] border border-[#C9A87C]/45 bg-[#FCF6F8] p-6 shadow-2xl sm:p-8 dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DCA5B5]/35 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
                  {activeProject.organization[lang]} · {activeProject.period[lang]}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-[#241A25] dark:text-[#FCF6F8]">
                  {activeProject.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="rounded-full border border-[#DCA5B5]/50 p-2 text-[#241A25] hover:bg-[#F5DFE8] dark:text-[#FCF6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DCA5B5]/35 bg-[#F5DFE8]/35 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#702D4B] dark:text-[#C9A87C]">
                  {fr ? 'Problématique & Contexte' : 'Problem & Context'}
                </div>
                <p className="mt-1.5 leading-relaxed text-[#241A25] dark:text-[#FCF6F8]">{activeProject.context[lang]}</p>
              </div>
              <div className="rounded-2xl border border-[#DCA5B5]/35 bg-[#F5DFE8]/35 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#702D4B] dark:text-[#C9A87C]">
                  {fr ? 'Résultats authentiques' : 'Authentic Results'}
                </div>
                <p className="mt-1.5 leading-relaxed text-[#241A25] dark:text-[#FCF6F8]">{activeProject.results[lang]}</p>
                {activeProject.resultsNote?.[lang] && (
                  <p className="mt-2 font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">
                    {activeProject.resultsNote[lang]}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#DCA5B5]/35 p-4 dark:border-white/10">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#702D4B] dark:text-[#C9A87C]">
                {fr ? 'Méthodologie' : 'Methodology'}
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[#4F3846] dark:text-[#E8D4DF]">
                {activeProject.methodology[lang].map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeProject.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[#C9A87C]/50 px-2.5 py-0.5 font-mono text-[10px] text-[#702D4B] dark:text-[#C9A87C]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
