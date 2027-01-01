import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, CheckCircle2, FileSearch, HelpCircle, Pin, ShieldCheck } from 'lucide-react';
import { Lang } from '../../data/types';
import { MYSTERY_DOSSIERS, evaluateMysteryBoard } from '../../engines/v21Engines';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface FinancialMysteryPanelProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

export const FinancialMysteryPanel: React.FC<FinancialMysteryPanelProps> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();

  const [openDocId, setOpenDocId] = useState<string>(MYSTERY_DOSSIERS[0].id);
  const [pinnedClues, setPinnedClues] = useState<string[]>([]);
  const [timelineOrder, setTimelineOrder] = useState<string[]>(['doc-bank', 'doc-vendor', 'doc-receipt', 'doc-po']);
  const [showHint, setShowHint] = useState(false);

  const openDoc = MYSTERY_DOSSIERS.find((d) => d.id === openDocId) ?? MYSTERY_DOSSIERS[0];
  const evaluation = useMemo(() => evaluateMysteryBoard(pinnedClues, timelineOrder), [pinnedClues, timelineOrder]);
  const recommendedProject = useMemo(
    () => data.projects.find((p) => p.id === evaluation.recommendedProjectId) ?? data.projects[0],
    [data.projects, evaluation.recommendedProjectId]
  );

  const togglePin = (clueId: string) => {
    setPinnedClues((prev) => (prev.includes(clueId) ? prev.filter((x) => x !== clueId) : [...prev, clueId]));
  };

  const moveTimeline = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= timelineOrder.length) return;
    const copy = [...timelineOrder];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setTimelineOrder(copy);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A87C]">
            <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
            THE FINANCIAL MYSTERY · CONTRÔLE INTERNE (CAS FICTIF)
          </span>
          <p className="mt-0.5 text-xs text-[#E8D4DF]">
            {fr
              ? 'Affaire Atlas-Logistique : un écart de 240 kMAD sur 480 kMAD virés. Inspectez les 4 dossiers, épinglez les 3 anomalies réelles sur le tableau et rétablissez la chronologie.'
              : 'Atlas-Logistics Case: 240 kMAD leakage out of 480 kMAD wired. Inspect all 4 dossiers, pin the 3 true anomalies onto the board, and restore chronology.'}
          </p>
        </div>
        <span className="rounded-full border border-[#C9A87C]/60 bg-white/5 px-3 py-1 font-mono text-xs font-bold text-[#FCF7FA]">
          Score: {evaluation.score}/100
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Interactive Dossiers + Document Viewer */}
        <div className="space-y-3 lg:col-span-7">
          <div className="grid grid-cols-2 gap-2">
            {MYSTERY_DOSSIERS.map((doc) => {
              const isOpen = doc.id === openDoc.id;
              const isPinned = pinnedClues.includes(doc.clueId);
              return (
                <button
                  key={doc.id}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', doc.clueId)}
                  onClick={() => { setOpenDocId(doc.id); setShowHint(false); }}
                  className={`rounded-2xl border p-3 text-left transition ${
                    isOpen
                      ? 'border-[#C9A87C] bg-[#702D4B]/45 text-[#FCF7FA]'
                      : 'border-white/15 bg-white/5 text-[#F5E9F0] hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[9px] text-[#C9A87C]">
                    <span>{doc.code}</span>
                    {isPinned && <Pin className="h-3 w-3 text-emerald-300" aria-hidden="true" />}
                  </div>
                  <p className="mt-1 text-xs font-semibold">{fr ? doc.titleFr : doc.titleEn}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#E9B5CF]">{doc.dateLabel} · {doc.amountMAD}</p>
                </button>
              );
            })}
          </div>

          {/* Active Document Sheet */}
          <div className="rounded-2xl border border-[#C9A87C]/40 bg-[#170E1A] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div>
                <p className="font-mono text-[10px] text-[#C9A87C]">{openDoc.code} · {openDoc.dateLabel}</p>
                <h4 className="font-serif text-lg font-medium text-[#FCF7FA]">{fr ? openDoc.titleFr : openDoc.titleEn}</h4>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-[#FCF7FA]">{openDoc.amountMAD}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#F5E9F0]">{fr ? openDoc.excerptFr : openDoc.excerptEn}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => togglePin(openDoc.clueId)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A87C] px-4 py-2 text-xs font-semibold text-[#241A25] hover:bg-[#d8bc95]"
              >
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {pinnedClues.includes(openDoc.clueId)
                    ? fr ? 'Retirer du tableau d’anomalies' : 'Remove from anomaly board'
                    : fr ? 'Épingler comme anomalie' : 'Pin as anomaly'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-2 text-xs text-[#E9B5CF] hover:bg-white/10"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fr ? 'Indice facultatif' : 'Optional hint'}</span>
              </button>
            </div>
            {showHint && (
              <p className="mt-2.5 rounded-xl border border-[#E9B5CF]/30 bg-white/5 p-2.5 text-[11px] text-[#F5DCE7]">
                {fr ? openDoc.hintFr : openDoc.hintEn}
              </p>
            )}
          </div>
        </div>

        {/* Right: Investigation Board (Drag-and-Drop target) + Chronology Rebuilder */}
        <div className="space-y-3 lg:col-span-5">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const cid = e.dataTransfer.getData('text/plain');
              if (cid && !pinnedClues.includes(cid)) togglePin(cid);
            }}
            className="rounded-2xl border border-dashed border-[#C9A87C]/60 bg-black/25 p-3.5"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9A87C]">
              {fr ? 'TABLEAU D’ANOMALIES (GLISSER OU ÉPINGLER)' : 'ANOMALY BOARD (DRAG OR PIN)'} · {evaluation.anomaliesFound}/{evaluation.anomaliesTotal}
            </p>
            {pinnedClues.length === 0 ? (
              <p className="mt-2 text-xs text-[#E8D4DF]">
                {fr ? 'Aucun indice épinglé. Sélectionnez une pièce suspecte à gauche.' : 'No clues pinned yet. Inspect a dossier on the left.'}
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {pinnedClues.map((cid) => {
                  const d = MYSTERY_DOSSIERS.find((x) => x.clueId === cid);
                  if (!d) return null;
                  return (
                    <li key={cid} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                      <span className={d.isAnomaly ? 'text-emerald-300' : 'text-rose-300'}>
                        {fr ? d.clueLabelFr : d.clueLabelEn}
                      </span>
                      <button type="button" onClick={() => togglePin(cid)} className="ml-2 text-[10px] text-[#E9B5CF] underline">
                        ×
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Chronology Rebuilder */}
          <div className="rounded-2xl border border-white/15 bg-black/25 p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9A87C]">
              <span>{fr ? 'CHRONOLOGIE DES FAITS' : 'EVENT TIMELINE'}</span>
              <span className={evaluation.timelineCorrect ? 'text-emerald-300' : 'text-[#E9B5CF]'}>
                {evaluation.timelineCorrect ? (fr ? 'Ordre exact ✓' : 'Exact order ✓') : (fr ? 'À ordonner' : 'Reorder')}
              </span>
            </div>
            <div className="space-y-1.5">
              {timelineOrder.map((id, idx) => {
                const d = MYSTERY_DOSSIERS.find((x) => x.id === id)!;
                return (
                  <div key={id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs">
                    <span className="truncate">
                      <strong className="mr-1.5 font-mono text-[#C9A87C]">{idx + 1}.</strong>
                      {d.dateLabel} — {fr ? d.titleFr : d.titleEn}
                    </span>
                    <div className="ml-2 flex shrink-0 gap-1">
                      <button type="button" onClick={() => moveTimeline(idx, -1)} aria-label="Move up" className="rounded p-1 hover:bg-white/15">
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => moveTimeline(idx, 1)} aria-label="Move down" className="rounded p-1 hover:bg-white/15">
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pedagogical Conclusion + Authentic Project Recommendation */}
          <div className={`rounded-2xl border p-3.5 text-xs ${evaluation.solved ? 'border-emerald-400/50 bg-emerald-950/40' : 'border-white/15 bg-white/5'}`}>
            <div className="flex items-center gap-1.5 font-semibold text-[#FCF7FA]">
              {evaluation.solved ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : <ShieldCheck className="h-4 w-4 text-[#C9A87C]" />}
              <span>{evaluation.solved ? (fr ? 'Conclusion Pédagogique' : 'Pedagogical Conclusion') : (fr ? 'Objectif en cours' : 'Active Objective')}</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#F5E9F0]">
              {fr ? evaluation.conclusionFr : evaluation.conclusionEn}
            </p>
            {recommendedProject && (
              <button
                type="button"
                onClick={() => onSelectProject(recommendedProject.id)}
                className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#C9A87C] underline underline-offset-4 hover:text-white"
              >
                <span>{fr ? 'Projet authentique lié :' : 'Linked authentic project:'} {recommendedProject.title[lang]}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
