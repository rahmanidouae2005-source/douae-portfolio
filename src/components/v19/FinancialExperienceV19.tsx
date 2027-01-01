import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Layers, ShieldAlert, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { MACRO_SHOCK_EVENTS, MacroShockEvent } from '../../engines/galaxyWorldMath';
import { SIMULATED_ASSETS } from '../../engines/marketEngine';
import { MarketWorldPanel } from '../galaxy/MarketWorldPanel';
import { QuantWorldPanel } from '../galaxy/QuantWorldPanel';
import { RiskWorldPanel } from '../galaxy/RiskWorldPanel';
import { ActuarialWorldPanel } from '../galaxy/ActuarialWorldPanel';

// Pure Three.js 3D Financial Data Sculpture — strictly lazy-loaded on opt-in!
const FinancialDataSculpture = lazy(() =>
  import('./FinancialDataSculpture').then((m) => ({ default: m.FinancialDataSculpture }))
);

interface FinancialExperienceV19Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

type ExperienceTab = 'market' | 'predict' | 'risk' | 'work';

export const FinancialExperienceV19: React.FC<FinancialExperienceV19Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();

  const [entered, setEntered] = useState(false);
  const [audienceMode, setAudienceMode] = useState<'quick60' | 'pro'>('quick60');
  const [activeTab, setActiveTab] = useState<ExperienceTab>('market');
  const [predictSubTab, setPredictSubTab] = useState<'quant' | 'actuarial'>('quant');
  const [use2DSculpture, setUse2DSculpture] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  // Sculpture live parameters
  const [sculpVol, setSculpVol] = useState<number>(16);
  const [sculpRet, setSculpRet] = useState<number>(9.5);
  const [sculpCorr, setSculpCorr] = useState<number>(0.25);

  // 60–90s Public Journey state
  const [pickedAssets, setPickedAssets] = useState<string[]>(['DRBK', 'ATLA']);
  const [chosenEvent, setChosenEvent] = useState<MacroShockEvent | null>(null);

  // Quest badges tracked seamlessly across experiences
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const markSolved = (k: string) => setSolved((prev) => ({ ...prev, [k]: true }));

  const quickOutcome = useMemo(() => {
    const capital = 100_000;
    if (!chosenEvent || pickedAssets.length === 0) {
      return { finalCapital: capital, deltaPct: 0 };
    }
    const avgShock =
      pickedAssets.reduce((sum, sym) => {
        const asset = SIMULATED_ASSETS.find((a) => a.symbol === sym);
        return sum + (asset ? chosenEvent.sectorImpacts[asset.sector] ?? 0 : 0);
      }, 0) / pickedAssets.length;
    const finalCapital = Math.round(capital * (1 + avgShock));
    return { finalCapital, deltaPct: Number((avgShock * 100).toFixed(2)) };
  }, [pickedAssets, chosenEvent]);

  const toggleAsset = (sym: string) => {
    setChosenEvent(null);
    setPickedAssets((prev) =>
      prev.includes(sym) ? prev.filter((x) => x !== sym) : prev.length < 3 ? [...prev, sym] : prev
    );
  };

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);

  const TABS: { id: ExperienceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'market', label: 'PLAY THE MARKET', icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { id: 'predict', label: 'PREDICT THE FUTURE', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'risk', label: 'MASTER THE RISK', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
    { id: 'work', label: 'DISCOVER MY WORK', icon: <Layers className="h-3.5 w-3.5" /> },
  ];

  return (
    <section
      id="experience"
      aria-label="Chapter 4 — EXPERIENCE MY EXPERTISE"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
            04 · EXPERIENCE MY EXPERTISE · THE DR FINANCIAL EXPERIENCE
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF6F8]">
            Don&apos;t just explore finance.{' '}
            <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">Experience it.</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4F3846] dark:text-[#E8D4DF]">
            {fr
              ? 'Une interface signature unique réunissant bourse simulée, modèles quantitatifs & actuariels, stress tests et sculpture de données 3D — chargée uniquement à la demande.'
              : 'One unified signature interface uniting simulated markets, quantitative & actuarial models, risk stress tests, and a live 3D data sculpture — strictly lazy-loaded.'}
          </p>
        </div>

        {entered && (
          <div className="flex rounded-full border border-[#DCA5B5]/60 bg-[#F5DFE8]/60 p-1 dark:border-white/15 dark:bg-[#2C1E2E]">
            <button
              type="button"
              onClick={() => setAudienceMode('quick60')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                audienceMode === 'quick60'
                  ? 'bg-[#702D4B] text-[#FCF6F8] dark:bg-[#C9A87C] dark:text-[#241A25]'
                  : 'text-[#241A25] dark:text-[#FCF6F8]'
              }`}
            >
              {fr ? 'Découverte 60 s' : '60s Discovery'}
            </button>
            <button
              type="button"
              onClick={() => setAudienceMode('pro')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                audienceMode === 'pro'
                  ? 'bg-[#702D4B] text-[#FCF6F8] dark:bg-[#C9A87C] dark:text-[#241A25]'
                  : 'text-[#241A25] dark:text-[#FCF6F8]'
              }`}
            >
              {fr ? 'Lab Pro (4 expériences)' : 'Pro Lab (4 Experiences)'}
            </button>
          </div>
        )}
      </div>

      {/* Main Spatial Container */}
      <div className="overflow-hidden rounded-[30px] border border-[#DCA5B5]/40 bg-gradient-to-br from-[#241A25] via-[#311C2D] to-[#1D121F] p-5 text-[#FCF6F8] shadow-[0_24px_70px_rgba(36,26,37,0.28)] sm:p-7">
        {!entered ? (
          /* Lazy Entry Gateway — 0 bytes of Three.js loaded until clicked */
          <div className="flex flex-col items-start justify-between gap-6 py-4 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/45 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#C9A87C]">
                <Compass className="h-3.5 w-3.5" />
                {fr ? 'Chargement à la demande · 60 s Grand Public ou Lab Pro · 3D + 2D' : 'Lazy-loaded · 60s Public Discovery or Pro Lab · 3D + 2D'}
              </span>
              <h3 className="font-serif text-2xl font-medium sm:text-3xl">
                {fr
                  ? 'Choisissez votre rythme : découverte guidée en 60 secondes ou laboratoire financier complet.'
                  : 'Choose your pace: a 60-second guided experience or the full interactive financial lab.'}
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setAudienceMode('quick60');
                }}
                className="rounded-full bg-[#C9A87C] px-6 py-3 text-xs font-semibold text-[#241A25] shadow-lg transition hover:bg-[#d8bc95]"
              >
                {fr ? 'Lancer la Découverte (60 s)' : 'Start 60s Discovery'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setAudienceMode('pro');
                }}
                className="rounded-full border border-[#DCA5B5]/50 bg-white/5 px-6 py-3 text-xs font-semibold text-[#FCF6F8] transition hover:bg-white/15"
              >
                {fr ? 'Ouvrir le Lab Pro & Sculpture 3D' : 'Open Pro Lab & 3D Sculpture'}
              </button>
            </div>
          </div>
        ) : audienceMode === 'quick60' ? (
          /* 60–90s Public Journey (Accessible with zero finance knowledge, NOT a quiz) */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A87C]">
                  {fr ? 'EXPÉRIENCE GRAND PUBLIC · 60–90 SECONDES (SIMULÉE)' : 'PUBLIC EXPERIENCE · 60–90 SECONDS (SIMULATED)'}
                </div>
                <h3 className="mt-0.5 font-serif text-2xl font-medium">
                  {fr ? 'Vous disposez de 100 000 MAD fictifs. Composez 2 à 3 secteurs.' : 'You have 100,000 virtual MAD. Pick 2 to 3 sectors.'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAudienceMode('pro')}
                className="rounded-full border border-[#C9A87C]/50 px-3.5 py-1.5 text-xs font-medium text-[#C9A87C] hover:bg-[#C9A87C]/15"
              >
                {fr ? 'Passer au Lab Pro →' : 'Switch to Pro Lab →'}
              </button>
            </div>

            {/* Step 1: Pick 2-3 Assets */}
            <div>
              <div className="mb-2 text-xs text-[#E8D4DF]">
                {fr ? `1. Sélectionnez 1 à 3 actifs fictifs (${pickedAssets.length}/3 choisis) :` : `1. Pick 1 to 3 fictional assets (${pickedAssets.length}/3 chosen):`}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {SIMULATED_ASSETS.map((a) => {
                  const picked = pickedAssets.includes(a.symbol);
                  return (
                    <button
                      key={a.symbol}
                      type="button"
                      onClick={() => toggleAsset(a.symbol)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        picked
                          ? 'border-[#C9A87C] bg-[#C9A87C]/20 text-[#FCF6F8]'
                          : 'border-white/10 bg-white/[0.04] text-[#E8D4DF] hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold">{a.symbol}</div>
                      <div className="mt-0.5 text-[11px] text-[#DCA5B5]">{a.sector}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Trigger an Economic Event */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs text-[#E8D4DF]">
                <Zap className="h-3.5 w-3.5 text-[#C9A87C]" />
                {fr ? '2. Déclenchez un événement économique pour observer son effet immédiat :' : '2. Trigger an economic event to see its immediate effect:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {MACRO_SHOCK_EVENTS.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setChosenEvent(ev)}
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                      chosenEvent?.id === ev.id
                        ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                        : 'border-white/15 bg-white/5 text-[#FCF6F8] hover:bg-white/15'
                    }`}
                  >
                    {fr ? ev.labelFr : ev.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Clear Visual Consequence + Simple Explanation */}
            {chosenEvent && (
              <div className="rounded-2xl border border-[#C9A87C]/45 bg-white/[0.05] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#C9A87C]">
                      {fr ? 'Résultat de votre portefeuille fictif' : 'Your Virtual Portfolio Outcome'}
                    </div>
                    <div className="mt-1 font-serif text-3xl font-medium">
                      {quickOutcome.finalCapital.toLocaleString('fr-FR')} MAD{' '}
                      <span className={quickOutcome.deltaPct >= 0 ? 'font-mono text-lg text-emerald-300' : 'font-mono text-lg text-rose-300'}>
                        ({quickOutcome.deltaPct >= 0 ? '+' : ''}{quickOutcome.deltaPct}%)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAudienceMode('pro')}
                    className="rounded-full bg-[#FCF6F8] px-4 py-2 text-xs font-semibold text-[#241A25] hover:bg-[#C9A87C]"
                  >
                    {fr ? 'Approfondir dans le Lab Pro' : 'Go Deeper in Pro Lab'}
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E8D4DF]">
                  {fr
                    ? `Pourquoi ? ${chosenEvent.descriptionFr} En combinant plusieurs secteurs (diversification), un choc sur un secteur est amorti par la résilience des autres — c’est le cœur de la gestion des risques.`
                    : `Why? ${chosenEvent.descriptionEn} Combining multiple sectors (diversification) cushions shocks in one sector with resilience in another — the foundation of risk management.`}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Deep Pro Mode: Financial Data Sculpture + 4 Unified Experiences */
          <div className="space-y-6">
            {/* FINANCIAL DATA SCULPTURE (3D Three.js + 2D Accessible Fallback) */}
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#C9A87C]/30 bg-black/25 p-4 lg:grid-cols-12">
              <div className="flex flex-col justify-between space-y-3 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A87C]">
                      FINANCIAL DATA SCULPTURE
                    </span>
                    <button
                      type="button"
                      onClick={() => setUse2DSculpture((v) => !v)}
                      className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] text-[#E8D4DF] hover:bg-white/10"
                    >
                      {use2DSculpture ? '3D WebGL' : '2D SVG'}
                    </button>
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-medium">
                    {fr ? 'Surface de Volatilité & Rendement' : 'Volatility & Return Surface'}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#DCA5B5]">
                    {fr
                      ? 'Axe X : Horizon · Axe Y : Rendement / Amplitude · Axe Z : Corrélation inter-actifs. Modifiez les paramètres pour sculpter la surface en direct.'
                      : 'X-Axis: Horizon · Y-Axis: Return / Amplitude · Z-Axis: Cross-Asset Correlation. Adjust parameters to sculpt the surface live.'}
                  </p>
                </div>

                <div className="space-y-2 text-[11px] text-[#E8D4DF]">
                  <label className="block">
                    <div className="flex justify-between"><span>{fr ? 'Volatilité (σ)' : 'Volatility (σ)'}</span><span className="font-mono text-[#C9A87C]">{sculpVol}%</span></div>
                    <input type="range" min={8} max={30} value={sculpVol} onChange={(e) => setSculpVol(Number(e.target.value))} className="w-full accent-[#DCA5B5]" />
                  </label>
                  <label className="block">
                    <div className="flex justify-between"><span>{fr ? 'Rendement attendu' : 'Expected Return'}</span><span className="font-mono text-[#C9A87C]">{sculpRet.toFixed(1)}%</span></div>
                    <input type="range" min={40} max={160} value={Math.round(sculpRet * 10)} onChange={(e) => setSculpRet(Number(e.target.value) / 10)} className="w-full accent-[#DCA5B5]" />
                  </label>
                  <label className="block">
                    <div className="flex justify-between"><span>{fr ? 'Corrélation (ρ)' : 'Correlation (ρ)'}</span><span className="font-mono text-[#C9A87C]">{sculpCorr.toFixed(2)}</span></div>
                    <input type="range" min={-60} max={85} value={Math.round(sculpCorr * 100)} onChange={(e) => setSculpCorr(Number(e.target.value) / 100)} className="w-full accent-[#DCA5B5]" />
                  </label>
                </div>
              </div>

              <div className="h-[240px] overflow-hidden rounded-2xl border border-white/10 bg-[#1B111E] lg:col-span-8">
                {use2DSculpture ? (
                  <svg viewBox="0 0 560 220" className="h-full w-full" role="img" aria-label="2D Volatility Surface Fallback">
                    {Array.from({ length: 7 }, (_, row) => {
                      const d = Array.from({ length: 24 }, (_, col) => {
                        const x = 30 + col * 21;
                        const amp = (sculpVol / 16) * 20;
                        const y = 45 + row * 22 + Math.sin(col * (0.4 + sculpCorr * 0.3) + row * 0.7) * amp - (sculpRet - 8) * 1.4;
                        return `${col === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                      }).join(' ');
                      return <path key={row} d={d} fill="none" stroke={row % 2 === 0 ? '#C9A87C' : '#DCA5B5'} strokeWidth="1.6" opacity={0.45 + row * 0.07} />;
                    })}
                  </svg>
                ) : (
                  <Suspense fallback={<div className="flex h-full items-center justify-center font-mono text-xs text-[#DCA5B5]">Loading 3D Sculpture...</div>}>
                    <FinancialDataSculpture
                      volatility={sculpVol}
                      expectedReturn={sculpRet}
                      correlation={sculpCorr}
                      onWebGlUnavailable={() => setUse2DSculpture(true)}
                    />
                  </Suspense>
                )}
              </div>
            </div>

            {/* 4 Unified Experience Tabs (One-Click Spatial Switch) */}
            <div className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition ${
                    activeTab === t.id
                      ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                      : 'border-white/15 bg-white/5 text-[#FCF6F8] hover:bg-white/15'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Active Experience View */}
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              {activeTab === 'market' && (
                <MarketWorldPanel lang={lang} questCompleted={Boolean(solved.market)} onCompleteQuest={() => markSolved('market')} />
              )}

              {activeTab === 'predict' && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPredictSubTab('quant')}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold ${predictSubTab === 'quant' ? 'bg-[#B76E91] text-[#FCF6F8]' : 'border border-white/15 text-[#E8D4DF]'}`}
                    >
                      {fr ? 'Monte-Carlo · Frontière · VaR/ES' : 'Monte Carlo · Frontier · VaR/ES'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPredictSubTab('actuarial')}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold ${predictSubTab === 'actuarial' ? 'bg-[#B76E91] text-[#FCF6F8]' : 'border border-white/15 text-[#E8D4DF]'}`}
                    >
                      {fr ? 'Actuariat · Mutualisation · Pertes agrégées' : 'Actuarial · Pooling · Aggregate Loss'}
                    </button>
                  </div>
                  {predictSubTab === 'quant' ? (
                    <QuantWorldPanel
                      lang={lang}
                      questCompleted={Boolean(solved.quant)}
                      hasBellCrystal={Boolean(solved.market)}
                      onCompleteQuest={() => markSolved('quant')}
                    />
                  ) : (
                    <ActuarialWorldPanel
                      lang={lang}
                      questCompleted={Boolean(solved.actuarial)}
                      onCompleteQuest={() => markSolved('actuarial')}
                    />
                  )}
                </div>
              )}

              {activeTab === 'risk' && (
                <RiskWorldPanel
                  lang={lang}
                  questCompleted={Boolean(solved.risk)}
                  hasFrontierPrism={Boolean(solved.quant)}
                  onCompleteQuest={() => markSolved('risk')}
                />
              )}

              {activeTab === 'work' && (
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
                      <div className="mt-1 font-serif text-lg font-medium text-[#FCF6F8]">{p.title[lang]}</div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#E8D4DF]">{p.tagline[lang]}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
