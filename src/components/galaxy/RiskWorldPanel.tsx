import React, { useMemo, useState } from 'react';
import { ShieldAlert, SearchCheck, Sparkles, Wand2 } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  CRISIS_SCENARIOS,
  INVESTIGATION_DOSSIERS,
  RISK_MATRIX_CARDS,
  evaluateInvestigationVerdict,
} from '../../engines/galaxyWorldMath';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  hasFrontierPrism: boolean;
  onCompleteQuest: () => void;
}

export const RiskWorldPanel: React.FC<Props> = ({ lang, questCompleted, hasFrontierPrism, onCompleteQuest }) => {
  const [stressed, setStressed] = useState<boolean>(false);
  const [scenarioId, setScenarioId] = useState<string>(CRISIS_SCENARIOS[0].id);
  const [flaggedLines, setFlaggedLines] = useState<string[]>([]);
  const [verdictSubmitted, setVerdictSubmitted] = useState<boolean>(false);
  const [usedPrismLens, setUsedPrismLens] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const scenario = useMemo(() => CRISIS_SCENARIOS.find((s) => s.id === scenarioId) ?? CRISIS_SCENARIOS[0], [scenarioId]);
  const verdict = useMemo(() => evaluateInvestigationVerdict(flaggedLines), [flaggedLines]);

  const toggleFlag = (id: string) => {
    setVerdictSubmitted(false);
    setFlaggedLines((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmitVerdict = () => {
    setVerdictSubmitted(true);
    if (verdict.solved && !questCompleted) {
      onCompleteQuest();
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. Dynamic Probability x Impact Risk Matrix */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDF7F9]">
              <ShieldAlert className="h-4 w-4 text-[#F2D5A7]" />
              {lang === 'fr' ? 'Cartographie Dynamique (Probabilité × Impact)' : 'Dynamic Risk Matrix (Probability × Impact)'}
            </span>
            <button
              type="button"
              onClick={() => setStressed((s) => !s)}
              className={
                stressed
                  ? 'rounded-full bg-rose-400 px-3 py-1 text-[11px] font-semibold text-[#2A0A14]'
                  : 'rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#FDF7F9]'
              }
            >
              {stressed ? (lang === 'fr' ? 'Régime Crise (Actif)' : 'Crisis Regime (On)') : (lang === 'fr' ? 'Simuler Stress' : 'Simulate Stress')}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            {[3, 2, 1].map((impact) =>
              [1, 2, 3].map((prob) => {
                const score = impact * prob;
                const bg = score >= 6 ? 'bg-rose-500/25 border-rose-400/40' : score >= 3 ? 'bg-amber-400/15 border-amber-300/30' : 'bg-emerald-500/15 border-emerald-400/30';
                const cards = RISK_MATRIX_CARDS.filter((c) => {
                  const p = Math.min(3, c.baseProb + (stressed ? c.stressShiftProb : 0));
                  const im = Math.min(3, c.baseImpact + (stressed ? c.stressShiftImpact : 0));
                  return p === prob && im === impact;
                });
                return (
                  <div key={`${impact}-${prob}`} className={`min-h-[68px] rounded-lg border p-1.5 ${bg}`}>
                    <div className="font-mono text-[9px] text-[#E6CAD7]">P{prob}·I{impact}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {cards.map((c) => (
                        <span key={c.id} className="rounded bg-[#1B0D18]/85 px-1.5 py-0.5 text-[9px] text-[#FDF7F9]">
                          {lang === 'fr' ? c.labelFr : c.labelEn}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. Crisis Scenarios Before / After Comparison */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div className="mb-2 text-xs font-semibold text-[#FDF7F9]">
            {lang === 'fr' ? 'Stress Tests & Simulations de Crise (Avant / Après)' : 'Stress Tests & Crisis Simulations (Before / After)'}
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {CRISIS_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={
                  sc.id === scenario.id
                    ? 'rounded-full bg-[#F2D5A7] px-2.5 py-1 text-[11px] font-semibold text-[#1B0D18]'
                    : 'rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#FDF7F9]'
                }
              >
                {lang === 'fr' ? sc.nameFr : sc.nameEn}
              </button>
            ))}
          </div>
          <div className="space-y-3 text-xs">
            {[
              { label: lang === 'fr' ? 'Fonds propres (M MAD simulés)' : 'Capital (M MAD sim.)', before: scenario.capitalBefore, after: scenario.capitalAfter, max: 140, unit: 'M' },
              { label: lang === 'fr' ? 'Ratio de solvabilité' : 'Solvency Ratio', before: scenario.solvencyBeforePct, after: scenario.solvencyAfterPct, max: 200, unit: '%' },
              { label: 'LCR (Liquidité)', before: scenario.lcrBeforePct, after: scenario.lcrAfterPct, max: 160, unit: '%' },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-[11px] text-[#E6CAD7]">
                  <span>{m.label}</span>
                  <span className="font-mono">
                    {m.before}{m.unit} → <strong className={m.after < 100 && m.unit === '%' ? 'text-rose-300' : 'text-[#F2D5A7]'}>{m.after}{m.unit}</strong>
                  </span>
                </div>
                <div className="mt-1 space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full bg-[#E8B4C8]" style={{ width: `${Math.min(100, (m.before / m.max) * 100)}%` }} />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className={m.after < 100 && m.unit === '%' ? 'h-full bg-rose-400' : 'h-full bg-[#F2D5A7]'} style={{ width: `${Math.min(100, (m.after / m.max) * 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Playable Internal Control Investigation Mission */}
      <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDF7F9]">
            <SearchCheck className="h-4 w-4 text-[#F2D5A7]" />
            {lang === 'fr'
              ? 'Mission d’Investigation Contrôle Interne : cliquez sur les 3 anomalies dans les dossiers fictifs'
              : 'Internal Control Investigation Mission: flag the 3 anomalies across the fictional dossiers'}
          </div>
          {hasFrontierPrism && !usedPrismLens && (
            <button
              type="button"
              onClick={() => setUsedPrismLens(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2D5A7] px-2.5 py-1 text-[11px] font-semibold text-[#1B0D18]"
            >
              <Wand2 className="h-3 w-3" />
              {lang === 'fr' ? 'Utiliser Prisme de Frontière (Lentille)' : 'Use Frontier Prism (Audit Lens)'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {INVESTIGATION_DOSSIERS.map((dos) => (
            <div key={dos.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
              <div className="font-mono text-[10px] text-[#F2D5A7]">{dos.code}</div>
              <div className="mb-2 text-xs font-semibold text-[#FDF7F9]">{lang === 'fr' ? dos.titleFr : dos.titleEn}</div>
              <div className="space-y-1.5">
                {dos.lines.map((line) => {
                  const selected = flaggedLines.includes(line.id);
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => toggleFlag(line.id)}
                      className={`w-full rounded-lg border p-2 text-left text-[11px] transition ${
                        selected
                          ? 'border-rose-400 bg-rose-500/20 text-[#FDF7F9]'
                          : usedPrismLens && line.isAnomaly
                            ? 'border-[#F2D5A7]/60 bg-[#F2D5A7]/10 text-[#FDF7F9]'
                            : 'border-white/10 bg-white/[0.02] text-[#E6CAD7] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div>{lang === 'fr' ? line.textFr : line.textEn}</div>
                      {verdictSubmitted && (selected || line.isAnomaly) && (
                        <div className={`mt-1 text-[10px] ${line.isAnomaly ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {lang === 'fr' ? line.explanationFr : line.explanationEn}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSubmitVerdict}
            className="rounded-full bg-[#F2D5A7] px-4 py-1.5 text-xs font-semibold text-[#1B0D18] hover:bg-[#f7e2be]"
          >
            {lang === 'fr' ? `Soumettre le verdict (${flaggedLines.length} signalée(s))` : `Submit Audit Verdict (${flaggedLines.length} flagged)`}
          </button>
          {verdictSubmitted && (
            <span className={`text-xs font-medium ${verdict.solved ? 'text-emerald-300' : 'text-rose-300'}`}>
              {verdict.solved
                ? lang === 'fr'
                  ? 'Enquête résolue : 3/3 anomalies détectées sans faux positif !'
                  : 'Investigation solved: 3/3 anomalies detected with 0 false positives!'
                : lang === 'fr'
                  ? `Résultat : ${verdict.foundAnomalies}/3 anomalies trouvées, ${verdict.falsePositives} faux positif(s). Ajustez et réessayez.`
                  : `Result: ${verdict.foundAnomalies}/3 anomalies found, ${verdict.falsePositives} false positive(s). Adjust and retry.`}
            </span>
          )}
        </div>
      </div>

      {/* Quest Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-2 text-xs text-[#FDF7F9]">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F2D5A7]" />
          {questCompleted
            ? lang === 'fr'
              ? 'Artefact collecté : Sceau de Contrôle !'
              : 'Artifact collected: Control Seal!'
            : lang === 'fr'
              ? 'Puzzle Quête : Repérez les 3 anomalies dans les 3 dossiers fictifs et validez votre verdict.'
              : 'Quest Puzzle: Flag the 3 anomalies across the 3 fictional dossiers and submit your verdict.'}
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
            ? 'Chaque dossier contient exactement 1 anomalie : un doublon de paiement, une auto-validation sans Risk Officer, et une option vendue à découvert sans couverture.'
            : 'Each dossier hides 1 anomaly: a duplicate payment, a self-approved VaR breach, and an uncovered naked short option.'}
        </p>
      )}
    </div>
  );
};
