import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Award, X } from 'lucide-react';
import { DomainId, Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface ExpertiseBentoV19Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

interface PillarSpec {
  id: string;
  title: string;
  summaryFr: string;
  summaryEn: string;
  domainIds: DomainId[];
  methodsFr: string;
  methodsEn: string;
  spanClass: string;
}

const PILLARS: PillarSpec[] = [
  {
    id: 'financial-engineering',
    title: 'Financial Engineering',
    summaryFr: 'Montage financier, valorisation DCF/WACC et financement d’infrastructures.',
    summaryEn: 'Project finance structuring, DCF/WACC valuation, and infrastructure financing.',
    domainIds: ['ingenierie-financiere', 'finance-entreprise'],
    methodsFr: 'DCF · WACC · Stress test DSCR · Diagnostic bilanciel',
    methodsEn: 'DCF · WACC · DSCR stress testing · Financial diagnostics',
    spanClass: 'md:col-span-2',
  },
  {
    id: 'quantitative-finance',
    title: 'Quantitative Finance',
    summaryFr: 'Études d’événements IPO, frontière efficiente et simulations Monte-Carlo.',
    summaryEn: 'IPO event studies, Markowitz efficient frontier, and Monte Carlo simulations.',
    domainIds: ['finance-quantitative'],
    methodsFr: 'CAPM · CAR[-2,+2] · VaR / Expected Shortfall',
    methodsEn: 'CAPM · CAR[-2,+2] · VaR / Expected Shortfall',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'actuarial-science',
    title: 'Actuarial Science',
    summaryFr: 'Mutualisation, tarification, lois fréquence/sévérité et pertes agrégées.',
    summaryEn: 'Risk pooling, pricing, frequency/severity models, and aggregate losses.',
    domainIds: ['actuariat-risques'],
    methodsFr: 'Poisson composé · Mutualisation · Provisionnement',
    methodsEn: 'Compound Poisson · Pooling · Reserving fundamentals',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'risk-management',
    title: 'Risk Management',
    summaryFr: 'Cartographie des risques, contrôle interne, fiscalité et conformité.',
    summaryEn: 'Risk mapping, internal control, tax review, and compliance governance.',
    domainIds: ['controle-interne', 'comptabilite-fiscalite'],
    methodsFr: 'Contrôle interne · Stress testing · Rapprochement',
    methodsEn: 'Internal control · Stress testing · Reconciliation',
    spanClass: 'md:col-span-2',
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    summaryFr: 'Analyse statistique, économétrie et modélisation de données financières.',
    summaryEn: 'Statistical analysis, econometrics, and financial data modeling.',
    domainIds: ['data-analytics'],
    methodsFr: 'Python · R · SPSS · Visualisation décisionnelle',
    methodsEn: 'Python · R · SPSS · Decision visualization',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'financial-technology',
    title: 'Financial Technology',
    summaryFr: 'Outils d’aide à la décision, simulateurs interactifs et comptabilité digitale.',
    summaryEn: 'Decision-support tools, interactive simulators, and digital accounting.',
    domainIds: ['data-analytics', 'finance-quantitative'],
    methodsFr: 'Excel · Sage · SIMPL · Modélisation interactive',
    methodsEn: 'Excel · Sage · SIMPL · Interactive modeling',
    spanClass: 'md:col-span-2',
  },
];

// Canonical authentic skill order (no percentage bars)
const CANONICAL_SKILLS = ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'];

export const ExpertiseBentoV19: React.FC<ExpertiseBentoV19Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [selectedPillarId, setSelectedPillarId] = useState<string | null>(null);

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);
  const publishedCerts = useMemo(() => data.certifications.filter((c) => c.status === 'published'), [data.certifications]);

  const activePillar = PILLARS.find((p) => p.id === selectedPillarId) ?? null;

  const getProofForPillar = (pillar: PillarSpec) => {
    const projects = publishedProjects.filter((p) => p.domains.some((d) => pillar.domainIds.includes(d)));
    const certs = publishedCerts.filter((c) => c.domains.some((d) => pillar.domainIds.includes(d)));
    return { projects, certs };
  };

  return (
    <section
      id="chapter-02"
      aria-label="Chapter 2 — HOW I THINK"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
            CHAPTER 02 · HOW I THINK · MY EXPERTISE
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
            {fr ? 'Six piliers. ' : 'Six pillars. '}
            <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
              {fr ? 'Prouvés par la pratique.' : 'Proven in practice.'}
            </span>
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#4F3846] dark:text-[#E8D4DF]">
            {fr
              ? 'Chaque domaine renvoie à des projets réels, méthodes et certifications issus de la base centrale — sans barres arbitraires.'
              : 'Each discipline links directly to authentic projects, methods, and certifications from the central store — no arbitrary skill bars.'}
          </p>
        </div>

        {/* Canonical Skills Strip */}
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Technical stack">
          {CANONICAL_SKILLS.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[#E9B5CF]/60 bg-[#F5DCE7]/55 px-3 py-1 font-mono text-xs font-medium text-[#241A25] dark:border-[#C9A87C]/35 dark:bg-[#312134] dark:text-[#FCF7FA]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Premium 6-Block Bento Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PILLARS.map((pillar) => {
          const { projects, certs } = getProofForPillar(pillar);
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setSelectedPillarId(pillar.id)}
              className={`group flex flex-col justify-between rounded-[26px] border border-[#E9B5CF]/45 bg-[#FCF7FA] p-6 text-left shadow-[0_10px_35px_rgba(36,26,37,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#702D4B]/50 hover:bg-[#F5DCE7]/45 dark:border-white/10 dark:bg-[#2C1E2E] dark:hover:border-[#C9A87C]/50 ${pillar.spanClass}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">
                    {fr ? pillar.methodsFr : pillar.methodsEn}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#702D4B] opacity-50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-[#C9A87C]" />
                </div>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4F3846] dark:text-[#E8D4DF]">
                  {fr ? pillar.summaryFr : pillar.summaryEn}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E9B5CF]/30 pt-3 font-mono text-[11px] text-[#4F3846] dark:border-white/10 dark:text-[#E9B5CF]">
                <span>
                  {projects.length} {fr ? 'projet(s) lié(s)' : 'linked project(s)'}
                </span>
                {certs.length > 0 && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-[#702D4B] dark:text-[#C9A87C]">
                      <Award className="h-3 w-3" />
                      {certs.length} cert.
                    </span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Progressive Disclosure Evidence Modal */}
      {activePillar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePillar.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/70 p-4 backdrop-blur-md"
          onClick={() => setSelectedPillarId(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-[#E9B5CF]/45 bg-[#FCF7FA] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#E9B5CF]/30 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
                  {fr ? activePillar.methodsFr : activePillar.methodsEn}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                  {activePillar.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPillarId(null)}
                aria-label="Close"
                className="rounded-full border border-[#E9B5CF]/50 p-1.5 text-[#241A25] dark:text-[#FCF7FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(() => {
              const { projects, certs } = getProofForPillar(activePillar);
              return (
                <div className="mt-4 space-y-5 text-sm">
                  <div>
                    <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#702D4B] dark:text-[#C9A87C]">
                      {fr ? 'Preuves projets' : 'Project Proof'}
                    </div>
                    <div className="space-y-2">
                      {projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPillarId(null);
                            onSelectProject(p.id);
                          }}
                          className="flex w-full items-center justify-between rounded-2xl border border-[#E9B5CF]/40 bg-[#F5DCE7]/45 px-4 py-3 text-left transition hover:bg-[#F5DCE7] dark:border-white/10 dark:bg-white/5"
                        >
                          <div>
                            <div className="font-semibold text-[#241A25] dark:text-[#FCF7FA]">{p.title[lang]}</div>
                            <div className="text-xs text-[#4F3846] dark:text-[#E9B5CF]">{p.period[lang]}</div>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-[#702D4B] dark:text-[#C9A87C]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {certs.length > 0 && (
                    <div>
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#702D4B] dark:text-[#C9A87C]">
                        {fr ? 'Certifications associées' : 'Associated Certifications'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {certs.map((c) => (
                          <span
                            key={c.id}
                            className="rounded-full border border-[#C9A87C]/50 bg-[#FCF7FA] px-3 py-1 text-xs text-[#241A25] dark:bg-white/5 dark:text-[#FCF7FA]"
                          >
                            {c.title[lang]} · {c.issuer}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
};
