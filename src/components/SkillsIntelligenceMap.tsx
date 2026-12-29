import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, CheckCircle2, Search, X } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { DomainId, Lang, SkillNode } from '../data/types';
import { PROFILE } from '../data/portfolioData';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface SkillsIntelligenceMapProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  onExploreSkill?: () => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

const ActuarialSchematicSvg: React.FC = () => (
  <svg
    viewBox="0 0 220 56"
    className="w-40 sm:w-48 h-12 shrink-0 opacity-85"
    fill="none"
    aria-hidden="true"
  >
    <line x1="6" y1="46" x2="214" y2="46" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
    <line x1="6" y1="26" x2="214" y2="26" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 3" />
    <line x1="6" y1="10" x2="214" y2="10" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 3" />
    <path
      d="M10 44 C36 42, 54 14, 86 12 C116 10, 136 28, 168 35 C186 39, 198 41, 210 42 L210 46 L10 46 Z"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M10 44 C36 42, 54 14, 86 12 C116 10, 136 28, 168 35 C186 39, 198 41, 210 42"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="86" cy="12" r="2.5" fill="currentColor" />
    <circle cx="146" cy="30" r="2.5" fill="currentColor" fillOpacity="0.7" />
    <line x1="146" y1="30" x2="146" y2="46" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
    <text x="150" y="42" fill="currentColor" fillOpacity="0.65" fontSize="8" fontFamily="monospace">
      VaR 95%
    </text>
  </svg>
);

