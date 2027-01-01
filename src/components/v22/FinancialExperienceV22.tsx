import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Activity, ArrowUpRight, Building2, Clock, Compass, FileSearch, Layers, Network, ShieldAlert, Sparkles, Terminal, TrendingUp } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { BUTTERFLY_VARIABLES, ShockVariableId } from '../../engines/v21Engines';
import { computeTerminalSnapshot } from '../../engines/v22Engines';
import { ButterflyEffectPanel } from '../v21/ButterflyEffectPanel';
import { MarketCityPanel } from '../v21/MarketCityPanel';
import { FinancialMysteryPanel } from '../v21/FinancialMysteryPanel';
import { Market90sPanel } from '../v20/Market90sPanel';
import { FinancialTimeMachinePanel } from '../v20/FinancialTimeMachinePanel';
import { ActuarialWorldPanel } from '../galaxy/ActuarialWorldPanel';

const LivingSculpture3D = lazy(() =>
  import('../v20/LivingSculpture3D').then((m) => ({ default: m.LivingSculpture3D }))
);

type SurfaceMode = 'terminal' | 'experience';
type TerminalTab = 'market' | 'portfolio' | 'risk' | 'quant' | 'actuarial' | 'projects';
type ExperienceTab = 'butterfly' | 'city' | 'trading' | 'timemachine' | 'mystery';

interface FinancialExperienceV22Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

