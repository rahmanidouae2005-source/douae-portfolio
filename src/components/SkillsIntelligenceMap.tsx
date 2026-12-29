import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Compass,
  LayoutGrid,
  Orbit,
  Search,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { SKILLS_UNIVERSES, SkillUniverse } from '../data/skillsUniverses';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface SkillsIntelligenceMapProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  onExploreSkill?: () => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

const ORBIT_RADII: Record<1 | 2 | 3, number> = {
  1: 92,
  2: 152,
  3: 212,
};

const CX = 260;
const CY = 260;

function getPlanetCoords(u: SkillUniverse) {
  const r = ORBIT_RADII[u.orbit];
  const rad = (u.angleDeg * Math.PI) / 180;
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

export const SkillsIntelligenceMap: React.FC<SkillsIntelligenceMapProps> = ({
  lang,
  onSelectProject,
  onExploreSkill,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const {
    publishedProjects: CASE_STUDIES,
    publishedCertifications: CERTIFICATIONS,
  } = usePortfolioStore();

  const [viewMode, setViewMode] = useState<'galaxy' | 'cards'>('galaxy');
  const [selectedId, setSelectedId] = useState<string>(SKILLS_UNIVERSES[0].id);
  const [orbitFilter, setOrbitFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [search, setSearch] = useState('');

  const activeUniverse = useMemo(
    () => SKILLS_UNIVERSES.find((u) => u.id === selectedId) || SKILLS_UNIVERSES[0],
    [selectedId]
  );

  const filteredUniverses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SKILLS_UNIVERSES.filter((u) => {
      if (orbitFilter !== 'all' && u.orbit !== orbitFilter) return false;
      if (!q) return true;
      const hay = [
        u.title[lang],
        u.description[lang],
        ...u.demonstrated[lang],
        ...u.developing[lang],
        ...u.tools,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orbitFilter, search, lang]);

  const handleSelectUniverse = (id: string) => {
    setSelectedId(id);
    onExploreSkill?.();
  };

  const linkedProjects = CASE_STUDIES.filter((p) => activeUniverse.projectIds.includes(p.id));
  const linkedCerts = CERTIFICATIONS.filter((c) => activeUniverse.certIds.includes(c.id));

  return (
    <section
      id="skills"
      className="py-20 sm:py-24 border-b"
      style={{ borderColor: 'var(--lux-border)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-10">
        {/* Section Header + Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div
              className="text-xs font-mono tracking-wider"
              style={{ color: 'var(--lux-primary)' }}
            >
              {lang === 'fr'
                ? '03 · Skills Universe & Galaxie Interactive (10 univers)'
                : '03 · Skills Universe & Interactive Galaxy (10 universes)'}
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight leading-tight"
              style={{ color: 'var(--lux-ink)' }}
            >
              {lang === 'fr'
                ? 'Dix univers de compétences, prouvés sans pourcentage arbitraire'
                : 'Ten skill universes, evidenced without arbitrary percentages'}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr'
                ? 'Chaque planète distingue strictement ce qui est démontré par mes stages, projets et certifications, ce qui est en cours de développement et mes objectifs d’apprentissage.'
                : 'Each planet strictly separates skills demonstrated through internships, projects, and certifications from skills currently in development and future learning goals.'}
            </p>
          </div>

          {/* Segmented View Toggle + Vault Fragment */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex p-1 rounded-xl border"
              style={{
                backgroundColor: 'var(--lux-surface-soft)',
                borderColor: 'var(--lux-border-strong)',
              }}
              role="tablist"
              aria-label={lang === 'fr' ? 'Mode d’affichage des compétences' : 'Skills view mode'}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'galaxy'}
                data-testid="skills-mode-galaxy"
                onClick={() => setViewMode('galaxy')}
                className={
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ' +
                  (viewMode === 'galaxy'
                    ? 'bg-burgundy text-ivory shadow-sm'
                    : 'hover:opacity-80')
                }
                style={viewMode === 'galaxy' ? undefined : { color: 'var(--lux-ink)' }}
              >
                <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'fr' ? 'Galaxie Interactive' : 'Skills Galaxy'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cards'}
                data-testid="skills-mode-cards"
                onClick={() => setViewMode('cards')}
                className={
                  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ' +
                  (viewMode === 'cards'
                    ? 'bg-burgundy text-ivory shadow-sm'
                    : 'hover:opacity-80')
                }
                style={viewMode === 'cards' ? undefined : { color: 'var(--lux-ink)' }}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'fr' ? 'Grille Éditoriale (10)' : 'Editorial Cards (10)'}
              </button>
            </div>

            {onCollectFragment && (
              <VaultFragmentTrigger
                fragmentId="GLM-03"
                code="λ-03"
                collected={collectedFragments.includes('GLM-03')}
                onCollect={onCollectFragment}
                lang={lang}
              />
            )}
          </div>
        </div>

        {/* Legend bar: 3 honesty tiers */}
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 px-4 rounded-xl border text-xs"
          style={{
            backgroundColor: 'var(--lux-surface-solid)',
            borderColor: 'var(--lux-border)',
            color: 'var(--lux-ink-muted)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--lux-primary-deep)' }}>
            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
            {lang === 'fr' ? 'Démontré (CV, projets, certifications)' : 'Demonstrated (CV, projects, certs)'}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--lux-ink)' }}>
            <TrendingUp className="w-3.5 h-3.5" style={{ color: 'var(--lux-champagne)' }} aria-hidden="true" />
            {lang === 'fr' ? 'En cours de développement' : 'Currently developing'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
            {lang === 'fr' ? 'Objectifs futurs (PFE / M2)' : 'Future learning goals (PFE / M2)'}
          </span>
        </div>

        {/* MODE 1: INTERACTIVE SKILLS GALAXY */}
        {viewMode === 'galaxy' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" data-testid="skills-galaxy-view">
            {/* Left: Architectural Orbital Constellation */}
            <div
              className="lg:col-span-6 rounded-2xl border p-4 sm:p-6 space-y-4"
              style={{
                backgroundColor: 'var(--lux-surface-solid)',
                borderColor: 'var(--lux-border-strong)',
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono" style={{ color: 'var(--lux-primary)' }}>
                  {lang === 'fr' ? 'CONSTELLATION · 3 ORBITES · 10 UNIVERS' : 'CONSTELLATION · 3 ORBITS · 10 UNIVERSES'}
                </span>
                <span className="font-mono" style={{ color: 'var(--lux-ink-muted)' }}>
                  {lang === 'fr' ? 'Cliquez sur une planète' : 'Select any planet'}
                </span>
              </div>

              <div className="relative w-full max-w-[520px] mx-auto aspect-square">
                <svg
                  viewBox="0 0 520 520"
                  className="w-full h-full select-none"
                  role="img"
                  aria-label={lang === 'fr' ? 'Galaxie interactive des 10 univers de compétences de Douae Rahmani' : 'Interactive galaxy of Douae Rahmani’s 10 skill universes'}
                >
                  {/* Subtle architectural crosshair hairlines */}
                  <line x1="32" y1={CY} x2="488" y2={CY} stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
                  <line x1={CX} y1="32" x2={CX} y2="488" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />

                  {/* 3 Concentric Orbital Rings */}
                  {([1, 2, 3] as const).map((orb) => {
                    const isActiveOrbit = activeUniverse.orbit === orb;
                    return (
                      <circle
                        key={orb}
                        cx={CX}
                        cy={CY}
                        r={ORBIT_RADII[orb]}
                        fill="none"
                        stroke={isActiveOrbit ? '#702343' : 'currentColor'}
                        strokeOpacity={isActiveOrbit ? 0.55 : 0.16}
                        strokeWidth={isActiveOrbit ? 1.6 : 1}
                        strokeDasharray={orb === 3 ? '4 4' : undefined}
                      />
                    );
                  })}

                  {/* Active Radial Connection Line */}
                  {(() => {
                    const pt = getPlanetCoords(activeUniverse);
                    return (
                      <line
                        x1={CX}
                        y1={CY}
                        x2={pt.x}
                        y2={pt.y}
                        stroke="#A7436B"
                        strokeWidth="1.4"
                        strokeDasharray="3 3"
                        strokeOpacity="0.7"
                      />
                    );
                  })()}

                  {/* Central Nucleus: DR */}
                  <circle cx={CX} cy={CY} r="36" fill="#702343" />
                  <circle cx={CX} cy={CY} r="41" fill="none" stroke="#D9B78C" strokeWidth="1" strokeOpacity="0.8" />
                  <text
                    x={CX}
                    y={CY - 2}
                    textAnchor="middle"
                    fill="#FFFAF7"
                    fontSize="15"
                    fontFamily="serif"
                    fontWeight="600"
                  >
                    DR
                  </text>
                  <text
                    x={CX}
                    y={CY + 13}
                    textAnchor="middle"
                    fill="#F5C2D7"
                    fontSize="7.5"
                    fontFamily="monospace"
                  >
                    10 UNIVERS
                  </text>

                  {/* 10 Interactive Planets */}
                  {SKILLS_UNIVERSES.map((u) => {
                    const { x, y } = getPlanetCoords(u);
                    const selected = u.id === activeUniverse.id;
                    const labelY = y > CY + 130 ? y + 26 : y - 22;
                    return (
                      <g
                        key={u.id}
                        role="button"
                        tabIndex={0}
                        data-testid={'galaxy-planet-' + u.id}
                        aria-label={u.code + ' ' + u.title[lang]}
                        aria-pressed={selected}
                        onClick={() => handleSelectUniverse(u.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectUniverse(u.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {selected && (
                          <circle
                            cx={x}
                            cy={y}
                            r="23"
                            fill="none"
                            stroke="#D9B78C"
                            strokeWidth="1.8"
                          />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={selected ? 18 : 14}
                          fill={selected ? '#702343' : u.accent}
                          fillOpacity={selected ? 1 : 0.9}
                          stroke="#FFFAF7"
                          strokeWidth="2"
                        />
                        <text
                          x={x}
                          y={y + 3.5}
                          textAnchor="middle"
                          fill="#FFFAF7"
                          fontSize={selected ? '10' : '9'}
                          fontFamily="monospace"
                          fontWeight="600"
                        >
                          {u.code}
                        </text>
                        <text
                          x={x}
                          y={labelY}
                          textAnchor="middle"
                          fill="currentColor"
                          fontSize="9.5"
                          fontWeight={selected ? '700' : '500'}
                          opacity={selected ? 1 : 0.78}
                        >
                          {u.shortLabel[lang]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Quick-access accessible planet pills (ideal for mobile & keyboard) */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                {SKILLS_UNIVERSES.map((u) => {
                  const selected = u.id === activeUniverse.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUniverse(u.id)}
                      data-testid={'galaxy-pill-' + u.id}
                      className={
                        'px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors border ' +
                        (selected ? 'bg-burgundy text-ivory border-burgundy' : 'hover:border-burgundy/40')
                      }
                      style={
                        selected
                          ? undefined
                          : {
                              backgroundColor: 'var(--lux-surface-soft)',
                              borderColor: 'var(--lux-border)',
                              color: 'var(--lux-ink)',
                            }
                      }
                    >
                      {u.code} · {u.shortLabel[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Rich Universe Inspector */}
            <div
              className="lg:col-span-6 rounded-2xl border p-6 sm:p-7 space-y-5"
              style={{
                backgroundColor: 'var(--lux-surface-solid)',
                borderColor: 'var(--lux-border-strong)',
                boxShadow: 'var(--lux-shadow)',
              }}
              data-testid="skills-universe-inspector"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="space-y-1">
                  <div className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
                    {lang === 'fr'
                      ? 'UNIVERS ' + activeUniverse.code + ' / 10 · ORBITE ' + activeUniverse.orbit
                      : 'UNIVERSE ' + activeUniverse.code + ' / 10 · ORBIT ' + activeUniverse.orbit}
                  </div>
                  <h3
                    className="font-display text-2xl sm:text-[1.7rem] font-medium leading-tight"
                    style={{ color: 'var(--lux-ink)' }}
                  >
                    {activeUniverse.title[lang]}
                  </h3>
                </div>
                <Compass className="w-5 h-5 shrink-0 mt-1" style={{ color: 'var(--lux-champagne)' }} aria-hidden="true" />
              </div>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                {activeUniverse.description[lang]}
              </p>

              {/* 1. Demonstrated Skills */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--lux-primary-deep)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                  {lang === 'fr' ? 'Compétences démontrées (CV & réalisations)' : 'Demonstrated Skills (CV & projects)'}
                </h4>
                <ul className="space-y-1.5 text-sm" style={{ color: 'var(--lux-ink)' }}>
                  {activeUniverse.demonstrated[lang].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--lux-primary)' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Developing + 3. Learning Goals */}
              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--lux-ink)' }}>
                    <TrendingUp className="w-3.5 h-3.5" style={{ color: 'var(--lux-champagne)' }} aria-hidden="true" />
                    {lang === 'fr' ? 'En cours de développement' : 'Currently Developing'}
                  </h4>
                  <ul className="space-y-1 text-xs leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                    {activeUniverse.developing[lang].map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--lux-ink)' }}>
                    <Target className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                    {lang === 'fr' ? 'Objectifs d’apprentissage' : 'Learning Goals'}
                  </h4>
                  <ul className="space-y-1 text-xs leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                    {activeUniverse.goals[lang].map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Authentic Tools */}
              <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--lux-ink-muted)' }}>
                  {lang === 'fr' ? 'Outils & technologies associés' : 'Associated Tools & Technologies'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeUniverse.tools.map((tool) => (
                    <span
                      key={tool}
                      className="px-2.5 py-1 rounded-md text-xs font-mono border"
                      style={{
                        backgroundColor: 'var(--lux-surface-soft)',
                        borderColor: 'var(--lux-border)',
                        color: 'var(--lux-ink)',
                      }}
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* Linked Projects & Certifications */}
              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--lux-primary)' }}>
                    {lang === 'fr' ? 'Projets & stages reliés' : 'Linked Projects & Internships'}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {linkedProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectProject(p.id)}
                        className="group flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors hover:border-burgundy/50"
                        style={{
                          backgroundColor: 'var(--lux-surface-soft)',
                          borderColor: 'var(--lux-border)',
                          color: 'var(--lux-ink)',
                        }}
                      >
                        <span className="truncate">{p.title[lang]}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100" style={{ color: 'var(--lux-primary)' }} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--lux-primary)' }}>
                    {lang === 'fr' ? 'Certifications vérifiées' : 'Verified Certifications'}
                  </div>
                  {linkedCerts.length > 0 ? (
                    <div className="space-y-1.5">
                      {linkedCerts.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-start gap-2 px-3 py-2 rounded-lg border text-xs"
                          style={{
                            backgroundColor: 'var(--lux-surface-soft)',
                            borderColor: 'var(--lux-border)',
                            color: 'var(--lux-ink)',
                          }}
                        >
                          <Award className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--lux-champagne)' }} aria-hidden="true" />
                          <div>
                            <div className="font-medium leading-snug">{c.title[lang]}</div>
                            <div className="text-[11px] font-mono" style={{ color: 'var(--lux-ink-muted)' }}>{c.issuer}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
                      {lang === 'fr'
                        ? 'Démontré par le cursus ingénieur EMSI Tanger et les études quantitatives.'
                        : 'Evidenced via EMSI Tangier engineering coursework and quantitative studies.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* MODE 2: ACCESSIBLE EDITORIAL CARDS GRID (ALL 10 UNIVERSES) */
          <div className="space-y-6" data-testid="skills-cards-view">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {([
                  { id: 'all', fr: 'Tous (10)', en: 'All (10)' },
                  { id: 1, fr: 'Orbite 1 · Cœur Finance & Risque', en: 'Orbit 1 · Core Finance & Risk' },
                  { id: 2, fr: 'Orbite 2 · Audit, Data & Code', en: 'Orbit 2 · Audit, Data & Code' },
                  { id: 3, fr: 'Orbite 3 · IA, Stratégie & Leadership', en: 'Orbit 3 · AI, Strategy & Leadership' },
                ] as const).map((f) => {
                  const active = orbitFilter === f.id;
                  return (
                    <button
                      key={String(f.id)}
                      type="button"
                      onClick={() => setOrbitFilter(f.id)}
                      className={
                        'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ' +
                        (active ? 'bg-burgundy text-ivory border-burgundy' : '')
                      }
                      style={
                        active
                          ? undefined
                          : {
                              backgroundColor: 'var(--lux-surface-solid)',
                              borderColor: 'var(--lux-border)',
                              color: 'var(--lux-ink)',
                            }
                      }
                    >
                      {lang === 'fr' ? f.fr : f.en}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" style={{ color: 'var(--lux-ink-muted)' }} aria-hidden="true" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={lang === 'fr' ? 'Filtrer un univers ou outil...' : 'Filter universe or tool...'}
                  aria-label={lang === 'fr' ? 'Filtrer les compétences' : 'Filter skills'}
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg border text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--lux-surface-solid)',
                    borderColor: 'var(--lux-border-strong)',
                    color: 'var(--lux-ink)',
                  }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label={lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-3.5 h-3.5" style={{ color: 'var(--lux-ink-muted)' }} />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredUniverses.map((u) => {
                const uProjects = CASE_STUDIES.filter((p) => u.projectIds.includes(p.id));
                return (
                  <article
                    key={u.id}
                    className="rounded-2xl border p-5 sm:p-6 space-y-4"
                    style={{
                      backgroundColor: 'var(--lux-surface-solid)',
                      borderColor: 'var(--lux-border-strong)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
                          {u.code} · {lang === 'fr' ? 'Orbite ' + u.orbit : 'Orbit ' + u.orbit}
                        </div>
                        <h3 className="font-display text-xl font-medium mt-0.5" style={{ color: 'var(--lux-ink)' }}>
                          {u.title[lang]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectUniverse(u.id);
                          setViewMode('galaxy');
                        }}
                        className="text-[11px] font-mono underline underline-offset-4 shrink-0"
                        style={{ color: 'var(--lux-primary)' }}
                      >
                        {lang === 'fr' ? 'Voir en galaxie' : 'View in galaxy'}
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                      {u.description[lang]}
                    </p>

                    <ul className="space-y-1 text-xs" style={{ color: 'var(--lux-ink)' }}>
                      {u.demonstrated[lang].map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--lux-primary)' }} aria-hidden="true" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                      {u.tools.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded text-[11px] font-mono border"
                          style={{
                            backgroundColor: 'var(--lux-surface-soft)',
                            borderColor: 'var(--lux-border)',
                            color: 'var(--lux-ink)',
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {uProjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {uProjects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onSelectProject(p.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium underline underline-offset-2"
                            style={{ color: 'var(--lux-primary-deep)' }}
                          >
                            {p.title[lang]}
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Editorial 4-Column Hairline Synthesis Matrix */}
        <div
          className="pt-8 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs"
          style={{ borderColor: 'var(--lux-border)' }}
        >
          {[
            {
              titleFr: 'Finance & Actuariat',
              titleEn: 'Finance & Actuarial',
              items: ['DCF / WACC / VAN-TRI', 'CAPM & Event Studies', 'VaR / Expected Shortfall', 'Gestion des risques'],
            },
            {
              titleFr: 'Data & Programmation',
              titleEn: 'Data & Programming',
              items: ['Python (Pandas, NumPy)', 'R / RStudio / Colab', 'SPSS', 'Excel (TCD, KPI)'],
            },
            {
              titleFr: 'Audit, Comptabilité & Fiscalité',
              titleEn: 'Audit, Accounting & Tax',
              items: ['Sage Comptabilité', 'Portail SIMPL', 'Contrôle sur pièces', 'CGNC / Analyse bilancielle'],
            },
            {
              titleFr: 'Stratégie & Langues',
              titleEn: 'Strategy & Languages',
              items: ['Français (Courant)', 'Anglais (Professionnel)', 'Arabe (Natif)', 'Business Plan & Leadership'],
            },
          ].map((col) => (
            <div key={col.titleEn} className="space-y-2">
              <div className="font-mono uppercase tracking-wider" style={{ color: 'var(--lux-primary)' }}>
                {lang === 'fr' ? col.titleFr : col.titleEn}
              </div>
              <ul className="space-y-1" style={{ color: 'var(--lux-ink-muted)' }}>
                {col.items.map((it) => (
                  <li key={it}>· {it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
