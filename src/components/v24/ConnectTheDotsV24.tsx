import React, { useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, GraduationCap, Link2, Sparkles, Wrench } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { CANONICAL_TOOLS_V23 } from '../../engines/v23Engines';
import { buildConnectTheDotsNodes, SkillDomainFilterV24 } from '../../engines/v24Engines';

interface ConnectTheDotsV24Props {
  lang: Lang;
}

const DOMAIN_TABS: { id: SkillDomainFilterV24; fr: string; en: string }[] = [
  { id: 'all', fr: 'Tous les domaines', en: 'All Domains' },
  { id: 'financial', fr: 'Finance & Actuariat', en: 'Finance & Actuarial' },
  { id: 'statistical', fr: 'Statistiques & Quant', en: 'Statistics & Quant' },
  { id: 'technological', fr: 'Tech & Data', en: 'Tech & Data' },
];

export const ConnectTheDotsV24: React.FC<ConnectTheDotsV24Props> = ({ lang }) => {
  const { publishedProjects, publishedCertifications, publishedTimeline } = usePortfolioStore();
  const [domainFilter, setDomainFilter] = useState<SkillDomainFilterV24>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('financial-1');
  const [showTimeline, setShowTimeline] = useState(false);

  const allNodes = useMemo(
    () => buildConnectTheDotsNodes(publishedProjects, publishedCertifications),
    [publishedProjects, publishedCertifications]
  );

  const filteredNodes = useMemo(() => {
    const base = domainFilter === 'all' ? allNodes : allNodes.filter((n) => n.domain === domainFilter);
    // FLIP-friendly reorganization: bring the selected node to the front of the grid
    return [...base].sort((a, b) => (a.id === selectedNodeId ? -1 : b.id === selectedNodeId ? 1 : 0));
  }, [allNodes, domainFilter, selectedNodeId]);

  const activeNode = filteredNodes.find((n) => n.id === selectedNodeId) || filteredNodes[0];

  const projectMap = useMemo(() => new Map(publishedProjects.map((p) => [p.id, p])), [publishedProjects]);
  const certMap = useMemo(() => new Map(publishedCertifications.map((c) => [c.id, c])), [publishedCertifications]);

  const connectedProjects = activeNode
    ? activeNode.projectIds.map((id) => projectMap.get(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
    : [];
  const connectedCerts = activeNode
    ? activeNode.certificationIds.map((id) => certMap.get(id)).filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];

  return (
    <section id="chapter-02" className="py-16 lg:py-20 bg-ivory border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header + Domain Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-burgundy/20">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy font-semibold">
              02 · The Way I Think · Connect The Dots
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
              {lang === 'fr'
                ? 'Cliquez une compétence pour illuminer ses preuves.'
                : 'Select a skill to light up its verified proof.'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={lang === 'fr' ? 'Filtrer par domaine' : 'Filter by domain'}>
            {DOMAIN_TABS.map((tab) => {
              const active = domainFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setDomainFilter(tab.id);
                    const nextFirst = tab.id === 'all' ? allNodes[0] : allNodes.find((n) => n.domain === tab.id);
                    if (nextFirst) setSelectedNodeId(nextFirst.id);
                  }}
                  className={
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ' +
                    (active
                      ? 'bg-burgundy text-pearl border-burgundy'
                      : 'bg-white text-ink border-line hover:border-burgundy/40')
                  }
                >
                  {lang === 'fr' ? tab.fr : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Network Grid (left) + Illuminated Proof Inspector (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Skill Nodes */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted">
              <span>{lang === 'fr' ? 'Nœuds de compétences (sans pourcentages arbitraires)' : 'Skill nodes (zero arbitrary percentages)'}</span>
              <span className="text-burgundy">{filteredNodes.length} {lang === 'fr' ? 'nœuds actifs' : 'active nodes'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredNodes.map((node) => {
                const active = activeNode?.id === node.id;
                const domainLabel =
                  node.domain === 'financial'
                    ? lang === 'fr' ? 'Finance & Actuariat' : 'Finance & Actuarial'
                    : node.domain === 'statistical'
                      ? lang === 'fr' ? 'Statistiques' : 'Statistics'
                      : 'Tech & Data';
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={active}
                    className={
                      'text-left p-4 rounded-2xl border transition-all duration-300 ' +
                      (active
                        ? 'bg-burgundy text-pearl border-burgundy shadow-md sm:col-span-2'
                        : 'bg-white/90 text-ink border-line hover:border-burgundy/45 hover:bg-pearl/60')
                    }
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider mb-1">
                      <span className={active ? 'text-[#F5E6CE] font-semibold' : 'text-burgundy font-semibold'}>
                        {domainLabel}
                      </span>
                      <span className={active ? 'text-ballet' : 'text-muted'}>
                        {node.projectIds.length} {lang === 'fr' ? 'projets' : 'projects'} · {node.tools.length} {lang === 'fr' ? 'outils' : 'tools'}
                      </span>
                    </div>
                    <div className="text-sm font-medium leading-snug">
                      {lang === 'fr' ? node.labelFr : node.labelEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Illuminated Connection Graph & Proof Panel */}
          {activeNode && (
            <div className="lg:col-span-5 rounded-3xl bg-white border border-burgundy/25 shadow-sm p-6 space-y-5">
              {/* Visual SVG Connection Hub */}
              <div className="rounded-2xl bg-pearl/70 border border-line/80 p-4">
                <svg viewBox="0 0 320 92" className="w-full h-24" role="img" aria-label="Graphe de connexions actif">
                  {/* Illuminated connection edges */}
                  <line x1="72" y1="46" x2="180" y2="18" stroke="#702D4B" strokeWidth="1.8" />
                  <line x1="72" y1="46" x2="180" y2="46" stroke="#B76E91" strokeWidth="1.8" />
                  <line x1="72" y1="46" x2="180" y2="74" stroke="#C9A87C" strokeWidth="1.8" />
                  {/* Origin skill node */}
                  <circle cx="56" cy="46" r="18" fill="#702D4B" />
                  <text x="56" y="49" textAnchor="middle" fill="#FCF7FA" fontSize="9" fontFamily="monospace">DR</text>
                  {/* Target proof nodes */}
                  <rect x="180" y="6" width="132" height="22" rx="11" fill="#FAF6F0" stroke="#702D4B" strokeWidth="1" />
                  <text x="246" y="20" textAnchor="middle" fill="#241A25" fontSize="9.5" fontFamily="monospace">
                    {connectedProjects.length} {lang === 'fr' ? 'Projets liés' : 'Linked Projects'}
                  </text>
                  <rect x="180" y="35" width="132" height="22" rx="11" fill="#FAF6F0" stroke="#B76E91" strokeWidth="1" />
                  <text x="246" y="49" textAnchor="middle" fill="#241A25" fontSize="9.5" fontFamily="monospace">
                    {activeNode.tools.length} {lang === 'fr' ? 'Outils vérifiés' : 'Verified Tools'}
                  </text>
                  <rect x="180" y="64" width="132" height="22" rx="11" fill="#FAF6F0" stroke="#C9A87C" strokeWidth="1" />
                  <text x="246" y="78" textAnchor="middle" fill="#241A25" fontSize="9.5" fontFamily="monospace">
                    {connectedCerts.length} {lang === 'fr' ? 'Certifications' : 'Certifications'}
                  </text>
                </svg>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Méthode & Preuves reliées' : 'Method & Linked Proof'}
                </div>
                <h3 className="font-serif text-xl text-ink">
                  {lang === 'fr' ? activeNode.labelFr : activeNode.labelEn}
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  {lang === 'fr' ? activeNode.methodFr : activeNode.methodEn}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted flex items-center gap-1.5 mb-1.5">
                    <Link2 className="w-3 h-3 text-burgundy" />
                    {lang === 'fr' ? 'Projets associés' : 'Associated Projects'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {connectedProjects.slice(0, 3).map((proj) => (
                      <a
                        key={proj.id}
                        href="#chapter-03"
                        className="px-2.5 py-1 rounded-full bg-ivory border border-burgundy/25 text-burgundy hover:bg-burgundy hover:text-pearl transition-colors"
                      >
                        {proj.title[lang]}
                      </a>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted flex items-center gap-1.5 mb-1.5">
                    <Wrench className="w-3 h-3 text-burgundy" />
                    {lang === 'fr' ? 'Outils mobilisés' : 'Tools Used'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeNode.tools.map((tool) => (
                      <span key={tool} className="px-2.5 py-0.5 rounded-full bg-pearl border border-line font-mono text-ink">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-line/70 space-y-1.5">
                  <div className="flex items-start gap-2 text-ink/85">
                    <GraduationCap className="w-3.5 h-3.5 text-burgundy shrink-0 mt-0.5" />
                    <span>{lang === 'fr' ? activeNode.educationFr : activeNode.educationEn}</span>
                  </div>
                  {connectedCerts.length > 0 && (
                    <div className="flex items-start gap-2 text-muted">
                      <Award className="w-3.5 h-3.5 text-burgundy shrink-0 mt-0.5" />
                      <span>{connectedCerts.slice(0, 3).map((c) => c.issuer).join(' · ')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Canonical Tool Order Strip + Collapsible Timeline & Certifications */}
        <div className="pt-4 border-t border-burgundy/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono uppercase tracking-[0.18em] text-muted">
              {lang === 'fr' ? 'Stack vérifiée :' : 'Verified stack:'}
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
                  ? 'Masquer parcours & certifications'
                  : 'Hide timeline & certifications'
                : lang === 'fr'
                  ? 'Parcours & certifications (' + publishedCertifications.length + ')'
                  : 'Timeline & certifications (' + publishedCertifications.length + ')'}
            </span>
            {showTimeline ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showTimeline && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
            <ol className="space-y-3 border-l border-burgundy/25 pl-4">
              {publishedTimeline.slice(0, 6).map((step) => (
                <li key={step.id} className="space-y-0.5">
                  <div className="text-[11px] font-mono text-burgundy">{step.period[lang]}</div>
                  <div className="text-sm font-medium text-ink">{step.title[lang]}</div>
                  <div className="text-xs text-muted">{step.organization[lang]}</div>
                </li>
              ))}
            </ol>
            <ul className="space-y-2">
              {publishedCertifications.map((cert) => (
                <li key={cert.id} className="p-3 rounded-xl bg-pearl border border-line/80 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-ink">{cert.title[lang]}</div>
                    <div className="text-xs text-muted">{cert.issuer}</div>
                  </div>
                  {cert.year && <span className="text-[11px] font-mono text-burgundy">{cert.year}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};
