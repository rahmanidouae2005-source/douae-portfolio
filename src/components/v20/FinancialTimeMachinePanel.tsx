import React, { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import { Lang } from '../../data/types';
import { TIME_MACHINE_PRESETS, TimeMachinePresetId, runFinancialTimeMachine } from '../../engines/v20Engines';

interface FinancialTimeMachinePanelProps {
  lang: Lang;
  onExplored?: () => void;
}

export const FinancialTimeMachinePanel: React.FC<FinancialTimeMachinePanelProps> = ({ lang, onExplored }) => {
  const fr = lang === 'fr';
  const [presetId, setPresetId] = useState<TimeMachinePresetId>('stable');
  const [horizonYears, setHorizonYears] = useState(10);
  const [inflationPct, setInflationPct] = useState(2.2);
  const [interestRatePct, setInterestRatePct] = useState(3.0);
  const [volatilityPct, setVolatilityPct] = useState(12);
  const [growthPct, setGrowthPct] = useState(6.5);
  const [correlation, setCorrelation] = useState(0.2);

  const applyPreset = (id: TimeMachinePresetId) => {
    const p = TIME_MACHINE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(id);
    setHorizonYears(p.params.horizonYears);
    setInflationPct(p.params.inflationPct);
    setInterestRatePct(p.params.interestRatePct);
    setVolatilityPct(p.params.volatilityPct);
    setGrowthPct(p.params.growthPct);
    setCorrelation(p.params.correlation);
    onExplored?.();
  };

  const sim = useMemo(
    () =>
      runFinancialTimeMachine({
        initialCapitalMad: 100_000,
        horizonYears,
        inflationPct,
        interestRatePct,
        volatilityPct,
        growthPct,
        correlation,
        simulations: 240,
        seed: 202720,
      }),
    [horizonYears, inflationPct, interestRatePct, volatilityPct, growthPct, correlation]
  );

  const maxY = Math.max(...sim.nominalP90, ...sim.realP90, 120_000);
  const minY = Math.min(...sim.realP10, 40_000);
  const yScale = (v: number) => 145 - ((v - minY) / Math.max(1, maxY - minY)) * 128;
  const toPath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${(16 + (i / Math.max(1, arr.length - 1)) * 468).toFixed(1)},${yScale(v).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#C9A87C]">
          <Clock className="h-3.5 w-3.5" />
          FINANCIAL TIME MACHINE · {fr ? 'NOMINAL VS RÉEL (DÉFLATÉ DE L’INFLATION)' : 'NOMINAL VS REAL (INFLATION-ADJUSTED)'}
        </div>
        <span className="font-mono text-[10px] text-[#E9B5CF]">
          {fr ? 'Simulations pédagogiques GBM — non des prévisions certaines.' : 'Pedagogical GBM simulations — not forecasts.'}
        </span>
      </div>

      {/* 6 Economic Presets */}
      <div className="flex flex-wrap gap-1.5">
        {TIME_MACHINE_PRESETS.map((pr) => (
          <button
            key={pr.id}
            type="button"
            onClick={() => applyPreset(pr.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              presetId === pr.id
                ? 'bg-[#C9A87C] font-semibold text-[#241A25]'
                : 'border border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
            }`}
          >
            {fr ? pr.labelFr : pr.labelEn}
          </button>
        ))}
      </div>

      {/* 6 Live Sliders */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/25 p-3 text-[11px] text-[#E8D4DF] sm:grid-cols-3">
        <label>
          <div className="flex justify-between"><span>{fr ? 'Horizon' : 'Horizon'}</span><span className="font-mono text-[#C9A87C]">{horizonYears} {fr ? 'ans' : 'yrs'}</span></div>
          <input type="range" min={1} max={20} value={horizonYears} onChange={(e) => setHorizonYears(Number(e.target.value))} className="w-full accent-[#E9B5CF]" />
        </label>
        <label>
          <div className="flex justify-between"><span>Inflation</span><span className="font-mono text-[#C9A87C]">{inflationPct.toFixed(1)}%</span></div>
          <input type="range" min={0} max={120} value={Math.round(inflationPct * 10)} onChange={(e) => setInflationPct(Number(e.target.value) / 10)} className="w-full accent-[#E9B5CF]" />
        </label>
        <label>
          <div className="flex justify-between"><span>{fr ? 'Taux d’intérêt' : 'Interest Rate'}</span><span className="font-mono text-[#C9A87C]">{interestRatePct.toFixed(1)}%</span></div>
          <input type="range" min={0} max={100} value={Math.round(interestRatePct * 10)} onChange={(e) => setInterestRatePct(Number(e.target.value) / 10)} className="w-full accent-[#E9B5CF]" />
        </label>
        <label>
          <div className="flex justify-between"><span>{fr ? 'Volatilité (σ)' : 'Volatility (σ)'}</span><span className="font-mono text-[#C9A87C]">{volatilityPct}%</span></div>
          <input type="range" min={6} max={38} value={volatilityPct} onChange={(e) => setVolatilityPct(Number(e.target.value))} className="w-full accent-[#E9B5CF]" />
        </label>
        <label>
          <div className="flex justify-between"><span>{fr ? 'Croissance' : 'Growth'}</span><span className="font-mono text-[#C9A87C]">{growthPct.toFixed(1)}%</span></div>
          <input type="range" min={-60} max={140} value={Math.round(growthPct * 10)} onChange={(e) => setGrowthPct(Number(e.target.value) / 10)} className="w-full accent-[#E9B5CF]" />
        </label>
        <label>
          <div className="flex justify-between"><span>{fr ? 'Corrélation (ρ)' : 'Correlation (ρ)'}</span><span className="font-mono text-[#C9A87C]">{correlation.toFixed(2)}</span></div>
          <input type="range" min={-60} max={90} value={Math.round(correlation * 100)} onChange={(e) => setCorrelation(Number(e.target.value) / 100)} className="w-full accent-[#E9B5CF]" />
        </label>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#E9B5CF]">{fr ? 'Médiane Nominale' : 'Nominal Median'}</div>
          <div className="font-mono text-sm font-bold text-[#C9A87C]">{sim.terminalNominalMedian.toLocaleString('fr-FR')} MAD</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#E9B5CF]">{fr ? 'Médiane Réelle' : 'Real Median'}</div>
          <div className="font-mono text-sm font-bold text-[#FCF7FA]">{sim.terminalRealMedian.toLocaleString('fr-FR')} MAD</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#E9B5CF]">{fr ? 'Érosion inflation' : 'Inflation Erosion'}</div>
          <div className="font-mono text-sm font-bold text-rose-300">-{sim.purchasingPowerLossPct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#E9B5CF]">VaR 95% (Réelle)</div>
          <div className="font-mono text-sm font-bold text-rose-300">-{sim.var95RealLossPct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#E9B5CF]">ES 95% (Réelle)</div>
          <div className="font-mono text-sm font-bold text-rose-400">-{sim.es95RealLossPct}%</div>
        </div>
      </div>

      {/* Trajectories SVG */}
      <div className="rounded-2xl border border-white/10 bg-black/25 p-3">
        <div className="mb-1 flex flex-wrap justify-between font-mono text-[10px] text-[#E9B5CF]">
          <span>— Or : Nominal P50 · — Rose : Réel P50 · --- Enveloppe Réelle P10/P90</span>
          <span>Drift eff. {sim.effectiveDriftPct}% · σ eff. {sim.effectiveVolPct}%</span>
        </div>
        <svg viewBox="0 0 500 160" className="h-40 w-full" role="img" aria-label="Financial Time Machine Trajectories">
          <path d={toPath(sim.realP90)} fill="none" stroke="#6EE7B7" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d={toPath(sim.realP10)} fill="none" stroke="#FDA4AF" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d={toPath(sim.nominalP50)} fill="none" stroke="#C9A87C" strokeWidth="2.4" />
          <path d={toPath(sim.realP50)} fill="none" stroke="#E9B5CF" strokeWidth="2.4" />
        </svg>
      </div>
    </div>
  );
};
