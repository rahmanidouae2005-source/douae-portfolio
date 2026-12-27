import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { ArcadeDifficulty, ArcadeSettings } from '../../utils/gamification';
import { playAlert, playClick, playSuccess, triggerHaptic } from '../../utils/soundFx';

interface EscapeRoomGameProps {
  lang: Lang;
  settings: ArcadeSettings;
  onExit: () => void;
  onComplete: (result: { score: number; xp: number; won: boolean }) => void;
  onSelectProject: (projectId: string) => void;
}

interface KpiSnapshot {
  step: number;
  label: string;
  cash: number; // MAD
  solvency: number; // %
  risk: number; // 0..100 (lower is better)
  trust: number; // 0..100 (higher is better)
}

type ShockId = 'rates' | 'fx' | 'demand';

interface MacroShock {
  id: ShockId;
  title: { fr: string; en: string };
  desc: { fr: string; en: string };
  optimal: { hedge: number; cash: number; cost: number };
}

const MACRO_SHOCKS: MacroShock[] = [
  {
    id: 'rates',
    title: { fr: 'Hausse brutale des taux (+250 bps)', en: 'Sharp Rate Hike (+250 bps)' },
    desc: {
      fr: 'La dette à taux variable d’Atlas Industries SA s’alourdit immédiatement : le coût financier trimestriel grimpe.',
      en: 'Atlas Industries SA floating-rate debt spikes immediately: quarterly interest expense surges.',
    },
    optimal: { hedge: 50, cash: 30, cost: 20 },
  },
  {
    id: 'fx',
    title: { fr: 'Choc de change EUR/MAD (+8 %)', en: 'EUR/MAD FX Shock (+8%)' },
    desc: {
      fr: 'Les achats d’intrants facturés en euros renchérissent la marge opérationnelle à court terme.',
      en: 'Euro-denominated supplier imports compress near-term operating margins.',
    },
    optimal: { hedge: 55, cash: 25, cost: 20 },
  },
  {
    id: 'demand',
    title: { fr: 'Contraction de la demande (-20 %)', en: 'Demand Contraction (-20%)' },
    desc: {
      fr: 'Les commandes B2B reculent brutalement : il faut protéger la trésorerie et ajuster la structure de coûts.',
      en: 'B2B orders drop sharply: you must protect liquidity and flex the cost structure.',
    },
    optimal: { hedge: 15, cash: 40, cost: 45 },
  },
];

const INITIAL_BY_DIFF: Record<ArcadeDifficulty, Omit<KpiSnapshot, 'step' | 'label'>> = {
  discovery: { cash: 480000, solvency: 44, risk: 58, trust: 60 },
  analyst: { cash: 420000, solvency: 38, risk: 68, trust: 52 },
  expert: { cash: 360000, solvency: 32, risk: 76, trust: 46 },
};

