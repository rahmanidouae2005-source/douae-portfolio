import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Lang } from '../../data/types';
import { computeMutualisationCurve, computeSimplifiedPremium, simulateAggregateLoss } from '../../engines/actuarialMath';
import { computePoissonPmf, computeSeverityCurve, evaluatePoolingPuzzle } from '../../engines/galaxyWorldMath';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  onCompleteQuest: () => void;
}

export const ActuarialWorldPanel: React.FC<Props> = ({ lang, questCompleted, onCompleteQuest }) => {
  const [lambda, setLambda] = useState<number>(3.2);
  const [meanSeverity, setMeanSeverity] = useState<number>(8500);
  const [poolSize, setPoolSize] = useState<number>(80);
  const [showHint, setShowHint] = useState<boolean>(false);

  const poisson = useMemo(() => computePoissonPmf(lambda, 12), [lambda]);
  const severity = useMemo(() => computeSeverityCurve(meanSeverity, 0.65, 12), [meanSeverity]);
  const mutualisation = useMemo(
    () => computeMutualisationCurve({ claimFrequencyLambda: 0.14, meanSeverityMad: meanSeverity, severityCv: 0.65 }),
    [meanSeverity]
  );
  const premium = useMemo(
    () => computeSimplifiedPremium({ claimFrequencyLambda: 0.14, meanSeverityMad: meanSeverity, safetyLoadingPct: 12, expenseRatioPct: 15 }),
    [meanSeverity]
  );
  const aggLoss = useMemo(
    () => simulateAggregateLoss({ policyCount: 1, claimFrequencyLambda: lambda, meanSeverityMad: meanSeverity, severityCv: 0.65, simulations: 400, seed: 2027 }),
    [lambda, meanSeverity]
  );

  const singlePolicyCv = 1.8;
  const puzzle = useMemo(() => evaluatePoolingPuzzle({ poolSize, singlePolicyCv, thresholdPct: 10.0 }), [poolSize]);

  useEffect(() => {
    if (!questCompleted && puzzle.solved) {
      onCompleteQuest();
    }
  }, [questCompleted, puzzle.solved, onCompleteQuest]);

  const maxPmf = Math.max(...poisson.map((p) => p.prob), 0.01);
  const maxSev = Math.max(...severity.map((s) => s.density), 0.01);
  const maxAggCount = Math.max(...aggLoss.histogram.map((h) => h.count), 1);

  return (
    <div className="space-y-4">
      {/* Sliders */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3 sm:grid-cols-3">
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Fréquence sinistres (λ)' : 'Claim Frequency (λ)'}</span>
            <span className="font-mono text-[#F2D5A7]">{lambda.toFixed(1)} / an</span>
          </div>
          <input type="range" min={10} max={80} value={Math.round(lambda * 10)} onChange={(e) => setLambda(Number(e.target.value) / 10)} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Coût moyen sinistre (μ)' : 'Mean Severity (μ)'}</span>
            <span className="font-mono text-[#F2D5A7]">{meanSeverity.toLocaleString('fr-FR')} MAD</span>
          </div>
          <input type="range" min={3000} max={20000} step={500} value={meanSeverity} onChange={(e) => setMeanSeverity(Number(e.target.value))} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
        <label className="text-xs text-[#E6CAD7]">
          <div className="flex justify-between">
            <span>{lang === 'fr' ? 'Taille du pool assurés (N)' : 'Insured Pool Size (N)'}</span>
            <span className="font-mono text-[#F2D5A7]">N = {poolSize}</span>
          </div>
          <input type="range" min={10} max={600} step={10} value={poolSize} onChange={(e) => setPoolSize(Number(e.target.value))} className="mt-1 w-full accent-[#E8B4C8]" />
        </label>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">{lang === 'fr' ? 'Prime pure' : 'Pure Premium'}</div>
          <div className="font-mono text-sm font-bold text-[#FDF7F9]">{premium.purePremiumMad.toLocaleString('fr-FR')} MAD</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">{lang === 'fr' ? 'Prime commerciale' : 'Commercial Premium'}</div>
          <div className="font-mono text-sm font-bold text-[#F2D5A7]">{premium.commercialPremiumMad.toLocaleString('fr-FR')} MAD</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">CV Mutualisé (N={poolSize})</div>
          <div className={`font-mono text-sm font-bold ${puzzle.solved ? 'text-emerald-300' : 'text-rose-300'}`}>{puzzle.cvPct}%</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="text-[10px] text-[#D8B8C8]">P99 Perte Agrégée</div>
          <div className="font-mono text-sm font-bold text-rose-300">{Math.round(aggLoss.var995Mad).toLocaleString('fr-FR')} MAD</div>
        </div>
      </div>

      {/* 4 Actuarial Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Claim Frequency Poisson */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Fréquence des sinistres · Loi de Poisson(λ)' : 'Claim Frequency · Poisson(λ) PMF'}</span>
            <span className="font-mono text-[#F2D5A7]">λ = {lambda.toFixed(1)}</span>
          </div>
          <svg viewBox="0 0 320 132" className="h-32 w-full" role="img" aria-label="Poisson frequency chart">
            {poisson.map((pt, i) => {
              const h = (pt.prob / maxPmf) * 95;
              const x = 14 + i * 23;
              return (
                <g key={pt.k}>
                  <rect x={x} y={112 - h} width="16" height={h} rx="2" fill="#E8B4C8" opacity="0.85" />
                  <text x={x + 8} y="126" textAnchor="middle" fill="#D8B8C8" fontSize="8">{pt.k}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 2. Claim Severity Lognormal */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Sévérité des sinistres · Loi Lognormale' : 'Claim Severity · Lognormal PDF'}</span>
            <span className="font-mono text-[#F2D5A7]">μ = {meanSeverity.toLocaleString('fr-FR')}</span>
          </div>
          <svg viewBox="0 0 320 132" className="h-32 w-full" role="img" aria-label="Lognormal severity chart">
            <path
              d={severity.map((s, i) => `${i === 0 ? 'M' : 'L'}${(16 + i * 26).toFixed(1)},${(112 - (s.density / maxSev) * 94).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="#F2D5A7"
              strokeWidth="2.4"
            />
            {severity.map((s, i) => (
              <circle key={i} cx={16 + i * 26} cy={112 - (s.density / maxSev) * 94} r="2.8" fill="#FDF7F9" />
            ))}
            <text x="16" y="126" fill="#D8B8C8" fontSize="8">Faible</text>
            <text x="260" y="126" fill="#D8B8C8" fontSize="8">Queue lourde →</text>
          </svg>
        </div>

        {/* 3. Mutualisation Curve */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Effet de Mutualisation · CV(N) = CV₁ / √N' : 'Pooling Effect · CV(N) = CV₁ / √N'}</span>
            <span className="font-mono text-emerald-300">Seuil cible &lt; 10%</span>
          </div>
          <svg viewBox="0 0 320 132" className="h-32 w-full" role="img" aria-label="Mutualisation pooling chart">
            <line x1="16" y1="95" x2="306" y2="95" stroke="#6EE7B7" strokeDasharray="3 3" strokeWidth="1.2" />
            <path
              d={mutualisation.map((pt, i) => {
                const x = 16 + (i / Math.max(1, mutualisation.length - 1)) * 288;
                const y = Math.max(14, 114 - Math.min(100, pt.coeffOfVariationPct) * 0.95);
                return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
              }).join(' ')}
              fill="none"
              stroke="#E8B4C8"
              strokeWidth="2.4"
            />
            <text x="18" y="91" fill="#6EE7B7" fontSize="8">CV = 10%</text>
            <text x="210" y="126" fill="#D8B8C8" fontSize="8">Taille du pool (N) →</text>
          </svg>
        </div>

        {/* 4. Compound Poisson Aggregate Loss */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-1 flex justify-between text-[11px]">
            <span className="font-semibold text-[#FDF7F9]">{lang === 'fr' ? 'Pertes Agrégées · Poisson Composé (400 sim.)' : 'Aggregate Loss · Compound Poisson (400 sim.)'}</span>
            <span className="font-mono text-rose-300">E[S] {Math.round(aggLoss.simulatedMeanMad).toLocaleString('fr-FR')} · P95 {Math.round(aggLoss.var95Mad).toLocaleString('fr-FR')}</span>
          </div>
          <svg viewBox="0 0 320 132" className="h-32 w-full" role="img" aria-label="Aggregate loss histogram">
            {aggLoss.histogram.map((b, i) => {
              const h = (b.count / maxAggCount) * 95;
              const x = 14 + i * (292 / aggLoss.histogram.length);
              const isTail = i >= Math.floor(aggLoss.histogram.length * 0.85);
              return (
                <rect
                  key={i}
                  x={x}
                  y={114 - h}
                  width={Math.max(4, 292 / aggLoss.histogram.length - 3)}
                  height={h}
                  rx="2"
                  fill={isTail ? '#FB7185' : '#F2D5A7'}
                  opacity={isTail ? 0.95 : 0.78}
                />
              );
            })}
            <text x="14" y="126" fill="#D8B8C8" fontSize="8">Pertes agrégées (MAD)</text>
            <text x="235" y="126" fill="#FDA4AF" fontSize="8">Queue P95/P99</text>
          </svg>
        </div>
      </div>

      {/* Documented Formulas */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-[#E6CAD7]">
        Formules vérifiées : E[S] = λ · E[X] · Var(S) = λ · E[X²] · CV(N) = CV₁ / √N · Prime commerciale = Prime pure × (1 + θ) / (1 − f)
      </div>

      {/* Quest Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-2 text-xs text-[#FDF7F9]">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F2D5A7]" />
          {questCompleted
            ? lang === 'fr'
              ? 'Artefact collecté : Orbe de Mutualisation !'
              : 'Artifact collected: Pooling Orb!'
            : lang === 'fr'
              ? `Puzzle Quête : Ajustez la taille du pool N pour faire passer le CV sous 10% (actuel : ${puzzle.cvPct}%).`
              : `Quest Puzzle: Adjust pool size N to bring CV below 10% (now: ${puzzle.cvPct}%).`}
        </span>
        {!questCompleted && (
          <button type="button" onClick={() => setShowHint((h) => !h)} className="text-[11px] text-[#F2D5A7] underline">
            {showHint ? (lang === 'fr' ? 'Masquer' : 'Hide') : (lang === 'fr' ? 'Indice' : 'Hint')}
          </button>
        )}
      </div>
      {showHint && !questCompleted && (
        <p className="text-[11px] text-[#E6CAD7]">
          {lang === 'fr'
            ? 'Glissez le curseur « Taille du pool assurés (N) » au-delà de 330 assurés pour observer la loi des grands nombres stabiliser le risque sous 10%.'
            : 'Slide "Insured Pool Size (N)" above 330 policyholders to see the Law of Large Numbers stabilize CV below 10%.'}
        </p>
      )}
    </div>
  );
};
