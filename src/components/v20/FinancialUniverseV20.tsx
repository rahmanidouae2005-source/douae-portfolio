import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ArrowUpRight, Award, Compass, Info, Layers, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { PassportCardId } from '../../engines/v20Engines';
import { SculptureMode } from './LivingSculpture3D';
import { Market90sPanel } from './Market90sPanel';
import { FinancialTimeMachinePanel } from './FinancialTimeMachinePanel';
import { RiskWorldPanel } from '../galaxy/RiskWorldPanel';
import { ActuarialWorldPanel } from '../galaxy/ActuarialWorldPanel';

const LivingSculpture3D = lazy(() =>
  import('./LivingSculpture3D').then((m) => ({ default: m.LivingSculpture3D }))
);

type DestinationId = 'market' | 'quant' | 'risk' | 'actuarial' | 'projects';

interface FinancialUniverseV20Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
  onCollectPassportCard: (cardId: PassportCardId) => void;
  onOpenPassport: () => void;
  passportCount: number;
  passportTotal: number;
}

const SCULPTURE_MODES: { id: SculptureMode; labelFr: string; labelEn: string; legendFr: string; legendEn: string }[] = [
  { id: 'volatility-surface', labelFr: 'Surface de Volatilité', labelEn: 'Volatility Surface', legendFr: 'X : Maturité · Y : Volatilité implicite · Z : Strike / Corrélation', legendEn: 'X: Maturity · Y: Implied Vol · Z: Strike / Correlation' },
  { id: 'monte-carlo', labelFr: 'Trajectoires Monte-Carlo', labelEn: 'Monte Carlo Paths', legendFr: 'X : Horizon temporel · Y : Dispersion des scénarios · Z : Quantiles', legendEn: 'X: Horizon · Y: Path Dispersion · Z: Quantiles' },
  { id: 'efficient-frontier', labelFr: 'Frontière Efficiente', labelEn: 'Efficient Frontier', legendFr: 'X : Risque (σ) · Y : Rendement attendu · Z : Diversification (ρ)', legendEn: 'X: Risk (σ) · Y: Expected Return · Z: Diversification (ρ)' },
  { id: 'correlation-network', labelFr: 'Réseau de Corrélations', labelEn: 'Correlation Network', legendFr: 'Onde radiale représentant la co-variation inter-actifs en fonction de ρ', legendEn: 'Radial wave representing cross-asset co-movement driven by ρ' },
  { id: 'distribution', labelFr: 'Distribution Statistique', labelEn: 'Return Distribution', legendFr: 'Densité des rendements & queues extrêmes sensibles à σ et μ', legendEn: 'Return density & tail risk driven by σ and μ' },
];

