import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, CheckCircle2, Layers, Search, Wrench } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { DomainId, Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface SkillsIntelligenceMapProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  onExploreSkill?: () => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

// Fixed constellation coordinates for the 8 authentic skill nodes
const NODE_POS: Record<string, { x: number; y: number }> = {
  'sk-actuariat-math': { x: 115, y: 78 },
  'sk-glm-risques': { x: 240, y: 54 },
  'sk-quant-event': { x: 375, y: 88 },
  'sk-montage-van': { x: 430, y: 195 },
  'sk-diagnostic-corp': { x: 335, y: 270 },
  'sk-controle-budget': { x: 185, y: 268 },
  'sk-compta-fisc': { x: 82, y: 195 },
  'sk-python-data': { x: 255, y: 165 },
};

// Edges connecting skills that share projects or analytical pipelines
const EDGES: [string, string][] = [
  ['sk-python-data', 'sk-actuariat-math'],
  ['sk-python-data', 'sk-glm-risques'],
  ['sk-python-data', 'sk-quant-event'],
  ['sk-python-data', 'sk-diagnostic-corp'],
  ['sk-python-data', 'sk-controle-budget'],
  ['sk-actuariat-math', 'sk-glm-risques'],
  ['sk-glm-risques', 'sk-quant-event'],
  ['sk-quant-event', 'sk-montage-van'],
  ['sk-montage-van', 'sk-diagnostic-corp'],
  ['sk-diagnostic-corp', 'sk-controle-budget'],
  ['sk-controle-budget', 'sk-compta-fisc'],
  ['sk-compta-fisc', 'sk-actuariat-math'],
];

export const SkillsIntelligenceMap: React.FC<SkillsIntelligenceMapProps> = ({
  lang,
  onSelectProject,
  onExploreSkill,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const { data, publishedProjects: CASE_STUDIES, publishedCertifications: CERTIFICATIONS, publishedSkills: SKILL_NODES } = usePortfolioStore();
  const SKILL_DOMAINS = data.domains;
  const [activeDomain, setActiveDomain] = useState<DomainId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(SKILL_NODES[0]?.id || '');

  const visibleNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SKILL_NODES.filter((node) => {
      if (activeDomain !== 'all' && node.domainId !== activeDomain) return false;
      if (!q) return true;
      return [node.name.fr, node.name.en, node.description.fr, node.description.en, ...node.tools]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [activeDomain, search]);

  const activeNode = useMemo(() => {
    return (
      visibleNodes.find((n) => n.id === selectedSkillId) ||
      visibleNodes[0] ||
      SKILL_NODES[0]
    );
  }, [visibleNodes, selectedSkillId]);

  const connectedIds = useMemo(() => {
    const set = new Set<string>([activeNode.id]);
    for (const [a, b] of EDGES) {
      if (a === activeNode.id) set.add(b);
      if (b === activeNode.id) set.add(a);
    }
    return set;
  }, [activeNode.id]);

  const linkedProjects = useMemo(
    () => CASE_STUDIES.filter((c) => activeNode.projectIds.includes(c.id)),
    [activeNode, CASE_STUDIES]
  );

  const linkedCerts = useMemo(
    () => CERTIFICATIONS.filter((c) => activeNode.certificationIds.includes(c.id)),
    [activeNode, CERTIFICATIONS]
  );

  const getAccent = (domainId: DomainId) =>
    SKILL_DOMAINS.find((d) => d.id === domainId)?.accent || '#22D3EE';

  const pickNode = (id: string) => {
    setSelectedSkillId(id);
    onExploreSkill?.();
  };

  return (
    <section id="skills" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 text-xs font-semibold mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>Interactive Skills Universe</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Constellation des Compétences & Preuves' : 'Skills Constellation & Verified Evidence'}
            </h2>
            {onCollectFragment && <div className="mt-2"><VaultFragmentTrigger fragmentId="GLM-03" code="λ-03" collected={collectedFragments.includes('GLM-03')} lang={lang} onCollect={onCollectFragment} /></div>}
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {lang === 'fr'
                ? 'Cliquez sur un nœud du réseau pour éclairer les compétences liées, les outils mobilisés, les certifications et les études de cas associées.'
                : 'Click any constellation node to highlight connected skills, tools, certifications, and linked CV case studies.'}
            </p>
          </div>
        </div>

        {/* Search & Domain Filter Bar */}
        <div className="bento-card p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'fr' ? 'Filtrer une compétence ou un outil...' : 'Search a skill or tool...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveDomain('all')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                activeDomain === 'all'
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {lang === 'fr' ? 'Tous (8)' : 'All (8)'}
            </button>
            {SKILL_DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveDomain(d.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  activeDomain === d.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {d.shortLabel[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Constellation + Proof Panel */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bento-card p-4 sm:p-6">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center justify-between">
              <span>{lang === 'fr' ? 'Réseau interactif (cliquez sur un nœud)' : 'Interactive Network (click a node)'}</span>
              <span className="font-mono text-cyan-500">{visibleNodes.length} {lang === 'fr' ? 'nœuds actifs' : 'active nodes'}</span>
            </div>
            <svg viewBox="0 0 510 330" className="w-full h-72 sm:h-80 select-none">
              {/* Edges */}
              {EDGES.map(([a, b]) => {
                const pa = NODE_POS[a];
                const pb = NODE_POS[b];
                if (!pa || !pb) return null;
                const isLit = a === activeNode.id || b === activeNode.id;
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke={isLit ? '#22D3EE' : '#64748B'}
                    strokeOpacity={isLit ? 0.75 : 0.22}
                    strokeWidth={isLit ? 2.2 : 1.1}
                    strokeDasharray={isLit ? undefined : '3 4'}
                  />
                );
              })}

              {/* Nodes */}
              {SKILL_NODES.map((node) => {
                const pos = NODE_POS[node.id] || { x: 250, y: 160 };
                const inFilter = visibleNodes.some((v) => v.id === node.id);
                const isSelected = node.id === activeNode.id;
                const isConnected = connectedIds.has(node.id);
                const accent = getAccent(node.domainId);
                return (
                  <g
                    key={node.id}
                    onClick={() => pickNode(node.id)}
                    className="cursor-pointer"
                    opacity={inFilter ? (isConnected ? 1 : 0.55) : 0.18}
                  >
                    {isSelected && (
                      <circle cx={pos.x} cy={pos.y} r="25" fill={accent} fillOpacity="0.18" />
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 14 : 10}
                      fill={isSelected ? accent : '#0F172A'}
                      stroke={accent}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 26}
                      textAnchor="middle"
                      className="fill-slate-800 dark:fill-slate-200 text-[9.5px] font-semibold"
                    >
                      {node.name[lang].slice(0, 24)}
                      {node.name[lang].length > 24 ? '…' : ''}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick pill selectors for keyboard / mobile accessibility */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {visibleNodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => pickNode(n.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                    n.id === activeNode.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {n.name[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Right Evidence Card */}
          <div className="lg:col-span-5 bento-card p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-500">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {SKILL_DOMAINS.find((d) => d.id === activeNode.domainId)?.label[lang]}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeNode.name[lang]}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeNode.description[lang]}
              </p>

              <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-cyan-600 dark:text-cyan-300 block mb-1">
                  {lang === 'fr' ? 'Preuve concrète (CV) :' : 'Verified CV Evidence:'}
                </strong>
                {activeNode.proof[lang]}
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                  {lang === 'fr' ? 'Outils associés' : 'Associated Tools'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeNode.tools.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-md text-xs font-mono bg-cyan-500/10 border border-cyan-500/25 text-cyan-700 dark:text-cyan-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {linkedProjects.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {lang === 'fr' ? 'Projets & stages liés :' : 'Linked Projects & Internships:'}
                  </div>
                  <div className="space-y-1.5">
                    {linkedProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectProject(p.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100/80 dark:bg-slate-900/70 hover:border-cyan-400 border border-slate-200 dark:border-slate-800 text-xs text-left text-slate-800 dark:text-slate-200 transition"
                      >
                        <span className="font-medium">{p.title[lang]}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {linkedCerts.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    <Award className="w-3.5 h-3.5 text-indigo-400" />
                    {lang === 'fr' ? 'Certifications associées' : 'Linked Certifications'}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {linkedCerts.map((c) => (
                      <li key={c.id}>
                        • {c.title[lang]} ({c.issuer})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
