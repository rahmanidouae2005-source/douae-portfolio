import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  computeEfficientFrontier,
  computeReturnHistogram,
  computeSensitivityTable,
  evaluateQuantPuzzle,
  generateMonteCarloFan,
} from '../../engines/galaxyWorldMath';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  hasBellCrystal: boolean;
  onCompleteQuest: () => void;
}

export const QuantWorldPanel: React.FC<Props> = ({ lang, questCompleted, hasBellCrystal, onCompleteQuest }) => {
  const [weightA, setWeightA] = useState<number>(45);
  const [volA, setVolA] = useState<number>(18);
  const [correlation, setCorrelation] = useState<number>(0.25);
  const [riskFree, setRiskFree] = useState<number>(3.0);
  const [usedCrystal, setUsedCrystal] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const retA = usedCrystal ? 12.1 : 11.5;
  const retB = 5.5;
  const volB = 8.0;

  const wA = weightA / 100;
  const wB = 1 - wA;
  const portReturnPct = Number((wA * retA + wB * retB).toFixed(2));
  const portVolPct = Number(
    Math.sqrt(Math.max(0.01, (wA * volA) ** 2 + (wB * volB) ** 2 + 2 * wA * wB * volA * volB * correlation)).toFixed(2)
  );
  const portSharpe = Number(((portReturnPct - riskFree) / Math.max(0.1, portVolPct)).toFixed(2));

  const mc = useMemo(
    () => generateMonteCarloFan({ annualReturn: portReturnPct / 100, annualVol: portVolPct / 100, steps: 24, simulations: 250, seed: 2027 }),
    [portReturnPct, portVolPct]
  );

  const { frontier, optimal } = useMemo(
    () => computeEfficientFrontier({ retA, volA, retB, volB, correlation, riskFreePct: riskFree, points: 24 }),
    [retA, volA, correlation, riskFree]
  );

  const histogram = useMemo(() => computeReturnHistogram(mc.terminalReturns, 16), [mc]);
  const sensitivity = useMemo(() => computeSensitivityTable(portReturnPct, portVolPct, riskFree), [portReturnPct, portVolPct, riskFree]);
  const puzzle = useMemo(() => evaluateQuantPuzzle({ expectedReturnPct: portReturnPct, volatilityPct: portVolPct }), [portReturnPct, portVolPct]);

  useEffect(() => {
    if (!questCompleted && puzzle.solved) {
      onCompleteQuest();
    }
  }, [questCompleted, puzzle.solved, onCompleteQuest]);

  const corrMatrix = [
    [1.0, correlation, Number((correlation * 0.6).toFixed(2)), -0.15],
    [correlation, 1.0, 0.35, 0.12],
    [Number((correlation * 0.6).toFixed(2)), 0.35, 1.0, -0.22],
    [-0.15, 0.12, -0.22, 1.0],
  ];
  const corrLabels = ['Actions', 'Oblig.', 'Infra', 'Or'];

  // Scales for Monte Carlo fan
  const allMcVals = [...mc.p10, ...mc.p90];
  const mcMin = Math.min(...allMcVals, 75);
  const mcMax = Math.max(...allMcVals, 135);
  const mcY = (v: number) => 135 - ((v - mcMin) / Math.max(1, mcMax - mcMin)) * 120;
  const mcPath = (arr: number[]) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${(12 + (i / mc.steps) * 296).toFixed(1)},${mcY(v).toFixed(1)}`).join(' ');

  // Scales for Efficient Frontier
  const minVol = Math.min(...frontier.map((f) => f.volatilityPct)) - 1;
  const maxVol = Math.max(...frontier.map((f) => f.volatilityPct)) + 1;
  const minRet = Math.min(...frontier.map((f) => f.expectedReturnPct)) - 0.8;
  const maxRet = Math.max(...frontier.map((f) => f.expectedReturnPct)) + 0.8;
  const efX = (v: number) => 22 + ((v - minVol) / Math.max(1, maxVol - minVol)) * 280;
  const efY = (r: number) => 132 - ((r - minRet) / Math.max(1, maxRet - minRet)) * 115;

  const maxBinCount = Math.max(...histogram.map((b) => b.count), 1);

  return (
    <div className="space-y-4">
      {/* Parameter Sliders */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Poids Actif A (Actions)' : 'Asset A Weight'}</span>
            <span className="font-mono text-[#F2D5A7]">{weightA}%</span>
          </div>
          <input type="range" min={0} max={100} value={weightA} onChange={(e) => setWeightA(Number(e.target.value))} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Volatilité Actif A' : 'Asset A Vol'}</span>
            <span className="font-mono text-[#F2D5A7]">{volA}%</span>
          </div>
          <input type="range" min={10} max={28} value={volA} onChange={(e) => setVolA(Number(e.target.value))} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Corrélation (ρ)' : 'Correlation (ρ)'}</span>
            <span className="font-mono text-[#F2D5A7]">{correlation.toFixed(2)}</span>
          </div>
          <input type="range" min={-60} max={85} value={Math.round(correlation * 100)} onChange={(e) => setCorrelation(Number(e.target.value) / 100)} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Taux sans risque' : 'Risk-Free Rate'}</span>
            <span className="font-mono text-[#F2D5A7]">{riskFree.toFixed(1)}%</span>
          </div>
          <input type="range" min={15} max={60} value={Math.round(riskFree * 10)} onChange={(e) => setRiskFree(Number(e.target.value) / 10)} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
      </div>

      {/* Live Quant KPIs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">{lang === 'fr' ? 'Rendement attendu' : 'Expected Return'}</div>
          <div className="font-mono text-sm font-bold text-emerald-300">{portReturnPct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">{lang === 'fr' ? 'Volatilité portef.' : 'Portfolio Vol'}</div>
          <div className="font-mono text-sm font-bold text-[#FDF7F9]">{portVolPct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">Sharpe</div>
          <div className="font-mono text-sm font-bold text-[#F2D5A7]">{portSharpe}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">VaR 95% (1A)</div>
          <div className="font-mono text-sm font-bold text-rose-300">-{mc.var95Pct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">Expected Shortfall</div>
          <div className="font-mono text-sm font-bold text-rose-400">-{mc.es95Pct}%</div>
        </div>
      </div>

      {/* 4 Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Monte Carlo Fan */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">Monte Carlo (250 trajectoires · P10/P50/P90)</span>
            <span className="font-mono text-[#F2D5A7]">Base 100</span>
          </div>
          <svg viewBox="0 0 320 148" className="h-36 w-full" role="img" aria-label="Monte Carlo fan">
            {mc.paths.map((p, idx) => (
              <path key={idx} d={mcPath(p)} fill="none" stroke="rgba(232,180,200,0.22)" strokeWidth="1" />
            ))}
            <path d={mcPath(mc.p90)} fill="none" stroke="#6EE7B7" strokeWidth="1.8" strokeDasharray="3 2" />
            <path d={mcPath(mc.p50)} fill="none" stroke="#F2D5A7" strokeWidth="2.4" />
            <path d={mcPath(mc.p10)} fill="none" stroke="#FDA4AF" strokeWidth="1.8" strokeDasharray="3 2" />
          </svg>
        </div>

        {/* 2. Efficient Frontier */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Frontière Efficiente de Markowitz' : 'Markowitz Efficient Frontier'}</span>
            <span className="font-mono text-[#F2D5A7]">★ Opt: {Math.round(optimal.weightA * 100)}% A (S={optimal.sharpe})</span>
          </div>
          <svg viewBox="0 0 320 148" className="h-36 w-full" role="img" aria-label="Efficient frontier">
            <path
              d={frontier.map((f, i) => `${i === 0 ? 'M' : 'L'}${efX(f.volatilityPct).toFixed(1)},${efY(f.expectedReturnPct).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="#E8B4C8"
              strokeWidth="2"
            />
            {frontier.map((f, i) => (
              <circle key={i} cx={efX(f.volatilityPct)} cy={efY(f.expectedReturnPct)} r="2.2" fill="rgba(242,213,167,0.55)" />
            ))}
            <circle cx={efX(optimal.volatilityPct)} cy={efY(optimal.expectedReturnPct)} r="5.5" fill="#F2D5A7" stroke="#1B0D18" strokeWidth="1.5" />
            <circle cx={efX(portVolPct)} cy={efY(portReturnPct)} r="5" fill="#F472B6" stroke="#FDF7F9" strokeWidth="1.5" />
            <text x="24" y="144" fill="#D8B8C8" fontSize="9">Volatilité (%) →</text>
          </svg>
        </div>

        {/* 3. Return Distribution Histogram + VaR / ES */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Distribution des rendements & VaR/ES' : 'Return Distribution & VaR/ES'}</span>
            <span className="font-mono text-rose-300">VaR -{mc.var95Pct}% · ES -{mc.es95Pct}%</span>
          </div>
          <svg viewBox="0 0 320 148" className="h-36 w-full" role="img" aria-label="Return histogram">
            {histogram.map((b, i) => {
              const h = (b.count / maxBinCount) * 110;
              const isTail = b.max <= -mc.var95Pct;
              const x = 14 + i * (292 / histogram.length);
              return (
                <rect
                  key={i}
                  x={x}
                  y={132 - h}
                  width={Math.max(4, 292 / histogram.length - 3)}
                  height={h}
                  rx="2"
                  fill={isTail ? '#FB7185' : '#E8B4C8'}
                  opacity={isTail ? 0.95 : 0.72}
                />
              );
            })}
            <text x="14" y="144" fill="#FDA4AF" fontSize="9">Queue 5% (VaR/ES)</text>
            <text x="235" y="144" fill="#D8B8C8" fontSize="9">Rendements (%)</text>
          </svg>
        </div>

        {/* 4. Correlation Heatmap + Sensitivity Table */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3 sm:grid-cols-2">
          <div>
            <div className="mb-2 text-[11px] font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Matrice de Corrélation' : 'Correlation Matrix'}</div>
            <div className="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
              <div />
              {corrLabels.map((l) => <div key={l} className="text-[#D8B8C8]">{l}</div>)}
              {corrMatrix.map((row, ri) => (
                <React.Fragment key={ri}>
                  <div className="text-left text-[#D8B8C8]">{corrLabels[ri]}</div>
                  {row.map((val, ci) => (
                    <div
                      key={ci}
                      className="rounded py-1 text-[#FDF7F9]"
                      style={{
                        backgroundColor: val >= 0 ? `rgba(232,180,200,${0.15 + val * 0.45})` : `rgba(110,231,183,${0.15 + Math.abs(val) * 0.45})`,
                      }}
                    >
                      {val.toFixed(2)}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Sensibilité Sharpe (R × σ)' : 'Sharpe Sensitivity (R × σ)'}</div>
            <table className="w-full text-center font-mono text-[10px]">
              <thead>
                <tr className="text-[#D8B8C8]">
                  <th>R \ σ</th>
                  {sensitivity[0].cells.map((c, i) => <th key={i}>{c.volPct}%</th>)}
                </tr>
              </thead>
              <tbody>
                {sensitivity.map((row, ri) => (
                  <tr key={ri} className="border-t border-white/10 text-[#FDF7F9]">
                    <td className="py-1 text-[#F2D5A7]">{row.returnPct}%</td>
                    {row.cells.map((c, ci) => (
                      <td key={ci} className="py-1">{c.sharpe}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quant Quest Puzzle + Cross-world Item Use */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-2 text-xs text-[#FDF7F9]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F2D5A7]" />
          <span>
            {questCompleted
              ? lang === 'fr'
                ? 'Artefact collecté : Prisme de Frontière (débloque la lentille d’audit dans Risk World !)'
                : 'Artifact collected: Frontier Prism (unlocks audit lens in Risk World!)'
              : lang === 'fr'
                ? `Puzzle Quête : Atteignez Rendement ≥ 8,0% (actuel ${portReturnPct}%) avec Volatilité ≤ 13,0% (actuelle ${portVolPct}%).`
                : `Quest Puzzle: Hit Return ≥ 8.0% (now ${portReturnPct}%) with Volatility ≤ 13.0% (now ${portVolPct}%).`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {hasBellCrystal && !usedCrystal && (
            <button
              type="button"
              onClick={() => setUsedCrystal(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2D5A7] px-2.5 py-1 text-[11px] font-semibold text-[#1B0D18]"
            >
              <Wand2 className="h-3 w-3" />
              {lang === 'fr' ? 'Utiliser Cristal de la Cloche (+0,6%)' : 'Use Bell Crystal (+0.6%)'}
            </button>
          )}
          {!questCompleted && (
            <button type="button" onClick={() => setShowHint((h) => !h)} className="text-[11px] text-[#F2D5A7] underline">
              {showHint ? (lang === 'fr' ? 'Masquer' : 'Hide') : (lang === 'fr' ? 'Indice' : 'Hint')}
            </button>
          )}
        </div>
      </div>
      {showHint && !questCompleted && (
        <p className="text-[11px] text-[#E6CAD7]">
          {lang === 'fr'
            ? 'Augmentez le poids Actif A vers ~50% et réduisez la corrélation (ρ ≤ 0,10) : la diversification baisse la volatilité sous 13% tout en gardant un rendement ≥ 8%.'
            : 'Move Asset A weight near ~50% and lower correlation (ρ ≤ 0.10): diversification drops volatility below 13% while keeping return ≥ 8%.'}
        </p>
      )}
    </div>
  );
};
