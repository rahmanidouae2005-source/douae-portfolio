import React, { useMemo, useState } from 'react';
import { Activity, Info, Network } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  BUTTERFLY_DAMPING,
  BUTTERFLY_DIRECT_MATRIX,
  BUTTERFLY_VARIABLES,
  NodeId,
  ShockVariableId,
  runButterflyEffect,
} from '../../engines/v21Engines';

interface ButterflyEffectPanelProps {
  lang: Lang;
  variable: ShockVariableId;
  setVariable: (v: ShockVariableId) => void;
  intensity: number;
  setIntensity: (n: number) => void;
}

export const ButterflyEffectPanel: React.FC<ButterflyEffectPanelProps> = ({
  lang,
  variable,
  setVariable,
  intensity,
  setIntensity,
}) => {
  const fr = lang === 'fr';
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId>('equities');
  const [showProMatrix, setShowProMatrix] = useState(false);

  const result = useMemo(() => runButterflyEffect(variable, intensity), [variable, intensity]);
  const nodeMap = useMemo(() => Object.fromEntries(result.nodes.map((n) => [n.id, n])), [result.nodes]);
  const activeNode = nodeMap[selectedNodeId] ?? result.nodes[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A87C]">
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            THE BUTTERFLY EFFECT — EVERYTHING IS CONNECTED
          </span>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#F5E9F0]">
            {fr ? result.explanationFr : result.explanationEn}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#E9B5CF]/45 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#FCF7FA]">
            Stress: {result.systemStressIndex}/100
          </span>
          <button
            type="button"
            onClick={() => setShowProMatrix((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#C9A87C]/60 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#C9A87C] hover:bg-white/15"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showProMatrix ? (fr ? 'Masquer Matrice Pro' : 'Hide Pro Matrix') : (fr ? 'Matrice & Formules Pro' : 'Pro Matrix & Formulas')}</span>
          </button>
        </div>
      </div>

      {/* 7 Shock Variables */}
      <div className="flex flex-wrap gap-1.5">
        {BUTTERFLY_VARIABLES.map((v) => {
          const active = v.id === variable;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setVariable(v.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                  : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
              }`}
            >
              {fr ? v.labelFr : v.labelEn}
            </button>
          );
        })}
      </div>

      {/* Shock Intensity Slider */}
      <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/25 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="butterfly-intensity" className="text-xs font-semibold text-[#F5DCE7]">
          {fr ? 'Intensité du choc simulé' : 'Simulated shock intensity'}:{' '}
          <span className="font-mono text-[#C9A87C]">{intensity >= 0 ? `+${intensity.toFixed(1)}σ` : `${intensity.toFixed(1)}σ`}</span>
        </label>
        <input
          id="butterfly-intensity"
          type="range"
          min={-2}
          max={2}
          step={0.2}
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          className="h-1.5 w-full accent-[#C9A87C] sm:max-w-sm"
        />
      </div>

      {/* Dynamic Network + Node Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#170E1A] p-3 lg:col-span-8">
          <svg viewBox="0 0 620 370" className="h-[310px] w-full sm:h-[340px]" role="img" aria-label="Dynamic financial systemic network showing direct and indirect shock propagation">
            {/* Edges with computed widths & epistemic colors */}
            {result.edges.map((e, i) => {
              const a = nodeMap[e.from];
              const b = nodeMap[e.to];
              const strength = Math.min(4.5, 1 + Math.abs(e.propagatedImpact) * 6);
              const stroke =
                e.propagatedImpact > 0.04 ? '#34D399' : e.propagatedImpact < -0.04 ? '#FB7185' : '#9B7A8B';
              const dash = e.tag === 'correlation' ? '5 4' : e.tag === 'pedagogical-assumption' ? '2 4' : undefined;
              return (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={stroke}
                  strokeWidth={strength}
                  strokeDasharray={dash}
                  opacity={0.75}
                />
              );
            })}

            {/* 8 Interactive Nodes */}
            {result.nodes.map((n) => {
              const selected = n.id === activeNode.id;
              const fill = n.tone === 'gain' ? '#10B981' : n.tone === 'loss' ? '#E11D48' : '#702D4B';
              return (
                <g
                  key={n.id}
                  onClick={() => setSelectedNodeId(n.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${fr ? n.labelFr : n.labelEn}: total ${n.total >= 0 ? '+' : ''}${n.total}`}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedNodeId(n.id); }}
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.radius}
                    fill={fill}
                    fillOpacity={selected ? 0.92 : 0.72}
                    stroke={selected ? '#FCF7FA' : '#C9A87C'}
                    strokeWidth={selected ? 3 : 1.5}
                  />
                  <text x={n.x} y={n.y + 3} textAnchor="middle" fill="#FCF7FA" fontSize="10" fontFamily="monospace" fontWeight="700">
                    {n.total >= 0 ? `+${n.total.toFixed(2)}` : n.total.toFixed(2)}
                  </text>
                  <text x={n.x} y={n.y + n.radius + 13} textAnchor="middle" fill="#F5DCE7" fontSize="10.5" fontWeight="600">
                    {fr ? n.labelFr : n.labelEn}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-[10px] text-[#E8D4DF]">
            <span>— {fr ? 'Hypothèse causale' : 'Causal hypothesis'} · - - {fr ? 'Corrélation' : 'Correlation'} · ··· {fr ? 'Hypothèse pédagogique' : 'Pedagogical assumption'}</span>
            <span>{fr ? 'Vert = Favorable · Rose/Rouge = Tension' : 'Green = Favorable · Rose/Red = Stress'}</span>
          </div>
        </div>

        {/* Direct vs Indirect Inspector */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/25 p-4 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A87C]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fr ? 'NŒUD SÉLECTIONNÉ' : 'SELECTED NODE'}</span>
            </div>
            <h4 className="font-serif text-xl font-medium text-[#FCF7FA]">
              {fr ? activeNode.labelFr : activeNode.labelEn}
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <span className="block text-[9px] text-[#E9B5CF]">{fr ? 'Direct (1er)' : 'Direct (1st)'}</span>
                <span className="mt-1 block text-xs font-bold text-[#FCF7FA]">
                  {activeNode.direct >= 0 ? `+${activeNode.direct.toFixed(2)}` : activeNode.direct.toFixed(2)}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <span className="block text-[9px] text-[#E9B5CF]">{fr ? 'Indirect (2e)' : 'Indirect (2nd)'}</span>
                <span className="mt-1 block text-xs font-bold text-[#C9A87C]">
                  {activeNode.indirect >= 0 ? `+${activeNode.indirect.toFixed(2)}` : activeNode.indirect.toFixed(2)}
                </span>
              </div>
              <div className="rounded-xl border border-[#C9A87C]/40 bg-[#702D4B]/40 p-2.5">
                <span className="block text-[9px] text-[#FCF7FA]">Total</span>
                <span className="mt-1 block text-xs font-bold text-[#FCF7FA]">
                  {activeNode.total >= 0 ? `+${activeNode.total.toFixed(2)}` : activeNode.total.toFixed(2)}
                </span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[#E8D4DF]">
              {fr
                ? 'Modèle à 2 étapes : impulsion directe d₁ = W·s puis propagation amortie de 2e ordre d₂ = 0.45·A·d₁. Les élasticités sont des hypothèses pédagogiques documentées, non des estimations économétriques.'
                : '2-step model: direct impulse d₁ = W·s plus damped 2nd-order spillover d₂ = 0.45·A·d₁. Elasticities are documented pedagogical assumptions, not econometric estimates.'}
            </p>
          </div>
          <p className="mt-3 border-t border-white/10 pt-2.5 text-[10px] text-[#E9B5CF]">
            {fr ? result.disclaimerFr : result.disclaimerEn}
          </p>
        </div>
      </div>

      {/* Pro Matrix & Formulas Panel */}
      {showProMatrix && (
        <div className="rounded-2xl border border-[#C9A87C]/35 bg-black/35 p-4 text-xs text-[#F5E9F0]">
          <p className="font-mono text-[11px] font-semibold text-[#C9A87C]">
            PRO PANEL · d₁ = W[:, {variable}] × ({intensity.toFixed(1)}) · d₂ = {BUTTERFLY_DAMPING} × (A · d₁) · Total = d₁ + d₂
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
            {Object.entries(BUTTERFLY_DIRECT_MATRIX[variable]).map(([k, val]) => (
              <div key={k} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                <span className="text-[#E9B5CF]">{k}:</span> <strong>{val >= 0 ? `+${val}` : val}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
