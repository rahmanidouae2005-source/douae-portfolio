import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Database,
  FileSearch,
  FolderOpen,
  HelpCircle,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { DrMonogram } from './DrMonogram';
import { trackEvent } from '../services/analytics';

interface ADayWithDouaeProps {
  open: boolean;
  initialMission?: number;
  lang: Lang;
  onClose: () => void;
  onSelectProject: (id: string) => void;
  onOpenDynamicCv: () => void;
  onNavigate: (sectionId: string) => void;
}

interface DaySaveState {
  completedMissions: number[];
  inventory: string[];
  activeMission: number;
  timerEnabled: boolean;
  elapsedSec: number;
}

const SAVE_KEY = 'dr-day-with-douae-save-v5';

const DEFAULT_SAVE: DaySaveState = {
  completedMissions: [],
  inventory: [],
  activeMission: 0,
  timerEnabled: false,
  elapsedSec: 0,
};

function loadSave(): DaySaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return DEFAULT_SAVE;
    return { ...DEFAULT_SAVE, ...(JSON.parse(raw) as Partial<DaySaveState>) };
  } catch {
    return DEFAULT_SAVE;
  }
}

const MISSIONS = [
  {
    id: 'mission-1',
    title: { fr: 'Mission 1 — The Financial Analyst', en: 'Mission 1 — The Financial Analyst' },
    role: { fr: 'Inspection de bureau & équilibre de trésorerie', en: 'Office inspection & liquidity calibration' },
    hint: {
      fr: 'Collectez les 3 dossiers sur les stations du bureau, puis ajustez la réserve de trésorerie entre 25 % et 40 % pour sécuriser le BFR.',
      en: 'Collect all 3 files from the office stations, then calibrate the liquidity reserve between 25% and 40% to secure working capital.',
    },
  },
  {
    id: 'mission-2',
    title: { fr: 'Mission 2 — The Risk Investigator', en: 'Mission 2 — The Risk Investigator' },
    role: { fr: 'Comparaison forensique & verrou COSO', en: 'Forensic comparison & COSO control lock' },
    hint: {
      fr: 'Comparez le Grand Livre et le Relevé Bancaire fictif : cliquez sur la ligne présentant un écart de 185 000 MAD, puis activez les 2 verrous de contrôle interne.',
      en: 'Compare the fictional Ledger and Bank Statement: click the line with the 185,000 MAD discrepancy, then engage both internal control locks.',
    },
  },
  {
    id: 'mission-3',
    title: { fr: 'Mission 3 — The Data Scientist', en: 'Mission 3 — The Data Scientist' },
    role: { fr: 'Assemblage du pipeline analytique', en: 'Analytical pipeline assembly' },
    hint: {
      fr: 'Connectez les 4 étapes dans l’ordre analytique rigoureux : Collecte → Nettoyage → Modélisation → Validation.',
      en: 'Connect the 4 stages in strict analytical sequence: Collect → Clean → Model → Validate.',
    },
  },
  {
    id: 'mission-4',
    title: { fr: 'Mission 4 — The Strategic Decision', en: 'Mission 4 — The Strategic Decision' },
    role: { fr: 'Salle de réunion & choc de taux (+150 bps)', en: 'Boardroom & rate shock (+150 bps)' },
    hint: {
      fr: 'Assignez les 3 preuves collectées au dossier du conseil et maintenez la part de dette ≤ 55 % avec un coussin de risque ≥ 15 %.',
      en: 'Assign all 3 evidence artifacts to the board memo and keep debt ≤ 55% with a risk buffer ≥ 15%.',
    },
  },
  {
    id: 'mission-5',
    title: { fr: 'Mission 5 — Beyond the Desk', en: 'Mission 5 — Beyond the Desk' },
    role: { fr: 'Archive Exécutive reliée au portfolio réel', en: 'Executive Archive linked to live portfolio' },
    hint: {
      fr: 'Explorez les projets authentiques de Douae Rahmani synchronisés en direct avec chaque mission.',
      en: 'Explore Douae Rahmani’s authentic projects synced live with each mission.',
    },
  },
];