export const FinancialUniverseV20: React.FC<FinancialUniverseV20Props> = ({
  lang,
  onSelectProject,
  onCollectPassportCard,
  onOpenPassport,
  passportCount,
  passportTotal,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();

  const [entered, setEntered] = useState(false);
  const [dest, setDest] = useState<DestinationId>('market');
  const [sculpMode, setSculpMode] = useState<SculptureMode>('volatility-surface');
  const [sculpVol, setSculpVol] = useState(16);
  const [sculpRet, setSculpRet] = useState(9.5);
  const [sculpCorr, setSculpCorr] = useState(0.25);
  const [showMethod, setShowMethod] = useState(false);
  const [use2D, setUse2D] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [riskSolved, setRiskSolved] = useState(false);
  const [actSolved, setActSolved] = useState(false);

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);
  const activeSculpSpec = SCULPTURE_MODES.find((m) => m.id === sculpMode) ?? SCULPTURE_MODES[0];

  const DESTINATIONS: { id: DestinationId; label: string; icon: React.ReactNode }[] = [
    { id: 'market', label: 'Market Intelligence', icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { id: 'quant', label: 'Quantitative Intelligence', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'risk', label: 'Risk Intelligence', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
    { id: 'actuarial', label: 'Actuarial Intelligence', icon: <Compass className="h-3.5 w-3.5" /> },
    { id: 'projects', label: 'My Projects', icon: <Layers className="h-3.5 w-3.5" /> },
  ];

  return (
    <section
      id="chapter-04"
      aria-label="CHAPTER 04 — EXPERIENCE MY WORLD"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
            CHAPTER 04 · EXPERIENCE MY WORLD · THE FINANCIAL UNIVERSE
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
            {fr ? 'Un seul univers. ' : 'One universe. '}
            <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
              {fr ? 'Cinq intelligences.' : 'Five intelligences.'}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4F3846] dark:text-[#E8D4DF]">
            {fr
              ? 'Séance boursière en 90 secondes, Financial Time Machine, Sculpture Vivante 3D, Audit des Risques et Actuariat — chargés à la demande.'
              : '90-Second Market, Financial Time Machine, Living 3D Sculpture, Risk Audit, and Actuarial Lab — strictly lazy-loaded.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPassport}
          className="inline-flex items-center gap-2 rounded-full border border-[#C9A87C]/60 bg-[#F5DCE7]/65 px-4 py-2 text-xs font-semibold text-[#702D4B] hover:bg-[#F5DCE7] dark:bg-[#2C1E2E] dark:text-[#C9A87C]"
        >
          <Award className="h-4 w-4" />
          <span>My Financial Passport ({passportCount}/{passportTotal})</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-[30px] border border-[#E9B5CF]/45 bg-gradient-to-br from-[#241A25] via-[#321C2E] to-[#1C111E] p-5 text-[#FCF7FA] shadow-[0_24px_70px_rgba(36,26,37,0.28)] sm:p-7">
        {!entered ? (
          <div className="flex flex-col items-start justify-between gap-6 py-4 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/50 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#C9A87C]">
                THE FINANCIAL UNIVERSE · 0 OCTET 3D AVANT CLIC
              </span>
              <h3 className="font-serif text-2xl font-medium sm:text-3xl">
                {fr
                  ? 'Entrez en un clic : Séance 90 secondes, Time Machine ou Sculpture Vivante.'
                  : 'Enter in one click: 90-Second Market, Time Machine, or Living Sculpture.'}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setDest('market');
                }}
                className="rounded-full bg-[#C9A87C] px-6 py-3 text-xs font-semibold text-[#241A25] shadow-lg hover:bg-[#d8bc95]"
              >
                {fr ? 'Lancer The Market in 90s' : 'Launch The Market in 90s'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setDest('quant');
                  onCollectPassportCard('living-sculpture');
                }}
                className="rounded-full border border-[#E9B5CF]/50 bg-white/5 px-6 py-3 text-xs font-semibold text-[#FCF7FA] hover:bg-white/15"
              >
                {fr ? 'Ouvrir Time Machine & Sculpture 3D' : 'Open Time Machine & 3D Sculpture'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 5 One-Click Spatial Destinations */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex flex-wrap gap-1.5">
                {DESTINATIONS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDest(d.id);
                      if (d.id === 'quant') onCollectPassportCard('living-sculpture');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      dest === d.id
                        ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                        : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                    }`}
                  >
                    {d.icon}
                    <span>{d.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-[#E9B5CF] hover:bg-white/10"
              >
                {fr ? 'Accueil Univers' : 'Universe Home'}
              </button>
            </div>

            {dest === 'market' && (
              <Market90sPanel lang={lang} onSessionFinished={() => onCollectPassportCard('market-90s')} />
            )}

            {dest === 'quant' && (
              <div className="space-y-6">
                {/* THE LIVING FINANCIAL SCULPTURE (5 mathematical variable sets + legend + methodology + 2D fallback) */}
                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#C9A87C]/35 bg-black/25 p-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A87C]">THE LIVING FINANCIAL SCULPTURE</span>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => setShowMethod((m) => !m)} className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-[#E9B5CF]">
                          <Info className="h-3 w-3" /> {fr ? 'Méthode' : 'Method'}
                        </button>
                        <button type="button" onClick={() => setUse2D((v) => !v)} className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[10px] text-[#FCF7FA]">
                          {use2D ? '3D WebGL' : '2D SVG'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {SCULPTURE_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSculpMode(m.id)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            sculpMode === m.id ? 'bg-[#B76E91] text-[#FCF7FA]' : 'border border-white/15 bg-white/5 text-[#E8D4DF]'
                          }`}
                        >
                          {fr ? m.labelFr : m.labelEn}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] text-[#E9B5CF]">{fr ? activeSculpSpec.legendFr : activeSculpSpec.legendEn}</p>

                    {showMethod && (
                      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 font-mono text-[10px] text-[#E8D4DF]">
                        {fr
                          ? 'Surface paramétrique calculée en temps réel (Three.js PlaneGeometry 36×36). Chaque sommet y(x,z) reflète σ (amplitude), μ (pente) et ρ (fréquence/courbure).'
                          : 'Real-time parametric surface (Three.js 36×36 PlaneGeometry). Each vertex y(x,z) maps σ (amplitude), μ (drift slope), and ρ (curvature/frequency).'}
                      </div>
                    )}

                    <div className="space-y-1.5 text-[11px] text-[#E8D4DF]">
                      <label className="block">
                        <div className="flex justify-between"><span>Volatilité (σ)</span><span className="font-mono text-[#C9A87C]">{sculpVol}%</span></div>
                        <input type="range" min={8} max={32} value={sculpVol} onChange={(e) => setSculpVol(Number(e.target.value))} className="w-full accent-[#E9B5CF]" />
                      </label>
                      <label className="block">
                        <div className="flex justify-between"><span>Rendement (μ)</span><span className="font-mono text-[#C9A87C]">{sculpRet.toFixed(1)}%</span></div>
                        <input type="range" min={40} max={160} value={Math.round(sculpRet * 10)} onChange={(e) => setSculpRet(Number(e.target.value) / 10)} className="w-full accent-[#E9B5CF]" />
                      </label>
                      <label className="block">
                        <div className="flex justify-between"><span>Corrélation (ρ)</span><span className="font-mono text-[#C9A87C]">{sculpCorr.toFixed(2)}</span></div>
                        <input type="range" min={-60} max={85} value={Math.round(sculpCorr * 100)} onChange={(e) => setSculpCorr(Number(e.target.value) / 100)} className="w-full accent-[#E9B5CF]" />
                      </label>
                    </div>
                  </div>

                  <div className="h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-[#1A111D] lg:col-span-7">
                    {use2D ? (
                      <svg viewBox="0 0 560 240" className="h-full w-full" role="img" aria-label="2D Living Sculpture Fallback">
                        {Array.from({ length: 7 }, (_, row) => {
                          const d = Array.from({ length: 24 }, (_, col) => {
                            const x = 30 + col * 21;
                            const y = 45 + row * 24 + Math.sin(col * (0.4 + sculpCorr * 0.3) + row * 0.7) * (sculpVol / 1.1) - (sculpRet - 8) * 1.4;
                            return `${col === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                          }).join(' ');
                          return <path key={row} d={d} fill="none" stroke={row % 2 === 0 ? '#C9A87C' : '#E9B5CF'} strokeWidth="1.6" opacity={0.45 + row * 0.07} />;
                        })}
                      </svg>
                    ) : (
                      <Suspense fallback={<div className="flex h-full items-center justify-center font-mono text-xs text-[#E9B5CF]">Loading Living Sculpture...</div>}>
                        <LivingSculpture3D mode={sculpMode} volatility={sculpVol} expectedReturn={sculpRet} correlation={sculpCorr} onWebGlUnavailable={() => setUse2D(true)} />
                      </Suspense>
                    )}
                  </div>
                </div>

                {/* FINANCIAL TIME MACHINE */}
                <FinancialTimeMachinePanel lang={lang} onExplored={() => onCollectPassportCard('time-machine')} />
              </div>
            )}

            {dest === 'risk' && (
              <RiskWorldPanel
                lang={lang}
                questCompleted={riskSolved}
                hasFrontierPrism={true}
                onCompleteQuest={() => {
                  setRiskSolved(true);
                  onCollectPassportCard('risk-audit');
                }}
              />
            )}

            {dest === 'actuarial' && (
              <ActuarialWorldPanel
                lang={lang}
                questCompleted={actSolved}
                onCompleteQuest={() => {
                  setActSolved(true);
                  onCollectPassportCard('actuarial-pooling');
                }}
              />
            )}

            {dest === 'projects' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {publishedProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-[#C9A87C]/60 hover:bg-white/[0.08]"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#C9A87C]">
                      <span>{p.period[lang]}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
                    </div>
                    <div className="mt-1 font-serif text-lg font-medium text-[#FCF7FA]">{p.title[lang]}</div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#E8D4DF]">{p.tagline[lang]}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