export const SkillsIntelligenceMap: React.FC<SkillsIntelligenceMapProps> = ({
  lang,
  onSelectProject,
  onExploreSkill,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const {
    data,
    publishedProjects: CASE_STUDIES,
    publishedCertifications: CERTIFICATIONS,
    publishedSkills: SKILL_NODES,
  } = usePortfolioStore();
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
  }, [SKILL_NODES, activeDomain, search]);

  const activeNode = useMemo(() => {
    return (
      visibleNodes.find((n) => n.id === selectedSkillId) ||
      visibleNodes[0] ||
      SKILL_NODES[0]
    );
  }, [visibleNodes, selectedSkillId, SKILL_NODES]);

  const linkedProjects = useMemo(
    () => (activeNode ? CASE_STUDIES.filter((c) => activeNode.projectIds.includes(c.id)) : []),
    [activeNode, CASE_STUDIES]
  );

  const linkedCerts = useMemo(
    () => (activeNode ? CERTIFICATIONS.filter((c) => activeNode.certificationIds.includes(c.id)) : []),
    [activeNode, CERTIFICATIONS]
  );

  const getDomainLabel = (domainId: DomainId) =>
    SKILL_DOMAINS.find((d) => d.id === domainId)?.shortLabel[lang] || domainId;

  const pickNode = (id: string) => {
    setSelectedSkillId(id);
    onExploreSkill?.();
  };

  const isDefaultView = activeDomain === 'all' && search.trim() === '' && visibleNodes.length >= 4;
  const flagshipNode = isDefaultView ? visibleNodes[0] : null;
  const sideNodes = isDefaultView ? visibleNodes.slice(1, 3) : [];
  const restNodes = isDefaultView ? visibleNodes.slice(3) : visibleNodes;

  const editorialMatrix = useMemo(
    () => [
      {
        title: lang === 'fr' ? 'Actuariat & Risques' : 'Actuarial & Risk',
        items:
          lang === 'fr'
            ? [
                'Mathématiques actuarielles',
                'Assurance vie & non-vie',
                'Modèles GLM & données discrètes',
                'Réglementation banques / assurances',
              ]
            : [
                'Actuarial mathematics',
                'Life & non-life insurance',
                'GLMs & discrete data analysis',
                'Banking & insurance regulation',
              ],
      },
      {
        title: lang === 'fr' ? 'Finance Quantitative' : 'Quantitative Finance',
        items:
          lang === 'fr'
            ? [
                'Modèle CAPM & bêta sectoriel',
                'Études d’événement (AR / CAR / CAAR)',
                'Tests Patell & Kolari-Pynnönen',
                'Analyse statistique & projections',
              ]
            : [
                'CAPM & sector beta modeling',
                'Event studies (AR / CAR / CAAR)',
                'Patell & Kolari-Pynnönen tests',
                'Statistical testing & projections',
              ],
      },
      {
        title: lang === 'fr' ? 'Corporate & Contrôle' : 'Corporate & Control',
        items:
          lang === 'fr'
            ? [
                'Diagnostic financier, BFR & trésorerie',
                'Montage financier, VAN, TRI & DCF',
                'Suivi budgétaire, écarts & KPI',
                'Comptabilité CGNC & fiscalité (IS/TVA/IR)',
              ]
            : [
                'Financial diagnostics, WCR & cash',
                'Financial structuring, NPV, IRR & DCF',
                'Budget variance tracking & KPIs',
                'Moroccan GAAP (CGNC) & tax (CIT/VAT)',
              ],
      },
      {
        title: lang === 'fr' ? 'Outils & Langues' : 'Tools & Languages',
        items:
          lang === 'fr'
            ? [
                'Python (Pandas, NumPy) · R',
                'Excel avancé (modélisation, TCD, KPI)',
                'SPSS · Sage · SIMPL / SIT',
                'Arabe · Français (C1) · Anglais (C1)',
              ]
            : [
                'Python (Pandas, NumPy) · R',
                'Advanced Excel (modeling, pivots, KPIs)',
                'SPSS · Sage · SIMPL / SIT',
                'Arabic · French (C1) · English (C1)',
              ],
      },
    ],
    [lang]
  );

  const renderSkillCard = (node: SkillNode, index: number, featured = false) => {
    const isSelected = activeNode?.id === node.id;
    const folio = String(index + 1).padStart(2, '0');
    const projectCount = node.projectIds.length;
    const cardPad = featured ? 'p-6 sm:p-7 h-full' : 'p-5';
    const titleSize = featured ? 'text-2xl sm:text-[1.75rem]' : 'text-lg sm:text-xl';
    const descSize = featured ? 'text-sm sm:text-[0.95rem] max-w-xl' : 'text-xs sm:text-sm';

    return (
      <button
        key={node.id}
        type="button"
        onClick={() => pickNode(node.id)}
        aria-pressed={isSelected}
        className={'bento-card text-left w-full flex flex-col justify-between transition-colors ' + cardPad}
        style={{
          borderColor: isSelected ? 'var(--lux-primary-deep)' : 'var(--lux-border)',
          backgroundColor: isSelected ? 'var(--lux-surface-solid)' : 'var(--lux-surface)',
        }}
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-xs tabular-nums px-2 py-0.5 rounded-md border"
                style={{
                  borderColor: isSelected ? 'var(--lux-primary-deep)' : 'var(--lux-border-strong)',
                  backgroundColor: isSelected ? 'var(--lux-primary-deep)' : 'var(--lux-surface-soft)',
                  color: isSelected ? '#FFFAF7' : 'var(--lux-primary)',
                }}
              >
                {folio}
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--lux-ink-muted)' }}>
                {getDomainLabel(node.domainId)}
              </span>
            </div>
            {featured && (
              <div style={{ color: 'var(--lux-primary)' }}>
                <ActuarialSchematicSvg />
              </div>
            )}
          </div>

          <h3
            className={'font-display font-medium leading-snug ' + titleSize}
            style={{ color: 'var(--lux-ink)' }}
          >
            {node.name[lang]}
          </h3>

          <p
            className={'mt-2 leading-relaxed ' + descSize}
            style={{ color: 'var(--lux-ink-muted)' }}
          >
            {node.description[lang]}
          </p>
        </div>

        <div
          className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--lux-border)' }}
        >
          <div className="flex flex-wrap gap-1.5">
            {node.tools.map((tool) => (
              <span
                key={tool}
                className="px-2.5 py-0.5 rounded-md border text-xs font-mono"
                style={{
                  borderColor: 'var(--lux-border-strong)',
                  backgroundColor: 'var(--lux-surface-soft)',
                  color: 'var(--lux-ink)',
                }}
              >
                {tool}
              </span>
            ))}
          </div>
          <span className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--lux-primary)' }}>
            {projectCount}{' '}
            {lang === 'fr' ? (projectCount > 1 ? 'preuves' : 'preuve') : projectCount > 1 ? 'cases' : 'case'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 relative border-t"
      style={{ borderColor: 'var(--lux-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono tracking-wider mb-2" style={{ color: 'var(--lux-primary)' }}>
              {lang === 'fr' ? '03 · COMPÉTENCES & OUTILS' : '03 · SKILLS & TOOLKIT'}
            </p>
            <h2
              id="skills-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-medium leading-[1.1]"
              style={{ color: 'var(--lux-ink)' }}
            >
              {lang === 'fr' ? (
                <>
                  Expertise quantitative &{' '}
                  <em className="italic font-normal" style={{ color: 'var(--lux-primary)' }}>
                    socle financier
                  </em>
                </>
              ) : (
                <>
                  Quantitative expertise &{' '}
                  <em className="italic font-normal" style={{ color: 'var(--lux-primary)' }}>
                    financial foundation
                  </em>
                </>
              )}
            </h2>
            {onCollectFragment && (
              <div className="mt-2">
                <VaultFragmentTrigger
                  fragmentId="GLM-03"
                  code="λ-03"
                  collected={collectedFragments.includes('GLM-03')}
                  lang={lang}
                  onCollect={onCollectFragment}
                />
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr'
                ? 'Chaque compétence est reliée directement aux outils maîtrisés, aux certifications obtenues et aux études de cas vérifiables — sans barres de pourcentage arbitraires.'
                : 'Every skill maps directly to real tools, verified certifications, and concrete CV case studies — with no arbitrary percentage bars.'}
            </p>
          </div>
        </div>

        {/* Search & Domain Filter Bar */}
        <div
          className="bento-card p-4 mb-8 flex flex-col md:flex-row gap-3 md:items-center justify-between"
          style={{ backgroundColor: 'var(--lux-surface-solid)' }}
        >
          <div className="relative md:w-72">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--lux-ink-muted)' }}
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label={lang === 'fr' ? 'Filtrer une compétence ou un outil' : 'Filter a skill or tool'}
              placeholder={lang === 'fr' ? 'Rechercher Python, R, GLM, CAPM, Sage...' : 'Search Python, R, GLM, CAPM, Sage...'}
              className="w-full pl-9 pr-8 py-2 rounded-lg border text-xs sm:text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--lux-surface-soft)',
                borderColor: 'var(--lux-border-strong)',
                color: 'var(--lux-ink)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded"
                style={{ color: 'var(--lux-ink-muted)' }}
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={lang === 'fr' ? 'Filtrer par domaine' : 'Filter by domain'}>
            <button
              type="button"
              onClick={() => setActiveDomain('all')}
              aria-pressed={activeDomain === 'all'}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
              style={
                activeDomain === 'all'
                  ? {
                      borderColor: 'var(--lux-primary-deep)',
                      backgroundColor: 'var(--lux-primary-deep)',
                      color: '#FFFAF7',
                    }
                  : {
                      borderColor: 'var(--lux-border-strong)',
                      backgroundColor: 'transparent',
                      color: 'var(--lux-ink-muted)',
                    }
              }
            >
              {lang === 'fr' ? 'Tous (' + SKILL_NODES.length + ')' : 'All (' + SKILL_NODES.length + ')'}
            </button>
            {SKILL_DOMAINS.map((d) => {
              const active = activeDomain === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveDomain(d.id)}
                  aria-pressed={active}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                  style={
                    active
                      ? {
                          borderColor: 'var(--lux-primary-deep)',
                          backgroundColor: 'var(--lux-primary-deep)',
                          color: '#FFFAF7',
                        }
                      : {
                          borderColor: 'var(--lux-border-strong)',
                          backgroundColor: 'transparent',
                          color: 'var(--lux-ink-muted)',
                        }
                  }
                >
                  {d.shortLabel[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Numbered Bento Grid */}
        {visibleNodes.length === 0 ? (
          <div className="bento-card p-8 text-center mb-8">
            <p className="text-sm" style={{ color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr'
                ? 'Aucune compétence ne correspond à ce filtre.'
                : 'No skill matches this filter.'}
            </p>
          </div>
        ) : isDefaultView && flagshipNode ? (
          <div className="space-y-5 mb-8">
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7">
                {renderSkillCard(flagshipNode, 0, true)}
              </div>
              <div className="lg:col-span-5 flex flex-col gap-5">
                {sideNodes.map((n, idx) => renderSkillCard(n, idx + 1, false))}
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {restNodes.map((n, idx) => renderSkillCard(n, idx + 3, false))}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5 mb-8">
            {visibleNodes.map((n, idx) => renderSkillCard(n, idx, false))}
          </div>
        )}

        {/* Active Skill — Verified CV Evidence & Linked Deliverables Strip */}
        {activeNode && (
          <div
            className="bento-card p-6 sm:p-7 mb-12"
            style={{
              backgroundColor: 'var(--lux-surface-solid)',
              borderColor: 'var(--lux-border-strong)',
            }}
          >
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 text-xs font-mono mb-2" style={{ color: 'var(--lux-primary)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'fr' ? 'PREUVE VÉRIFIÉE DU PARCOURS' : 'VERIFIED CV EVIDENCE'} · {getDomainLabel(activeNode.domainId)}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-medium" style={{ color: 'var(--lux-ink)' }}>
                  {activeNode.name[lang]}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                  {activeNode.proof[lang]}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4 lg:border-l lg:pl-6" style={{ borderColor: 'var(--lux-border)' }}>
                <div>
                  <p className="text-xs font-mono mb-2" style={{ color: 'var(--lux-ink-muted)' }}>
                    {lang === 'fr' ? 'ÉTUDES DE CAS ASSOCIÉES' : 'LINKED CASE STUDIES'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {linkedProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors"
                        style={{
                          borderColor: 'var(--lux-primary-deep)',
                          color: 'var(--lux-primary-deep)',
                          backgroundColor: 'var(--lux-surface-soft)',
                        }}
                      >
                        <span>{proj.title[lang]}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>

                {linkedCerts.length > 0 && (
                  <div>
                    <p className="text-xs font-mono mb-2" style={{ color: 'var(--lux-ink-muted)' }}>
                      {lang === 'fr' ? 'CERTIFICATIONS LIÉES' : 'RELATED CERTIFICATIONS'}
                    </p>
                    <ul className="space-y-1.5">
                      {linkedCerts.map((cert) => (
                        <li
                          key={cert.id}
                          className="flex items-center gap-2 text-xs"
                          style={{ color: 'var(--lux-ink)' }}
                        >
                          <Award className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                          <span>
                            {cert.title[lang]}{' '}
                            <span style={{ color: 'var(--lux-ink-muted)' }}>— {cert.issuer}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4-Column Editorial Hairline Overview Matrix (3-Second Recruiter Scan) */}
        <div className="pt-8 border-t" style={{ borderColor: 'var(--lux-border)' }}>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
            <p className="text-xs font-mono tracking-wider" style={{ color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr' ? 'SYNTHÈSE ÉDITORIALE DES COMPÉTENCES' : 'EDITORIAL SKILLS OVERVIEW'}
            </p>
            <p className="font-display italic text-sm" style={{ color: 'var(--lux-primary)' }}>
              {lang === 'fr'
                ? 'EMSI Tanger · 5e année Génie Financier'
                : 'EMSI Tangier · 5th-Year Financial Engineering'}
            </p>
          </div>

          <div
            className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x"
            style={{ borderColor: 'var(--lux-border)' }}
          >
            {editorialMatrix.map((col, idx) => {
              const padClass = 'py-5 lg:py-0 ' + (idx > 0 ? 'lg:pl-7 ' : '') + (idx < editorialMatrix.length - 1 ? 'lg:pr-7' : '');
              return (
                <div
                  key={col.title}
                  className={padClass}
                  style={{ borderColor: 'var(--lux-border)' }}
                >
                  <h3
                    className="font-display text-2xl font-medium mb-3.5"
                    style={{ color: 'var(--lux-ink)' }}
                  >
                    {col.title}
                  </h3>
                  <ul className="space-y-2">
                    {col.items.map((item) => (
                      <li
                        key={item}
                        className="font-display italic text-[1.02rem] leading-snug"
                        style={{ color: 'var(--lux-ink-muted)' }}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Soft Skills Quiet Hairline Footer */}
          <div
            className="mt-8 pt-5 border-t flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
            style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}
          >
            <span className="font-mono uppercase tracking-wider" style={{ color: 'var(--lux-primary)' }}>
              {lang === 'fr' ? 'Savoir-être' : 'Core strengths'}
            </span>
            {PROFILE.softSkills[lang].map((s, i) => (
              <React.Fragment key={s}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <span>{s}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