export const FinancialExperienceV22: React.FC<FinancialExperienceV22Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();

  const [entered, setEntered] = useState(false);
  const [surface, setSurface] = useState<SurfaceMode>('terminal');
  const [termTab, setTermTab] = useState<TerminalTab>('market');
  const [expTab, setExpTab] = useState<ExperienceTab>('butterfly');
  const [shockVar, setShockVar] = useState<ShockVariableId>('interestRates');
  const [shockIntensity, setShockIntensity] = useState<number>(1.0);
  const [actSolved, setActSolved] = useState(false);

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);
  const snapshot = useMemo(() => computeTerminalSnapshot(shockVar, shockIntensity), [shockVar, shockIntensity]);

  return (
    <section id="chapter-04" aria-label="04 — FINANCIAL EXPERIENCE" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mb-8 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          04 · FINANCIAL EXPERIENCE · DR FINANCIAL TERMINAL & IMMERSION
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Un terminal d’intelligence financière, ' : 'One financial intelligence terminal, '}
          <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">
            {fr ? 'un univers immersif.' : 'one immersive universe.'}
          </span>
        </h2>
        <p className="mt-2 text-sm text-[#3E2736] dark:text-[#F0E3EA]">
          {fr
            ? 'Basculez entre le DR Financial Terminal (mode pro analytique) et The DR Financial Experience (Butterfly Effect, Market City 3D/2D, Market 90s, Time Machine & Mystery). Toutes les données de marché sont simulées à visée pédagogique.'
            : 'Switch seamlessly between the DR Financial Terminal (pro analytical mode) and The DR Financial Experience (Butterfly Effect, Market City 3D/2D, Market 90s, Time Machine & Mystery). All market data is simulated for pedagogy.'}
        </p>
      </div>

      <div className="overflow-hidden rounded-[30px] border border-[#DCA5B5]/55 bg-gradient-to-br from-[#241A25] via-[#321C2E] to-[#1C111E] p-5 text-[#FCF7FA] shadow-2xl sm:p-7">
        {!entered ? (
          <div className="flex flex-col items-start justify-between gap-6 py-4 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/55 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#C9A87C]">
                DR FINANCIAL TERMINAL + EXPERIENCE · CHARGEMENT À LA DEMANDE
              </span>
              <h3 className="font-serif text-2xl font-medium sm:text-3xl">
                {fr
                  ? 'Lancez le Terminal Financier (6 modules) ou entrez dans l’Expérience Immersive.'
                  : 'Launch the Financial Terminal (6 modules) or enter the Immersive Experience.'}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => { setEntered(true); setSurface('terminal'); setTermTab('market'); }}
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A87C] px-5 py-3 text-xs font-semibold text-[#241A25] shadow-md hover:bg-[#d8bc95]"
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <span>DR Financial Terminal</span>
              </button>
              <button
                type="button"
                onClick={() => { setEntered(true); setSurface('experience'); setExpTab('butterfly'); }}
                className="inline-flex items-center gap-2 rounded-full border border-[#DCA5B5]/60 bg-white/5 px-5 py-3 text-xs font-semibold text-[#FCF7FA] hover:bg-white/15"
              >
                <Network className="h-4 w-4" aria-hidden="true" />
                <span>The DR Financial Experience</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Mode Switcher: Pro Terminal vs Guided Experience */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSurface('terminal')}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    surface === 'terminal'
                      ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                      : 'border-white/20 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>DR Financial Terminal (Pro)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSurface('experience')}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    surface === 'experience'
                      ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                      : 'border-white/20 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>The DR Financial Experience</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#F5DCE7] hover:bg-white/10"
              >
                {fr ? 'Réduire' : 'Collapse'}
              </button>
            </div>

            {surface === 'terminal' ? (
              <div className="space-y-5">
                {/* 6 Terminal Intelligence Tabs */}
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="DR Financial Terminal Modules">
                  {[
                    { id: 'market', label: 'Market Overview', icon: <TrendingUp className="h-3.5 w-3.5" /> },
                    { id: 'portfolio', label: 'Portfolio Analysis', icon: <Activity className="h-3.5 w-3.5" /> },
                    { id: 'risk', label: 'Risk Management', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
                    { id: 'quant', label: 'Quantitative Models', icon: <Sparkles className="h-3.5 w-3.5" /> },
                    { id: 'actuarial', label: 'Actuarial Models', icon: <Compass className="h-3.5 w-3.5" /> },
                    { id: 'projects', label: 'Financial Projects', icon: <Layers className="h-3.5 w-3.5" /> },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={termTab === t.id}
                      onClick={() => setTermTab(t.id as TerminalTab)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-semibold transition ${
                        termTab === t.id
                          ? 'border-[#C9A87C] bg-[#702D4B] text-[#FCF7FA]'
                          : 'border-white/15 bg-white/5 text-[#E8D4DF] hover:bg-white/15'
                      }`}
                    >
                      {t.icon}
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                {/* Shared Terminal Scenario Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#C9A87C]">SCENARIO:</span>
                    <select
                      value={shockVar}
                      onChange={(e) => setShockVar(e.target.value as ShockVariableId)}
                      aria-label="Macro shock variable"
                      className="rounded-lg border border-white/20 bg-[#241A25] px-2.5 py-1 text-xs text-[#FCF7FA]"
                    >
                      {BUTTERFLY_VARIABLES.map((v) => (
                        <option key={v.id} value={v.id}>{fr ? v.labelFr : v.labelEn}</option>
                      ))}
                    </select>
                    <input
                      type="range"
                      min={-2}
                      max={2}
                      step={0.2}
                      value={shockIntensity}
                      onChange={(e) => setShockIntensity(Number(e.target.value))}
                      aria-label="Shock intensity"
                      className="w-28 accent-[#C9A87C]"
                    />
                    <span className="text-[#F5DCE7]">{shockIntensity >= 0 ? `+${shockIntensity.toFixed(1)}σ` : `${shockIntensity.toFixed(1)}σ`}</span>
                  </div>
                  <span className="rounded-full border border-[#DCA5B5]/40 bg-white/5 px-2.5 py-0.5 text-[10px] text-[#DCA5B5]">
                    {fr ? 'SIMULÉ · AUCUN FLUX BOURSIER EN DIRECT' : 'SIMULATED · NO LIVE MARKET FEED'}
                  </span>
                </div>

                {termTab === 'market' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 font-mono sm:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
                        <span className="block text-[10px] text-[#DCA5B5]">CAP. SIMULÉE (8 ACTIFS)</span>
                        <strong className="mt-1 block text-lg text-[#FCF7FA]">{snapshot.totalSimulatedCapBn} Md MAD</strong>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
                        <span className="block text-[10px] text-[#DCA5B5]">PERF. MOYENNE (SIM.)</span>
                        <strong className={`mt-1 block text-lg ${snapshot.avgMarketPerf >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {snapshot.avgMarketPerf >= 0 ? `+${snapshot.avgMarketPerf}%` : `${snapshot.avgMarketPerf}%`}
                        </strong>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
                        <span className="block text-[10px] text-[#DCA5B5]">STRESS SYSTÉMIQUE</span>
                        <strong className="mt-1 block text-lg text-[#C9A87C]">{snapshot.butterfly.systemStressIndex} / 100</strong>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
                        <span className="block text-[10px] text-[#DCA5B5]">VAR 95% RÉELLE (10A)</span>
                        <strong className="mt-1 block text-lg text-rose-300">-{snapshot.timeMachine.var95RealLossPct}%</strong>
                      </div>
                    </div>
                    <MarketCityPanel lang={lang} variable={shockVar} intensity={shockIntensity} />
                  </div>
                )}

                {termTab === 'portfolio' && <Market90sPanel lang={lang} />}
                {termTab === 'risk' && (
                  <div className="space-y-6">
                    <ButterflyEffectPanel
                      lang={lang}
                      variable={shockVar}
                      setVariable={setShockVar}
                      intensity={shockIntensity}
                      setIntensity={setShockIntensity}
                    />
                    <FinancialTimeMachinePanel lang={lang} />
                  </div>
                )}
                {termTab === 'quant' && (
                  <div className="space-y-3">
                    <p className="font-mono text-[11px] text-[#C9A87C]">
                      QUANTITATIVE MODELS · 3D VOLATILITY SURFACE (THREE.JS LAZY-LOADED)
                    </p>
                    <Suspense fallback={<div className="flex h-[280px] items-center justify-center font-mono text-xs">Loading Quant 3D...</div>}>
                      <LivingSculpture3D mode="volatility-surface" volatility={18} expectedReturn={9.5} correlation={0.3} />
                    </Suspense>
                  </div>
                )}
                {termTab === 'actuarial' && (
                  <ActuarialWorldPanel lang={lang} questCompleted={actSolved} onCompleteQuest={() => setActSolved(true)} />
                )}
                {termTab === 'projects' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {publishedProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectProject(p.id)}
                        className="rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition hover:border-[#C9A87C]"
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#C9A87C]">
                          <span>{p.period[lang]}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <p className="mt-1 font-serif text-base font-medium text-[#FCF7FA]">{p.title[lang]}</p>
                        <p className="mt-1 font-mono text-[10px] text-[#DCA5B5]">{p.tools.join(' · ')}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'butterfly', label: 'The Butterfly Effect', icon: <Network className="h-3.5 w-3.5" /> },
                    { id: 'city', label: 'Market City 3D/2D', icon: <Building2 className="h-3.5 w-3.5" /> },
                    { id: 'trading', label: 'Market in 90s', icon: <TrendingUp className="h-3.5 w-3.5" /> },
                    { id: 'timemachine', label: 'Time Machine', icon: <Clock className="h-3.5 w-3.5" /> },
                    { id: 'mystery', label: 'Financial Mystery', icon: <FileSearch className="h-3.5 w-3.5" /> },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setExpTab(t.id as ExperienceTab)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                        expTab === t.id
                          ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                          : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                      }`}
                    >
                      {t.icon}
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                {expTab === 'butterfly' && (
                  <ButterflyEffectPanel
                    lang={lang}
                    variable={shockVar}
                    setVariable={setShockVar}
                    intensity={shockIntensity}
                    setIntensity={setShockIntensity}
                  />
                )}
                {expTab === 'city' && <MarketCityPanel lang={lang} variable={shockVar} intensity={shockIntensity} />}
                {expTab === 'trading' && <Market90sPanel lang={lang} />}
                {expTab === 'timemachine' && <FinancialTimeMachinePanel lang={lang} />}
                {expTab === 'mystery' && <FinancialMysteryPanel lang={lang} onSelectProject={onSelectProject} />}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