const PIPELINE_NODES = [
  { id: 'model', label: 'Modélisation (GLM / Python)', order: 3 },
  { id: 'collect', label: 'Collecte des données brutes', order: 1 },
  { id: 'validate', label: 'Validation & Stress-Test', order: 4 },
  { id: 'clean', label: 'Nettoyage & Contrôle qualité', order: 2 },
];


const LUXURY_REWARDS: { missionIdx: number; label: { fr: string; en: string }; kind: string }[] = [
  { missionIdx: 0, label: { fr: 'Clé Rose Gold', en: 'Rose Gold Key' }, kind: 'key' },
  { missionIdx: 1, label: { fr: 'Carte de Compétence · Risques', en: 'Skill Card · Risk' }, kind: 'skill' },
  { missionIdx: 2, label: { fr: 'Fragment Monogramme D', en: 'DR Monogram Fragment D' }, kind: 'fragment' },
  { missionIdx: 3, label: { fr: 'Lettre Personnelle', en: 'Personal Note' }, kind: 'letter' },
  { missionIdx: 4, label: { fr: 'Fragment Monogramme R · Sceau DR', en: 'DR Monogram Fragment R · Seal' }, kind: 'seal' },
];

export const ADayWithDouae: React.FC<ADayWithDouaeProps> = ({
  open,
  initialMission,
  lang,
  onClose,
  onSelectProject,
  onOpenDynamicCv,
  onNavigate,
}) => {
  const { data, publishedProjects } = usePortfolioStore();
  const [save, setSave] = useState<DaySaveState>(() => loadSave());
  const [showHint, setShowHint] = useState(false);

  // Mission 1 state
  const [m1Docs, setM1Docs] = useState<string[]>([]);
  const [m1Buffer, setM1Buffer] = useState(15);

  // Mission 2 state
  const [m2Tagged, setM2Tagged] = useState<string | null>(null);
  const [m2Locks, setM2Locks] = useState<{ dualSign: boolean; auditTrail: boolean }>({
    dualSign: false,
    auditTrail: false,
  });

  // Mission 3 state
  const [m3Sequence, setM3Sequence] = useState<string[]>([]);
  const [m3Error, setM3Error] = useState<string | null>(null);

  // Mission 4 state
  const [m4Assigned, setM4Assigned] = useState<string[]>([]);
  const [m4Debt, setM4Debt] = useState(70);
  const [m4RiskReserve, setM4RiskReserve] = useState(10);

  useEffect(() => {
    if (!open) return;
    trackEvent('game_launch', 'a-day-with-douae');
    if (typeof initialMission === 'number') {
      setSave((prev) => ({ ...prev, activeMission: initialMission }));
    }
  }, [open, initialMission]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // ignore
    }
  }, [save]);

  useEffect(() => {
    if (!open || !save.timerEnabled) return;
    const id = window.setInterval(() => {
      setSave((prev) => ({ ...prev, elapsedSec: prev.elapsedSec + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, save.timerEnabled]);

  const completeMission = (idx: number, artifact: string) => {
    setSave((prev) => {
      const completedMissions = prev.completedMissions.includes(idx)
        ? prev.completedMissions
        : [...prev.completedMissions, idx];
      const inventory = prev.inventory.includes(artifact) ? prev.inventory : [...prev.inventory, artifact];
      return { ...prev, completedMissions, inventory };
    });
    trackEvent('mission_complete', 'mission-' + (idx + 1));
  };

  const activeMissionMeta = MISSIONS[save.activeMission] || MISSIONS[0];

  const linkedProjectsForMission = useMemo(() => {
    const mapEntry = data.missionProjects.find((m) => m.missionId === activeMissionMeta.id);
    if (!mapEntry) return publishedProjects.slice(0, 2);
    return publishedProjects.filter((p) => mapEntry.projectIds.includes(p.id));
  }, [data.missionProjects, activeMissionMeta.id, publishedProjects]);

  if (!open) return null;

  const handlePipelineClick = (nodeId: string) => {
    setM3Error(null);
    const node = PIPELINE_NODES.find((n) => n.id === nodeId);
    if (!node) return;
    const expectedOrder = m3Sequence.length + 1;
    if (node.order !== expectedOrder) {
      setM3Error('Ordre analytique incorrect : commencez par la collecte, puis le nettoyage, la modélisation et la validation.');
      setM3Sequence([]);
      return;
    }
    const next = [...m3Sequence, nodeId];
    setM3Sequence(next);
    if (next.length === 4) {
      completeMission(2, 'Modèle Prédictif Validé');
    }
  };

  const m1Ready = m1Docs.length === 3 && m1Buffer >= 25 && m1Buffer <= 40;
  const m2Ready = m2Tagged === 'line-3' && m2Locks.dualSign && m2Locks.auditTrail;
  const m3Ready = m3Sequence.length === 4;
  const m4Ready = m4Assigned.length === 3 && m4Debt <= 55 && m4RiskReserve >= 15;

  return (
    <div
      className="fixed inset-0 z-[94] flex items-center justify-center bg-midnight-950/90 backdrop-blur-md p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="The Douae Experience — A Day With Douae"
      data-testid="day-with-douae-modal"
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-2xl border border-slate-700/70 bg-midnight-950 text-slate-100 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-rosegold/25 bg-midnight-900/90 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                A DAY WITH DOUAE
              </span>
              <h2 className="font-display font-bold text-sm sm:text-base text-white">
                {activeMissionMeta.title[lang]}
              </h2>
            </div>
            <p className="text-[11px] text-slate-400">{activeMissionMeta.role[lang]}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSave((prev) => ({ ...prev, timerEnabled: !prev.timerEnabled }))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-300"
            >
              <Clock className="w-3.5 h-3.5 text-dusty" />
              {save.timerEnabled
                ? Math.floor(save.elapsedSec / 60) + ':' + String(save.elapsedSec % 60).padStart(2, '0')
                : 'Chrono OFF'}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-dusty"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Indice
            </button>
            <button
              type="button"
              onClick={() => {
                setSave(DEFAULT_SAVE);
                setM1Docs([]);
                setM2Tagged(null);
                setM2Locks({ dualSign: false, auditTrail: false });
                setM3Sequence([]);
                setM4Assigned([]);
              }}
              title="Réinitialiser la partie"
              className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer A Day With Douae"
              className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mission Progress Bar + Inventory */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-rosegold/25 bg-midnight-900/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto">
            {MISSIONS.map((m, idx) => {
              const done = save.completedMissions.includes(idx);
              const active = save.activeMission === idx;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-testid={'day-mission-tab-' + idx}
                  onClick={() => {
                    setSave((prev) => ({ ...prev, activeMission: idx }));
                    setShowHint(false);
                  }}
                  className={
                    'px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap border flex items-center gap-1.5 transition ' +
                    (active
                      ? 'bg-gradient-to-r from-burgundy to-rosegold text-ivory border-cyan-300 font-semibold'
                      : done
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-midnight-900 text-slate-400 border-rosegold/25 hover:text-slate-200')
                  }
                >
                  {done && <CheckCircle2 className="w-3 h-3" />}
                  M{idx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <FolderOpen className="w-3.5 h-3.5 text-amber-300" />
            <span className="font-mono">Inventaire ({save.inventory.length}/4) :</span>
            {save.inventory.length === 0 ? (
              <span className="text-slate-500">Aucun dossier collecté</span>
            ) : (
              save.inventory.map((item) => (
                <span key={item} className="px-2 py-0.5 rounded bg-slate-800 text-cyan-200 text-[10px]">
                  {item}
                </span>
              ))
            )}
          </div>
        </div>

        {showHint && (
          <div className="px-6 py-2 bg-amber-500/10 border-b border-amber-500/30 text-xs text-amber-200">
            <strong>Indice :</strong> {activeMissionMeta.hint[lang]}
          </div>
        )}

        {/* Mission Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* MISSION 1: The Financial Analyst */}
          {save.activeMission === 0 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-300 leading-relaxed">
                Inspectez les 3 stations de votre bureau pour collecter les pièces comptables, puis calibrez la réserve de trésorerie pour sécuriser le Besoin en Fonds de Roulement (BFR) sans immobiliser excessivement le capital.
              </p>

              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { id: 'doc-cash', title: 'Grand Livre Trésorerie', detail: 'Solde disponible : 4,2 M MAD · Tension à J+45', icon: FileSearch },
                  { id: 'doc-bfr', title: 'Écran Financier — BFR', detail: 'Délai clients : 72 j · Délai fournisseurs : 48 j', icon: TrendingUp },
                  { id: 'doc-capex', title: 'Plan Capex Trimestriel', detail: 'Échéance équipement critique : 1,1 M MAD', icon: Briefcase },
                ].map((station) => {
                  const collected = m1Docs.includes(station.id);
                  const Icon = station.icon;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => {
                        if (!collected) setM1Docs([...m1Docs, station.id]);
                      }}
                      className={
                        'text-left rounded-xl border p-4 transition ' +
                        (collected
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-rosegold/25 bg-midnight-900/80 hover:border-champagne/60')
                      }
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-dusty" />
                        <span className="text-[10px] font-mono uppercase text-slate-400">
                          {collected ? 'Collecté ✓' : 'Cliquer pour inspecter'}
                        </span>
                      </div>
                      <p className="mt-2 font-semibold text-sm text-white">{station.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{station.detail}</p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-rosegold/25 bg-midnight-900/80 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Calibration de la réserve de liquidité :</span>
                  <span className="font-mono text-dusty font-bold">{m1Buffer} %</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={m1Buffer}
                  onChange={(e) => setM1Buffer(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Risque de tension (&lt; 25 %)</span>
                  <span className="text-emerald-300">Zone optimale (25 % – 40 %)</span>
                  <span>Sur-liquidité (&gt; 40 %)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Dossiers collectés : {m1Docs.length}/3 · Calibration : {m1Buffer >= 25 && m1Buffer <= 40 ? 'Optimale ✓' : 'À ajuster'}
                </span>
                <button
                  type="button"
                  disabled={!m1Ready}
                  onClick={() => {
                    completeMission(0, 'Diagnostic Trésorerie');
                    setSave((prev) => ({ ...prev, activeMission: 1 }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold text-xs"
                >
                  Valider Mission 1 <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* MISSION 2: The Risk Investigator */}
          {save.activeMission === 1 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-300">
                Dossier fictif <strong>Atlas Port Logistics</strong> : comparez les écritures comptables au relevé bancaire, cliquez sur la ligne contenant l’anomalie, puis verrouillez les 2 contrôles COSO.
              </p>

              <div className="rounded-xl border border-rosegold/25 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-midnight-900 text-slate-400 font-mono uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Pièce</th>
                      <th className="p-3">Grand Livre (MAD)</th>
                      <th className="p-3">Relevé Bancaire (MAD)</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-midnight-950">
                    {[
                      { id: 'line-1', ref: 'FAC-2026-014 (Maintenance)', gl: '320 000', bank: '320 000' },
                      { id: 'line-2', ref: 'FAC-2026-019 (Fret portuaire)', gl: '540 000', bank: '540 000' },
                      { id: 'line-3', ref: 'VIR-2026-022 (Prestataire externe)', gl: '185 000', bank: '370 000 (Double virement)' },
                    ].map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setM2Tagged(row.id)}
                        className={
                          'cursor-pointer transition ' +
                          (m2Tagged === row.id ? 'bg-amber-500/15 text-amber-200' : 'hover:bg-midnight-900/80')
                        }
                      >
                        <td className="p-3 font-medium">{row.ref}</td>
                        <td className="p-3 font-mono">{row.gl}</td>
                        <td className="p-3 font-mono">{row.bank}</td>
                        <td className="p-3">
                          {m2Tagged === row.id ? (
                            <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5" /> Anomalie marquée
                            </span>
                          ) : (
                            <span className="text-slate-500">Inspecter</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setM2Locks((l) => ({ ...l, dualSign: !l.dualSign }))}
                  className={
                    'rounded-xl border p-3.5 text-left text-xs transition flex items-center justify-between ' +
                    (m2Locks.dualSign ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-rosegold/25 bg-midnight-900/60')
                  }
                >
                  <span>1. Séparation des tâches & double signature &gt; 100k MAD</span>
                  <Lock className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setM2Locks((l) => ({ ...l, auditTrail: !l.auditTrail }))}
                  className={
                    'rounded-xl border p-3.5 text-left text-xs transition flex items-center justify-between ' +
                    (m2Locks.auditTrail ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-rosegold/25 bg-midnight-900/60')
                  }
                >
                  <span>2. Rapprochement bancaire automatisé & piste d’audit</span>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!m2Ready}
                  onClick={() => {
                    completeMission(1, 'Rapport Contrôle Interne');
                    setSave((prev) => ({ ...prev, activeMission: 2 }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold text-xs"
                >
                  Sécuriser & passer à Mission 3 <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* MISSION 3: The Data Scientist */}
          {save.activeMission === 2 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-300">
                Laboratoire de données : cliquez sur les 4 modules du pipeline dans le bon ordre méthodologique pour débloquer la courbe actuarielle interactive.
              </p>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PIPELINE_NODES.map((node) => {
                  const pos = m3Sequence.indexOf(node.id);
                  const selected = pos !== -1;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      disabled={selected}
                      onClick={() => handlePipelineClick(node.id)}
                      className={
                        'rounded-xl border p-4 text-left transition ' +
                        (selected
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                          : 'border-rosegold/25 bg-midnight-900/80 hover:border-champagne/60')
                      }
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <Database className="w-4 h-4 text-dusty" />
                        <span>{selected ? 'Étape ' + (pos + 1) + ' ✓' : 'Connecter'}</span>
                      </div>
                      <p className="mt-2 font-semibold text-xs text-white">{node.label}</p>
                    </button>
                  );
                })}
              </div>

              {m3Error && <p className="text-xs text-rose-300">{m3Error}</p>}

              {m3Ready && (
                <div className="rounded-xl border border-cyan-500/40 bg-midnight-900/80 p-4 space-y-2">
                  <p className="text-xs font-mono text-dusty">VISUALISATION DÉBLOQUÉE — COURBE SINISTRALITÉ VS RÉSERVE</p>
                  <svg viewBox="0 0 420 110" className="w-full h-28">
                    <polyline
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="3"
                      points="10,90 70,74 130,78 190,56 250,48 310,36 400,22"
                    />
                    <polyline
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      points="10,80 70,70 130,64 190,58 250,50 310,44 400,38"
                    />
                  </svg>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!m3Ready}
                  onClick={() => setSave((prev) => ({ ...prev, activeMission: 3 }))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold text-xs"
                >
                  Accéder à la salle de réunion (Mission 4) <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* MISSION 4: The Strategic Decision */}
          {save.activeMission === 3 && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Événement imprévu :</strong> Hausse soudaine des taux directeurs (+150 bps). Mobilisez vos 3 dossiers d’analyse et calibrez la structure financière.
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {['Diagnostic Trésorerie', 'Rapport Contrôle Interne', 'Modèle Prédictif Validé'].map((ev) => {
                  const active = m4Assigned.includes(ev);
                  return (
                    <button
                      key={ev}
                      type="button"
                      onClick={() =>
                        setM4Assigned(active ? m4Assigned.filter((x) => x !== ev) : [...m4Assigned, ev])
                      }
                      className={
                        'rounded-xl border p-3.5 text-left text-xs transition ' +
                        (active ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200' : 'border-rosegold/25 bg-midnight-900/60')
                      }
                    >
                      <p className="font-semibold">{ev}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {active ? 'Intégré à la note du conseil ✓' : 'Cliquer pour intégrer'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid sm:grid-cols-2 gap-4 rounded-xl border border-rosegold/25 bg-midnight-900/60 p-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Part de dette bancaire (cible ≤ 55 %)</span>
                    <span className="font-mono text-dusty">{m4Debt} %</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    value={m4Debt}
                    onChange={(e) => setM4Debt(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Coussin de risque & fonds propres (cible ≥ 15 %)</span>
                    <span className="font-mono text-emerald-300">{m4RiskReserve} %</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={35}
                    value={m4RiskReserve}
                    onChange={(e) => setM4RiskReserve(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!m4Ready}
                  onClick={() => {
                    completeMission(3, 'Décision Stratégique Approuvée');
                    setSave((prev) => ({ ...prev, activeMission: 4 }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 disabled:opacity-40 text-slate-950 font-semibold text-xs"
                >
                  Débloquer Mission 5 — Beyond the Desk <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* MISSION 5: Beyond the Desk (Live Portfolio Projects) */}
          {save.activeMission === 4 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-rosegold/40 bg-gradient-to-br from-burgundy/30 to-slate-900 p-5">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 text-champagne text-xs font-mono uppercase">
                    <Award className="w-4 h-4" />
                    THE DOUAE EXPERIENCE · ARCHIVE EXÉCUTIVE
                  </div>
                  <DrMonogram size={34} animated={true} />
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {LUXURY_REWARDS.map((r) => {
                    const earned = save.completedMissions.includes(r.missionIdx) || r.missionIdx === 4;
                    return (
                      <span
                        key={r.kind}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono border ${
                          earned
                            ? 'border-champagne/50 bg-burgundy/40 text-ivory'
                            : 'border-rosegold/20 bg-midnight-950/50 text-slate-400'
                        }`}
                      >
                        ✦ {r.label[lang]}
                      </span>
                    );
                  })}
                </div>
                <h3 className="font-display font-bold text-xl text-white mt-1">
                  Beyond the Desk — Les Projets Réels de {data.profile.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Les réalisations ci-dessous proviennent directement de la base centrale du portfolio (et se mettent à jour automatiquement depuis DR Admin Studio).
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {publishedProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProject(proj.id);
                    }}
                    className="text-left rounded-xl border border-rosegold/25 bg-midnight-900/80 hover:border-champagne/60 p-4 transition"
                  >
                    <p className="text-[11px] font-mono text-dusty">{proj.organization[lang]} · {proj.period[lang]}</p>
                    <p className="font-semibold text-sm text-white mt-1">{proj.title[lang]}</p>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{proj.tagline[lang]}</p>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDynamicCv();
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-burgundy to-rosegold text-ivory font-semibold text-xs"
                >
                  Consulter le CV Dynamique ATS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('contact');
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-200 text-xs hover:border-champagne/60"
                >
                  Contacter Douae Rahmani
                </button>
              </div>
            </div>
          )}

          {/* Contextual Live Projects Linked to Current Mission */}
          {save.activeMission < 4 && linkedProjectsForMission.length > 0 && (
            <div className="pt-4 border-t border-rosegold/25/80 space-y-2">
              <p className="text-[11px] font-mono uppercase text-slate-500 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-champagne" />
                Projets réels associés à cette mission (synchronisés)
              </p>
              <div className="flex flex-wrap gap-2">
                {linkedProjectsForMission.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProject(p.id);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-rosegold/25 bg-midnight-900 hover:border-champagne/60 text-xs text-slate-200 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-champagne" />
                    {p.title[lang]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ADayWithDouae;