const CONTROL_ITEMS_INITIAL = [
  {
    id: 'archiving',
    rankExpected: 4,
    label: { fr: 'Archivage papier dispersé des anciens devis', en: 'Scattered paper archiving of old quotes' },
  },
  {
    id: 'sod',
    rankExpected: 1,
    label: {
      fr: 'Cumul validation fournisseur + exécution virement par une seule personne',
      en: 'Single person approving vendors AND executing bank wires (no SoD)',
    },
  },
  {
    id: 'erp',
    rankExpected: 3,
    label: { fr: 'Droits administrateurs ERP non revus depuis 18 mois', en: 'ERP admin privileges unreviewed for 18 months' },
  },
  {
    id: 'recon',
    rankExpected: 2,
    label: { fr: 'Absence de rapprochement bancaire indépendant depuis 4 mois', en: 'No independent bank reconciliation for 4 months' },
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function fmtMad(v: number): string {
  return `${Math.round(v).toLocaleString('fr-FR')} MAD`;
}

export const EscapeRoomGame: React.FC<EscapeRoomGameProps> = ({
  lang,
  settings,
  onExit,
  onComplete,
  onSelectProject,
}) => {
  const [phase, setPhase] = useState<'briefing' | 'playing' | 'debrief'>('briefing');
  const [mission, setMission] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState<number>(300);
  const [shockIndex, setShockIndex] = useState<number>(() => Math.floor(Math.random() * MACRO_SHOCKS.length));
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [decisionLog, setDecisionLog] = useState<{ mission: number; summary: string; impact: string }[]>([]);
  const [history, setHistory] = useState<KpiSnapshot[]>([]);

  // Mission 1 state
  const [m1Tab, setM1Tab] = useState<'bilan' | 'flux' | 'echeancier'>('bilan');
  const [m1SelectedLine, setM1SelectedLine] = useState<string | null>(null);
  const [m1Factoring, setM1Factoring] = useState<number>(50);
  const [m1PayablesDays, setM1PayablesDays] = useState<number>(15);
  const [m1FreezeCapex, setM1FreezeCapex] = useState<boolean>(true);

  // Mission 2 state
  const [m2SelectedRow, setM2SelectedRow] = useState<string | null>(null);
  const [m2Diagnosis, setM2Diagnosis] = useState<string | null>(null);

  // Mission 3 state
  const [m3Order, setM3Order] = useState(() => [...CONTROL_ITEMS_INITIAL]);
  const [m3Remediation, setM3Remediation] = useState<string | null>(null);

  // Mission 4 state
  const [m4Hedge, setM4Hedge] = useState<number>(40);
  const [m4Cash, setM4Cash] = useState<number>(35);
  const [m4Cost, setM4Cost] = useState<number>(25);

  // Mission 5 state
  const [m5Package, setM5Package] = useState<'equity' | 'debt' | 'lease' | null>(null);

  // Mission 6 state
  const [m6Commitments, setM6Commitments] = useState<string[]>([]);

  const shock = MACRO_SHOCKS[shockIndex];
  const currentKpi = history[history.length - 1] || {
    step: 0,
    label: 'T0',
    ...INITIAL_BY_DIFF[settings.difficulty],
  };

  // Timer
  useEffect(() => {
    if (phase !== 'playing' || settings.noTimer) return;
    if (secondsLeft <= 0) {
      finishGame(history, decisionLog, true);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, settings.noTimer, secondsLeft]);

  const startMission = () => {
    playClick(settings.soundEnabled);
    triggerHaptic(settings.hapticEnabled, 20);
    const base = INITIAL_BY_DIFF[settings.difficulty];
    setHistory([{ step: 0, label: 'T0', ...base }]);
    setMission(1);
    setSecondsLeft(300);
    setShockIndex(Math.floor(Math.random() * MACRO_SHOCKS.length));
    setHintsUsed(0);
    setHintOpen(false);
    setDecisionLog([]);
    setM1SelectedLine(null);
    setM1Tab('bilan');
    setM1Factoring(50);
    setM1PayablesDays(15);
    setM1FreezeCapex(true);
    setM2SelectedRow(null);
    setM2Diagnosis(null);
    setM3Order([...CONTROL_ITEMS_INITIAL]);
    setM3Remediation(null);
    setM4Hedge(40);
    setM4Cash(35);
    setM4Cost(25);
    setM5Package(null);
    setM6Commitments([]);
    setPhase('playing');
  };

  const pushNextState = (
    nextMission: number,
    delta: { cash: number; solvency: number; risk: number; trust: number },
    summary: string
  ) => {
    const prev = currentKpi;
    const next: KpiSnapshot = {
      step: mission,
      label: `M${mission}`,
      cash: Math.round(prev.cash + delta.cash),
      solvency: clamp(Math.round(prev.solvency + delta.solvency), 5, 95),
      risk: clamp(Math.round(prev.risk + delta.risk), 5, 98),
      trust: clamp(Math.round(prev.trust + delta.trust), 5, 99),
    };
    const nextHist = [...history, next];
    const impactStr = `Cash ${delta.cash >= 0 ? '+' : ''}${fmtMad(delta.cash)} · Solv ${delta.solvency >= 0 ? '+' : ''}${delta.solvency}% · Risque ${delta.risk >= 0 ? '+' : ''}${delta.risk} · Conseil ${delta.trust >= 0 ? '+' : ''}${delta.trust}`;
    const nextLog = [...decisionLog, { mission, summary, impact: impactStr }];
    setHistory(nextHist);
    setDecisionLog(nextLog);
    setHintOpen(false);

    if (delta.risk <= 0 && delta.trust >= 0) {
      playSuccess(settings.soundEnabled);
    } else {
      playAlert(settings.soundEnabled);
    }
    triggerHaptic(settings.hapticEnabled, 18);

    if (next.cash <= 0 || nextMission > 6) {
      finishGame(nextHist, nextLog, false);
    } else {
      setMission(nextMission);
    }
  };

  const computeEnding = (snap: KpiSnapshot, timedOut: boolean) => {
    if (timedOut || snap.cash <= 0 || snap.solvency < 22) {
      return {
        id: 'default',
        won: false,
        title: { fr: 'Défaut de Paiement', en: 'Payment Default' },
        color: 'text-rose-400',
        badge: 'border-rose-500/40 bg-rose-500/10 text-rose-400',
        desc: {
          fr: 'La trésorerie ou la solvabilité a franchi le seuil critique. Le conseil doit ouvrir une procédure de sauvegarde.',
          en: 'Cash or solvency breached critical thresholds. The board must trigger restructuring protection.',
        },
      };
    }
    if (snap.cash >= 520000 && snap.solvency >= 48 && snap.risk <= 42 && snap.trust >= 74) {
      return {
        id: 'exemplary',
        won: true,
        title: { fr: 'Sauvetage Exemplaire', en: 'Exemplary Turnaround' },
        color: 'text-emerald-400',
        badge: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
        desc: {
          fr: 'Liquidité restaurée, contrôle interne fiabilisé, solvabilité renforcée et pleine confiance du conseil d’administration.',
          en: 'Liquidity restored, internal controls hardened, solvency strengthened, and full board confidence earned.',
        },
      };
    }
    if (snap.cash >= 340000 && snap.solvency >= 35 && snap.trust >= 55) {
      return {
        id: 'monitored',
        won: true,
        title: { fr: 'Redressement Sous Surveillance', en: 'Monitored Recovery' },
        color: 'text-cyan-400',
        badge: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400',
        desc: {
          fr: 'L’entreprise évite la faillite et retrouve de l’oxygène, mais le conseil exige un suivi trimestriel serré du BFR et du risque.',
          en: 'The firm avoids bankruptcy and regains runway, but the board mandates tight quarterly cash & risk reviews.',
        },
      };
    }
    return {
      id: 'trusteeship',
      won: false,
      title: { fr: 'Mise sous Tutelle Bancaire', en: 'Bank Covenant Trusteeship' },
      color: 'text-amber-400',
      badge: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
      desc: {
        fr: 'La liquidité survit à court terme mais la solvabilité et la gouvernance restent fragiles : les créanciers prennent la main.',
        en: 'Short-term cash survives, yet solvency and governance remain fragile: lenders assume oversight.',
      },
    };
  };

  const finishGame = (finalHist: KpiSnapshot[], finalLog: typeof decisionLog, timedOut: boolean) => {
    setHistory(finalHist);
    setDecisionLog(finalLog);
    const snap = finalHist[finalHist.length - 1] || currentKpi;
    const ending = computeEnding(snap, timedOut);
    const rawScore = Math.round(
      clamp(
        (snap.cash / 7000) * 0.3 + snap.solvency * 0.6 + (100 - snap.risk) * 0.6 + snap.trust * 0.6 - hintsUsed * 5,
        10,
        100
      )
    );
    const diffMult = settings.difficulty === 'expert' ? 1.3 : settings.difficulty === 'analyst' ? 1.1 : 1;
    const xp = Math.max(40, Math.round(rawScore * 1.4 * diffMult) - hintsUsed * (settings.difficulty === 'discovery' ? 0 : 10));
    setPhase('debrief');
    onComplete({ score: rawScore, xp, won: ending.won });
  };

  // Mission 1 live cash delta preview
  const m1CashPreview = useMemo(() => {
    const factoringCash = Math.round(310000 * (m1Factoring / 100) * 0.92); // 8% factoring fee
    const payablesCash = Math.round(m1PayablesDays * 4500);
    const capexCash = m1FreezeCapex ? 95000 : 0;
    return factoringCash + payablesCash + capexCash - 180000; // upcoming 30-day maturity
  }, [m1Factoring, m1PayablesDays, m1FreezeCapex]);

  const submitMission1 = () => {
    const foundDrain = m1SelectedLine === 'ar-90';
    const cashDelta = m1CashPreview + (foundDrain ? 40000 : -35000);
    const riskDelta = (foundDrain ? -10 : 6) + (m1Factoring > 85 ? 5 : -3) + (m1FreezeCapex ? -3 : 4);
    const trustDelta = (foundDrain ? 10 : -6) + (cashDelta > 60000 ? 6 : -4);
    const solvencyDelta = m1Factoring > 80 ? -2 : 3;
    pushNextState(
      2,
      { cash: cashDelta, solvency: solvencyDelta, risk: riskDelta, trust: trustDelta },
      foundDrain
        ? lang === 'fr'
          ? 'M1 : Créances >90j ciblées + plan BFR activé'
          : 'M1: >90d receivables targeted + working-capital plan'
        : lang === 'fr'
        ? 'M1 : Mauvaise ligne de tension ciblée, BFR partiellement corrigé'
        : 'M1: Suboptimal cash drain targeted, partial BFR relief'
    );
  };

  const submitMission2 = () => {
    const rightRow = m2SelectedRow === 'cap-opex';
    const rightDiag = m2Diagnosis === 'ebitda-inflated';
    const cashDelta = rightRow && rightDiag ? 25000 : -40000;
    const solvencyDelta = rightRow && rightDiag ? 4 : -5;
    const riskDelta = rightRow && rightDiag ? -12 : 9;
    const trustDelta = rightRow && rightDiag ? 12 : -8;
    pushNextState(
      3,
      { cash: cashDelta, solvency: solvencyDelta, risk: riskDelta, trust: trustDelta },
      rightRow && rightDiag
        ? lang === 'fr'
          ? 'M2 : Capitalisation abusive détectée & retraitée'
          : 'M2: Improper opex capitalization detected & restated'
        : lang === 'fr'
        ? 'M2 : Anomalie comptable partiellement identifiée'
        : 'M2: Accounting anomaly only partially identified'
    );
  };

  const moveControlItem = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= m3Order.length) return;
    playClick(settings.soundEnabled);
    const copy = [...m3Order];
    const tmp = copy[index];
    copy[index] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setM3Order(copy);
  };

  const submitMission3 = () => {
    let matches = 0;
    m3Order.forEach((item, idx) => {
      if (item.rankExpected === idx + 1) matches++;
    });
    const goodRem = m3Remediation === 'dual-sign';
    const scoreRatio = (matches / 4) * 0.6 + (goodRem ? 0.4 : 0);
    const cashDelta = scoreRatio >= 0.7 ? 30000 : -30000;
    const riskDelta = scoreRatio >= 0.7 ? -14 : 8;
    const trustDelta = scoreRatio >= 0.7 ? 11 : -7;
    const solvencyDelta = scoreRatio >= 0.7 ? 2 : -2;
    pushNextState(
      4,
      { cash: cashDelta, solvency: solvencyDelta, risk: riskDelta, trust: trustDelta },
      lang === 'fr'
        ? `M3 : Priorisation contrôle interne (${matches}/4) & remédiation COSO`
        : `M3: Internal control triage (${matches}/4) & COSO remediation`
    );
  };

  // Mission 4 normalized sliders
  const m4Total = Math.max(1, m4Hedge + m4Cash + m4Cost);
  const m4Norm = {
    hedge: Math.round((m4Hedge / m4Total) * 100),
    cash: Math.round((m4Cash / m4Total) * 100),
    cost: 100 - Math.round((m4Hedge / m4Total) * 100) - Math.round((m4Cash / m4Total) * 100),
  };
  const m4FitDistance =
    Math.abs(m4Norm.hedge - shock.optimal.hedge) +
    Math.abs(m4Norm.cash - shock.optimal.cash) +
    Math.abs(m4Norm.cost - shock.optimal.cost);
  const m4PreviewRiskDelta = Math.round(-12 + m4FitDistance * 0.22);
  const m4PreviewCashDelta = Math.round(45000 - m4FitDistance * 1200);

  const submitMission4 = () => {
    const trustDelta = m4FitDistance <= 30 ? 9 : m4FitDistance <= 55 ? 2 : -6;
    const solvencyDelta = m4FitDistance <= 35 ? 3 : -3;
    pushNextState(
      5,
      { cash: m4PreviewCashDelta, solvency: solvencyDelta, risk: m4PreviewRiskDelta, trust: trustDelta },
      lang === 'fr'
        ? `M4 : Réponse au choc ${shock.title.fr} (Couv ${m4Norm.hedge}% / Cash ${m4Norm.cash}% / Coûts ${m4Norm.cost}%)`
        : `M4: Response to ${shock.title.en} (Hedge ${m4Norm.hedge}% / Cash ${m4Norm.cash}% / Cost ${m4Norm.cost}%)`
    );
  };

  const FINANCING_PACKAGES = {
    equity: {
      title: { fr: 'Augmentation de capital ciblée (+220 k MAD)', en: 'Targeted Equity Injection (+220k MAD)' },
      wacc: '9.4%',
      dscr: '1.65x',
      delta: { cash: 220000, solvency: 14, risk: -9, trust: 7 },
      note: {
        fr: 'Renforce fortement la solvabilité et rassure les banques, au prix d’une dilution maîtrisée.',
        en: 'Strongly boosts solvency and reassures lenders, with moderate dilution.',
      },
    },
    debt: {
      title: { fr: 'Dette senior restructurée (+260 k MAD à 8,5 %)', en: 'Restructured Senior Debt (+260k MAD @ 8.5%)' },
      wacc: '8.1%',
      dscr: '1.08x',
      delta: { cash: 260000, solvency: -7, risk: 8, trust: -2 },
      note: {
        fr: 'Apport de cash immédiat maximal, mais levier élevé et DSCR tendu.',
        en: 'Maximum immediate cash injection, yet higher leverage and tight DSCR.',
      },
    },
    lease: {
      title: { fr: 'Crédit-bail + cession d’actifs non stratégiques (+185 k MAD)', en: 'Leaseback + Non-Core Asset Sale (+185k MAD)' },
      wacc: '8.6%',
      dscr: '1.42x',
      delta: { cash: 185000, solvency: 8, risk: -6, trust: 9 },
      note: {
        fr: 'Équilibre optimal sans dilution immédiate tout en réduisant l’actif immobilisé oisif.',
        en: 'Balanced non-dilutive liquidity while monetizing idle non-core assets.',
      },
    },
  } as const;

  const submitMission5 = () => {
    if (!m5Package) return;
    const pkg = FINANCING_PACKAGES[m5Package];
    pushNextState(6, pkg.delta, lang === 'fr' ? `M5 : ${pkg.title.fr}` : `M5: ${pkg.title.en}`);
  };

  const BOARD_COMMITMENTS = [
    {
      id: 'weekly-cash',
      good: true,
      label: { fr: 'Reporting hebdomadaire de trésorerie glissante à 13 semaines', en: '13-week rolling weekly cash-flow forecast' },
    },
    {
      id: 'audit-committee',
      good: true,
      label: { fr: 'Comité d’audit mensuel & séparation stricte des tâches ERP', en: 'Monthly audit committee & strict ERP segregation of duties' },
    },
    {
      id: 'dividend-payout',
      good: false,
      label: { fr: 'Maintien d’un dividende exceptionnel pour rassurer le marché', en: 'Maintain a special dividend payout to signal confidence' },
    },
    {
      id: 'covenant-plan',
      good: true,
      label: { fr: 'Covenants bancaires recalibrés + plan d’efficience BFR sur 6 mois', en: 'Recalibrated bank covenants + 6-month working-capital efficiency plan' },
    },
    {
      id: 'aggressive-ma',
      good: false,
      label: { fr: 'Acquisition opportuniste financée par dette court terme', en: 'Opportunistic acquisition funded via short-term debt' },
    },
  ];

  const toggleCommitment = (id: string) => {
    playClick(settings.soundEnabled);
    setM6Commitments((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const submitMission6 = () => {
    const goodCount = m6Commitments.filter((id) => BOARD_COMMITMENTS.find((c) => c.id === id)?.good).length;
    const delta =
      goodCount === 3
        ? { cash: 45000, solvency: 6, risk: -10, trust: 16 }
        : goodCount === 2
        ? { cash: 10000, solvency: 2, risk: -3, trust: 4 }
        : { cash: -65000, solvency: -6, risk: 10, trust: -14 };
    pushNextState(
      7,
      delta,
      lang === 'fr'
        ? `M6 : Plan présenté au Conseil (${goodCount}/3 engagements cohérents)`
        : `M6: Board Turnaround Plan (${goodCount}/3 coherent commitments)`
    );
  };

  const HINTS: Record<number, { fr: string; en: string }> = {
    1: {
      fr: 'Indice : L’onglet Bilan montre 310 000 MAD bloqués en créances clients > 90 jours. L’affacturage partiel + gel CapEx libère vite du cash.',
      en: 'Hint: The Balance Sheet shows 310,000 MAD stuck in >90-day receivables. Partial factoring + CapEx freeze unlocks fast cash.',
    },
    2: {
      fr: 'Indice : Des charges courantes de maintenance/loyer ne peuvent pas être activées en immobilisations — cela gonfle artificiellement l’EBITDA.',
      en: 'Hint: Routine operating maintenance/rent cannot be capitalized as fixed assets — doing so artificially inflates EBITDA.',
    },
    3: {
      fr: 'Indice : L’ordre critique COSO : 1) Cumul validation/paiement (fraude directe), 2) Rapprochement bancaire, 3) Droits ERP, 4) Archivage.',
      en: 'Hint: COSO priority order: 1) No Segregation of Duties (direct fraud), 2) Bank reconciliation, 3) ERP rights, 4) Archiving.',
    },
    4: {
      fr: `Indice : Pour ce choc (${shock.title.fr}), privilégiez ~ ${shock.optimal.hedge}% Couverture, ${shock.optimal.cash}% Cash, ${shock.optimal.cost}% Coûts.`,
      en: `Hint: For this shock (${shock.title.en}), target ~ ${shock.optimal.hedge}% Hedge, ${shock.optimal.cash}% Cash, ${shock.optimal.cost}% Cost.`,
    },
    5: {
      fr: 'Indice : Comparez DSCR (>1,3x) et impact solvabilité : l’augmentation de capital ou le crédit-bail + cession protègent mieux le bilan que la dette senior.',
      en: 'Hint: Compare DSCR (>1.3x) and solvency impact: equity injection or leaseback + asset sale protect the balance sheet far better than senior debt.',
    },
    6: {
      fr: 'Indice : En redressement, le conseil attend visibilité cash (13 semaines), gouvernance/audit et discipline BFR — jamais de dividende exceptionnel ni M&A endettée.',
      en: 'Hint: In turnaround mode, boards expect 13-week cash visibility, audit governance, and BFR discipline — never special dividends or debt-funded M&A.',
    },
  };

  const revealHint = () => {
    if (!hintOpen) {
      setHintsUsed((h) => h + 1);
      setHintOpen(true);
      playClick(settings.soundEnabled);
    }
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderTrajectorySvg = () => {
    const pts = history.length > 0 ? history : [currentKpi];
    const w = 360;
    const h = 110;
    const pad = 18;
    const xStep = pts.length > 1 ? (w - pad * 2) / (pts.length - 1) : 0;
    const cashPath = pts
      .map((p, i) => {
        const x = pad + i * xStep;
        const y = h - pad - clamp(p.cash / 900000, 0, 1) * (h - pad * 2);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    const trustPath = pts
      .map((p, i) => {
        const x = pad + i * xStep;
        const y = h - pad - clamp(p.trust / 100, 0, 1) * (h - pad * 2);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    const riskPath = pts
      .map((p, i) => {
        const x = pad + i * xStep;
        const y = h - pad - clamp(p.risk / 100, 0, 1) * (h - pad * 2);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28 overflow-visible">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="currentColor" strokeOpacity="0.15" />
        <line x1={pad} y1={pad} x2={w - pad} y2={pad} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
        <path d={cashPath} fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
        <path d={trustPath} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
        <path d={riskPath} fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 3" />
        {pts.map((p, i) => {
          const x = pad + i * xStep;
          const y = h - pad - clamp(p.cash / 900000, 0, 1) * (h - pad * 2);
          return <circle key={i} cx={x} cy={y} r="3.5" fill="#06b6d4" />;
        })}
      </svg>
    );
  };

  if (phase === 'briefing') {
    return (
      <div className="rounded-3xl border border-cyan-500/30 bg-slate-950 text-white p-6 md:p-10 space-y-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.18),transparent_55%)]" />
        <div className="relative flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-cyan-300 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? 'Retour à l’Arcade' : 'Back to Arcade'}</span>
          </button>
          <span className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border border-rose-500/40 bg-rose-500/15 text-rose-300">
            {lang === 'fr' ? 'Cas 100 % fictif & pédagogique' : '100% Fictional Pedagogical Case'}
          </span>
        </div>

        <div className="relative max-w-3xl space-y-4">
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-400">
            FINANCIAL ESCAPE ROOM · FLAGSHIP SIMULATION
          </div>
          <h3 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
            MISSION: SURVIVAL — THE LAST 5 MINUTES
          </h3>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            {lang === 'fr'
              ? 'Vous venez d’être nommé(e) Directeur Financier de crise d’Atlas Industries SA (entreprise industrielle fictive). En 6 missions interactives et irréversibles, vous devez endiguer la crise de liquidité, détecter une anomalie comptable, corriger le contrôle interne, absorber un choc de marché, choisir le bon financement et convaincre le Conseil d’Administration.'
              : 'You have just been appointed Crisis CFO of Atlas Industries SA (fictional industrial firm). Across 6 interactive, irreversible missions, halt the liquidity squeeze, detect an accounting anomaly, harden internal controls, absorb a market shock, structure financing, and win over the Board.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { k: lang === 'fr' ? 'Trésorerie initiale' : 'Starting Cash', v: fmtMad(INITIAL_BY_DIFF[settings.difficulty].cash), c: 'text-cyan-300' },
              { k: lang === 'fr' ? 'Solvabilité' : 'Solvency', v: `${INITIAL_BY_DIFF[settings.difficulty].solvency} %`, c: 'text-emerald-300' },
              { k: lang === 'fr' ? 'Indice de Risque' : 'Risk Index', v: `${INITIAL_BY_DIFF[settings.difficulty].risk}/100`, c: 'text-rose-300' },
              { k: lang === 'fr' ? 'Confiance Conseil' : 'Board Trust', v: `${INITIAL_BY_DIFF[settings.difficulty].trust}/100`, c: 'text-amber-300' },
            ].map((item) => (
              <div key={item.k} className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
                <div className="text-[10px] font-mono uppercase text-slate-400">{item.k}</div>
                <div className={`text-base font-mono font-bold mt-1 ${item.c}`}>{item.v}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              type="button"
              data-testid="escape-start-btn"
              onClick={startMission}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition shadow-lg shadow-cyan-500/25"
            >
              <Play className="w-4 h-4" />
              <span>
                {lang === 'fr'
                  ? `Lancer la mission (${settings.noTimer ? 'Sans chrono' : '05:00'})`
                  : `Launch Mission (${settings.noTimer ? 'No Timer' : '05:00'})`}
              </span>
            </button>
            <span className="text-xs text-slate-400 font-mono">
              {lang === 'fr' ? `Mode : ${settings.difficulty.toUpperCase()}` : `Mode: ${settings.difficulty.toUpperCase()}`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'debrief') {
    const ending = computeEnding(currentKpi, !settings.noTimer && secondsLeft <= 0);
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-950 text-white p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-mono border ${ending.badge}`}>
            {ending.won ? (lang === 'fr' ? 'MISSION ACCOMPLIE' : 'MISSION ACCOMPLISHED') : lang === 'fr' ? 'ALERTE CRITIQUE' : 'CRITICAL OUTCOME'}
          </span>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-mono text-slate-400 hover:text-cyan-300"
          >
            {lang === 'fr' ? 'Retour à l’Arcade' : 'Back to Arcade'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className={`text-3xl font-display font-bold ${ending.color}`}>{ending.title[lang]}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{ending.desc[lang]}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
                <div className="text-[10px] font-mono text-slate-400">Cash</div>
                <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">{fmtMad(currentKpi.cash)}</div>
              </div>
              <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
                <div className="text-[10px] font-mono text-slate-400">{lang === 'fr' ? 'Solvabilité' : 'Solvency'}</div>
                <div className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{currentKpi.solvency}%</div>
              </div>
              <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
                <div className="text-[10px] font-mono text-slate-400">{lang === 'fr' ? 'Risque' : 'Risk'}</div>
                <div className="text-sm font-mono font-bold text-rose-300 mt-0.5">{currentKpi.risk}/100</div>
              </div>
              <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
                <div className="text-[10px] font-mono text-slate-400">{lang === 'fr' ? 'Conseil' : 'Board'}</div>
                <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">{currentKpi.trust}/100</div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 space-y-2">
              <div className="text-xs font-mono uppercase text-slate-400">
                {lang === 'fr' ? 'Journal analytique de vos décisions' : 'Analytical Decision Log'}
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {decisionLog.map((d) => (
                  <div key={d.mission} className="text-xs border-l-2 border-cyan-500/50 pl-3 py-0.5">
                    <div className="text-slate-200 font-medium">{d.summary}</div>
                    <div className="text-[11px] font-mono text-slate-400">{d.impact}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/70">
              <div className="text-xs font-mono uppercase text-slate-400 mb-2">
                {lang === 'fr' ? 'Trajectoire KPI (T0 → M6)' : 'KPI Trajectory (T0 → M6)'}
              </div>
              {renderTrajectorySvg()}
              <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400 mt-1">
                <span className="text-cyan-400">— Cash</span>
                <span className="text-emerald-400">— {lang === 'fr' ? 'Conseil' : 'Trust'}</span>
                <span className="text-rose-400">-- {lang === 'fr' ? 'Risque' : 'Risk'}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 space-y-2.5">
              <div className="text-xs font-mono uppercase text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Projets réels de Douae liés' : 'Linked Real Projects by Douae'}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {[
                  { id: 'tmsa', label: 'TMSA — Tanger Med (Financement d’infrastructures)' },
                  { id: 'montage-financier', label: 'Montage Financier & Modélisation WACC/TRI' },
                  { id: 'diagnostic-ocp', label: 'Diagnostic Financier OCP' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className="text-left text-xs px-3 py-2 rounded-lg bg-slate-950/70 hover:bg-slate-900 border border-slate-800 text-slate-200 transition flex items-center justify-between"
                  >
                    <span className="truncate">{p.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={startMission}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Rejouer (nouveau scénario macro)' : 'Replay (New Macro Shock)'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Playing phase
  const isCritical = currentKpi.cash < 200000 || currentKpi.risk >= 75 || currentKpi.solvency < 30;

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950 text-white p-4 sm:p-6 space-y-5">
      {/* Top CFO Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
            title={lang === 'fr' ? 'Quitter la mission' : 'Exit Mission'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
              MISSION {mission}/6 · ATLAS INDUSTRIES SA ({lang === 'fr' ? 'FICTIF' : 'FICTIONAL'})
            </div>
            <div className="text-sm font-semibold text-white">
              {mission === 1 && (lang === 'fr' ? '1. Diagnostiquer la crise de liquidité' : '1. Diagnose Liquidity Crisis')}
              {mission === 2 && (lang === 'fr' ? '2. Détecter l’anomalie financière' : '2. Detect Financial Anomaly')}
              {mission === 3 && (lang === 'fr' ? '3. Corriger le contrôle interne' : '3. Fix Internal Control Failure')}
              {mission === 4 && (lang === 'fr' ? '4. Absorber un choc de marché' : '4. Absorb Market Shock')}
              {mission === 5 && (lang === 'fr' ? '5. Choisir la stratégie de financement' : '5. Choose Financing Strategy')}
              {mission === 6 && (lang === 'fr' ? '6. Plan de redressement au Conseil' : '6. Present Board Turnaround Plan')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={revealHint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-mono hover:bg-amber-500/20 transition"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>
              {lang === 'fr'
                ? settings.difficulty === 'discovery'
                  ? 'Indice gratuit'
                  : 'Indice (-10 XP)'
                : settings.difficulty === 'discovery'
                ? 'Free Hint'
                : 'Hint (-10 XP)'}
            </span>
          </button>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs font-bold ${
              !settings.noTimer && secondsLeft <= 60
                ? 'border-rose-500 bg-rose-500/20 text-rose-300 animate-pulse'
                : 'border-slate-700 bg-slate-900 text-cyan-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{settings.noTimer ? (lang === 'fr' ? 'SANS CHRONO' : 'NO TIMER') : formatClock(secondsLeft)}</span>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {isCritical && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-200 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            {lang === 'fr'
              ? 'ALERTE CFO : Un indicateur critique (trésorerie, solvabilité ou risque) est en zone rouge. Priorisez la résilience financière.'
              : 'CFO ALERT: A critical metric (cash, solvency, or risk) is in the red zone. Prioritize financial resilience.'}
          </span>
        </div>
      )}

      {hintOpen && (
        <div className="px-4 py-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-200 text-xs">
          {HINTS[mission][lang]}
        </div>
      )}

      {/* 4 Live KPIs + Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
            <div className="text-[10px] font-mono uppercase text-slate-400">{lang === 'fr' ? 'Trésorerie' : 'Cash'}</div>
            <div className="text-base font-mono font-bold text-cyan-300 mt-1">{fmtMad(currentKpi.cash)}</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
            <div className="text-[10px] font-mono uppercase text-slate-400">{lang === 'fr' ? 'Solvabilité' : 'Solvency'}</div>
            <div className="text-base font-mono font-bold text-emerald-300 mt-1">{currentKpi.solvency} %</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
            <div className="text-[10px] font-mono uppercase text-slate-400">{lang === 'fr' ? 'Risque' : 'Risk'}</div>
            <div className="text-base font-mono font-bold text-rose-300 mt-1">{currentKpi.risk}/100</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70">
            <div className="text-[10px] font-mono uppercase text-slate-400">{lang === 'fr' ? 'Conseil' : 'Board Trust'}</div>
            <div className="text-base font-mono font-bold text-amber-300 mt-1">{currentKpi.trust}/100</div>
          </div>
        </div>
        <div className="lg:col-span-4 p-2.5 rounded-xl border border-slate-800 bg-slate-900/60">
          {renderTrajectorySvg()}
        </div>
      </div>

      {/* Mission Workspace */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-5">
        {mission === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-slate-300">
                {lang === 'fr'
                  ? 'Étape 1 : Inspectez les documents fictifs, cliquez sur la ligne qui bloque la liquidité, puis calibrez vos 3 leviers BFR.'
                  : 'Step 1: Inspect the fictional statements, click the exact liquidity drain line, then tune your 3 working-capital levers.'}
              </p>
              <div className="flex gap-1.5">
                {(['bilan', 'flux', 'echeancier'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setM1Tab(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase border ${
                      m1Tab === tab ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 text-slate-400'
                    }`}
                  >
                    {tab === 'bilan' ? (lang === 'fr' ? 'Bilan' : 'Balance Sheet') : tab === 'flux' ? (lang === 'fr' ? 'Flux Cash' : 'Cash Flow') : lang === 'fr' ? 'Échéancier' : 'Maturities'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(m1Tab === 'bilan'
                ? [
                    { id: 'ar-90', label: lang === 'fr' ? 'Créances clients > 90 jours' : 'Receivables > 90 days', val: '310 000 MAD' },
                    { id: 'stocks', label: lang === 'fr' ? 'Stocks de sécurité normaux' : 'Normal safety inventory', val: '95 000 MAD' },
                    { id: 'fixed', label: lang === 'fr' ? 'Immobilisations industrielles' : 'Industrial fixed assets', val: '1 420 000 MAD' },
                  ]
                : m1Tab === 'flux'
                ? [
                    { id: 'ar-90', label: lang === 'fr' ? 'Décalage encaissement clients (+48j)' : 'Client collection lag (+48d)', val: '-310 000 MAD' },
                    { id: 'payroll', label: lang === 'fr' ? 'Masse salariale mensuelle' : 'Monthly payroll', val: '-115 000 MAD' },
                    { id: 'energy', label: lang === 'fr' ? 'Énergie & maintenance' : 'Utilities & maintenance', val: '-38 000 MAD' },
                  ]
                : [
                    { id: 'debt-30', label: lang === 'fr' ? 'Échéance crédit court terme (J+25)' : 'Short-term debt due (D+25)', val: '180 000 MAD' },
                    { id: 'ar-90', label: lang === 'fr' ? 'Factures clients en retard critique' : 'Critically overdue client invoices', val: '310 000 MAD' },
                    { id: 'tax-45', label: lang === 'fr' ? 'TVA trimestrielle (J+45)' : 'Quarterly VAT (D+45)', val: '64 000 MAD' },
                  ]
              ).map((row) => (
                <button
                  key={row.id + row.label}
                  type="button"
                  data-testid={`m1-line-${row.id}`}
                  onClick={() => {
                    playClick(settings.soundEnabled);
                    setM1SelectedLine(row.id);
                  }}
                  className={`p-3 rounded-xl border text-left transition ${
                    m1SelectedLine === row.id
                      ? 'border-cyan-400 bg-cyan-500/15'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs text-slate-300">{row.label}</div>
                  <div className="text-sm font-mono font-bold text-white mt-1">{row.val}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-slate-800 bg-slate-950/60">
              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">{lang === 'fr' ? 'Affacturage créances' : 'Receivables Factoring'}</span>
                  <span className="font-mono text-cyan-300">{m1Factoring}%</span>
                </div>
                <input type="range" min={0} max={100} step={10} value={m1Factoring} onChange={(e) => setM1Factoring(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">{lang === 'fr' ? 'Extension fournisseurs' : 'Payables Extension'}</span>
                  <span className="font-mono text-cyan-300">+{m1PayablesDays}j</span>
                </div>
                <input type="range" min={0} max={30} step={5} value={m1PayablesDays} onChange={(e) => setM1PayablesDays(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">{lang === 'fr' ? 'Geler CapEx non critique (+95k)' : 'Freeze non-core CapEx (+95k)'}</span>
                <button
                  type="button"
                  onClick={() => setM1FreezeCapex((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                    m1FreezeCapex ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 text-slate-400'
                  }`}
                >
                  {m1FreezeCapex ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-slate-300">
                {lang === 'fr' ? 'Impact net estimé sur le cash (après échéance 180k) :' : 'Estimated net cash impact (after 180k due):'}{' '}
                <span className={m1CashPreview >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {m1CashPreview >= 0 ? '+' : ''}
                  {fmtMad(m1CashPreview)}
                </span>
              </div>
              <button
                type="button"
                data-testid="escape-submit-m1"
                disabled={!m1SelectedLine}
                onClick={submitMission1}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 disabled:opacity-40 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Valider la décision irréversible' : 'Commit Irreversible Decision'}</span>
              </button>
            </div>
          </div>
        )}

        {mission === 2 && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-300">
              {lang === 'fr'
                ? 'Inspectez cet extrait du Grand Livre & Compte de Résultat (fictif), cliquez sur la ligne comptable anormale puis sélectionnez le bon diagnostic.'
                : 'Inspect this fictional P&L & General Ledger excerpt, click the anomalous accounting line, then select the accurate diagnosis.'}
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">{lang === 'fr' ? 'Compte' : 'Account'}</th>
                    <th className="p-3">{lang === 'fr' ? 'Libellé' : 'Description'}</th>
                    <th className="p-3 text-right">{lang === 'fr' ? 'Montant' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {[
                    { id: 'rev-core', code: '7111', desc: lang === 'fr' ? 'Ventes de produits finis (factures certifiées)' : 'Finished goods sales (verified invoices)', amt: '1 840 000 MAD' },
                    { id: 'cap-opex', code: '2340', desc: lang === 'fr' ? 'Transfert de loyers & maintenance courante en Immobilisations' : 'Reclassification of routine rent & maintenance into Fixed Assets', amt: '185 000 MAD' },
                    { id: 'depr', code: '6193', desc: lang === 'fr' ? 'Dotations aux amortissements linéaires machines' : 'Straight-line machinery depreciation', amt: '74 000 MAD' },
                  ].map((r) => (
                    <tr
                      key={r.id}
                      data-testid={`m2-row-${r.id}`}
                      onClick={() => {
                        playClick(settings.soundEnabled);
                        setM2SelectedRow(r.id);
                      }}
                      className={`cursor-pointer transition ${
                        m2SelectedRow === r.id ? 'bg-cyan-500/20 text-white' : 'hover:bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      <td className="p-3 font-mono text-cyan-300">{r.code}</td>
                      <td className="p-3">{r.desc}</td>
                      <td className="p-3 text-right font-mono">{r.amt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {[
                { id: 'ebitda-inflated', label: lang === 'fr' ? 'Surévaluation artificielle de l’EBITDA et du résultat net' : 'Artificial inflation of EBITDA and net income' },
                { id: 'vat-credit', label: lang === 'fr' ? 'Simple erreur d’arrondi sur la TVA déductible' : 'Minor rounding error on deductible VAT' },
                { id: 'fx-gain', label: lang === 'fr' ? 'Gain de change latent non réalisé' : 'Unrealized foreign exchange gain' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`m2-diag-${opt.id}`}
                  onClick={() => setM2Diagnosis(opt.id)}
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    m2Diagnosis === opt.id ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                data-testid="escape-submit-m2"
                disabled={!m2SelectedRow || !m2Diagnosis}
                onClick={submitMission2}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 disabled:opacity-40 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Retraiter & Continuer' : 'Restate & Continue'}</span>
              </button>
            </div>
          </div>
        )}

        {mission === 3 && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-300">
              {lang === 'fr'
                ? 'Classez ces 4 failles de contrôle interne de la plus critique (#1) à la moins critique (#4), puis choisissez le contrôle correctif prioritaire.'
                : 'Rank these 4 internal-control failures from most critical (#1) to least critical (#4), then select the priority corrective control.'}
            </p>
            <div className="space-y-2">
              {m3Order.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950/70"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="text-xs text-slate-200">{item.label[lang]}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => moveControlItem(idx, -1)} disabled={idx === 0} className="p-1.5 rounded border border-slate-700 disabled:opacity-30 hover:border-cyan-400">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveControlItem(idx, 1)} disabled={idx === m3Order.length - 1} className="p-1.5 rounded border border-slate-700 disabled:opacity-30 hover:border-cyan-400">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {[
                { id: 'dual-sign', label: lang === 'fr' ? 'Instaurer la double validation (4 yeux) + séparation des tâches ERP' : 'Enforce four-eyes dual approval + ERP segregation of duties' },
                { id: 'annual-memo', label: lang === 'fr' ? 'Envoyer un rappel annuel par e-mail sans modifier les accès' : 'Send an annual reminder email without changing system rights' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`m3-rem-${r.id}`}
                  onClick={() => setM3Remediation(r.id)}
                  className={`p-3 rounded-xl border text-left text-xs transition ${
                    m3Remediation === r.id ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                data-testid="escape-submit-m3"
                disabled={!m3Remediation}
                onClick={submitMission3}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 disabled:opacity-40 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Déployer le contrôle' : 'Deploy Control'}</span>
              </button>
            </div>
          </div>
        )}

        {mission === 4 && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 space-y-1">
              <div className="text-[11px] font-mono uppercase text-amber-300">
                {lang === 'fr' ? 'ÉVÉNEMENT MACRO ALÉATOIRE' : 'RANDOM MACRO EVENT'}
              </div>
              <div className="text-base font-bold text-white">{shock.title[lang]}</div>
              <p className="text-xs text-amber-100/90">{shock.desc[lang]}</p>
            </div>

            <p className="text-xs text-slate-300">
              {lang === 'fr'
                ? 'Répartissez votre budget défensif (normalisé automatiquement à 100 %) entre couverture, réserve de cash et plan d’efficience :'
                : 'Allocate your defensive response budget (auto-normalized to 100%) across hedging, cash reserve, and cost efficiency:'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-slate-800 bg-slate-950/60">
              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>{lang === 'fr' ? 'Couverture (taux/FX)' : 'Hedging (Rate/FX)'}</span>
                  <span className="font-mono text-cyan-300">{m4Norm.hedge}%</span>
                </div>
                <input type="range" min={5} max={80} value={m4Hedge} onChange={(e) => setM4Hedge(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>{lang === 'fr' ? 'Réserve cash défensive' : 'Defensive Cash Buffer'}</span>
                  <span className="font-mono text-emerald-300">{m4Norm.cash}%</span>
                </div>
                <input type="range" min={5} max={80} value={m4Cash} onChange={(e) => setM4Cash(Number(e.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>{lang === 'fr' ? 'Plan efficience coûts' : 'Cost Efficiency Plan'}</span>
                  <span className="font-mono text-amber-300">{m4Norm.cost}%</span>
                </div>
                <input type="range" min={5} max={80} value={m4Cost} onChange={(e) => setM4Cost(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-slate-300">
                {lang === 'fr' ? 'Simulation live :' : 'Live simulation:'}{' '}
                <span className="text-cyan-300">Cash {m4PreviewCashDelta >= 0 ? '+' : ''}{fmtMad(m4PreviewCashDelta)}</span> ·{' '}
                <span className="text-rose-300">{lang === 'fr' ? 'Risque' : 'Risk'} {m4PreviewRiskDelta >= 0 ? '+' : ''}{m4PreviewRiskDelta}</span>
              </div>
              <button
                type="button"
                data-testid="escape-submit-m4"
                onClick={submitMission4}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Exécuter la couverture' : 'Execute Market Response'}</span>
              </button>
            </div>
          </div>
        )}

        {mission === 5 && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-300">
              {lang === 'fr'
                ? 'Comparez ces 3 montages financiers structurés (WACC, DSCR, impact solvabilité) et verrouillez votre stratégie de financement :'
                : 'Compare these 3 structured financing packages (WACC, DSCR, solvency impact) and lock in your financing strategy:'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(['equity', 'debt', 'lease'] as const).map((key) => {
                const pkg = FINANCING_PACKAGES[key];
                const active = m5Package === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-testid={`m5-pkg-${key}`}
                    onClick={() => {
                      playClick(settings.soundEnabled);
                      setM5Package(key);
                    }}
                    className={`p-4 rounded-xl border text-left space-y-2.5 transition ${
                      active ? 'border-cyan-400 bg-cyan-500/15' : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-sm font-semibold text-white">{pkg.title[lang]}</div>
                    <div className="flex items-center gap-3 text-[11px] font-mono">
                      <span className="text-cyan-300">WACC {pkg.wacc}</span>
                      <span className="text-emerald-300">DSCR {pkg.dscr}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{pkg.note[lang]}</p>
                    <div className="text-[11px] font-mono text-slate-300 pt-1 border-t border-slate-800">
                      Solv {pkg.delta.solvency >= 0 ? '+' : ''}{pkg.delta.solvency}% · Risque {pkg.delta.risk >= 0 ? '+' : ''}{pkg.delta.risk}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                data-testid="escape-submit-m5"
                disabled={!m5Package}
                onClick={submitMission5}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 disabled:opacity-40 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Signer le financement' : 'Sign Financing Package'}</span>
              </button>
            </div>
          </div>
        )}

        {mission === 6 && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-300">
              {lang === 'fr'
                ? 'Dernière étape devant le Conseil d’Administration : sélectionnez exactement 3 engagements cohérents pour clore votre plan de redressement.'
                : 'Final step before the Board of Directors: select exactly 3 coherent commitments to close your turnaround plan.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BOARD_COMMITMENTS.map((c) => {
                const picked = m6Commitments.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-testid={`m6-commit-${c.id}`}
                    onClick={() => toggleCommitment(c.id)}
                    className={`p-3.5 rounded-xl border text-left text-xs flex items-start gap-2.5 transition ${
                      picked ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${picked ? 'text-cyan-400' : 'text-slate-600'}`} />
                    <span>{c.label[lang]}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-400">
                {m6Commitments.length}/3 {lang === 'fr' ? 'sélectionnés' : 'selected'}
              </span>
              <button
                type="button"
                data-testid="escape-submit-m6"
                disabled={m6Commitments.length !== 3}
                onClick={submitMission6}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 disabled:opacity-40 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Présenter au Conseil & Conclure' : 'Present to Board & Conclude'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EscapeRoomGame;
