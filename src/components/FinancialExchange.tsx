import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  CheckCircle2,
  Compass,
  Eye,
  FileSearch,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Lang } from '../data/types';
import { usePortfolioStore } from '../store/PortfolioStore';
import {
  INITIAL_VIRTUAL_CAPITAL,
  MARKET_SCENARIOS,
  MarketSimulationEngine,
  OrderResult,
  OrderSide,
  OrderType,
  SIMULATED_ASSETS,
  ScenarioId,
  TradingDayScore,
} from '../engines/marketEngine';

interface FinancialExchangeProps {
  lang: Lang;
  onSelectProject?: (projectId: string) => void;
}

type ExchangeMode = 'watch' | 'play' | 'explore';
type DeskId = 'trading' | 'risk' | 'quant' | 'ipo' | 'investigation';

interface InvestigationFinding {
  id: string;
  txRef: string;
  date: string;
  amountMad: string;
  docALabelFr: string;
  docALabelEn: string;
  docBLabelFr: string;
  docBLabelEn: string;
  anomalyFr: string;
  anomalyEn: string;
  riskLevel: 'Élevé' | 'Critique' | 'Modéré';
  correctControl: 'preventive' | 'detective' | 'corrective';
  explanationFr: string;
  explanationEn: string;
}

const INVESTIGATION_CASES: InvestigationFinding[] = [
  {
    id: 'inv-1',
    txRef: 'TX-2026-0418',
    date: '14/03/2026',
    amountMad: '485 000 MAD',
    docALabelFr: 'Bon de commande #BC-884 : 485 000 MAD, signé par un seul opérateur (seuil double signature = 250 000 MAD).',
    docALabelEn: 'Purchase Order #PO-884: 485,000 MAD, signed by a single operator (dual-sign threshold = 250,000 MAD).',
    docBLabelFr: 'Procédure interne P-ACH-03 : tout engagement > 250 000 MAD requiert une double validation (Direction + Contrôle).',
    docBLabelEn: 'Internal Policy P-ACH-03: any commitment > 250,000 MAD requires dual approval (Management + Control).',
    anomalyFr: 'Violation de séparation des tâches & dépassement du seuil de délégation de signature.',
    anomalyEn: 'Segregation of duties breach & signature delegation threshold bypass.',
    riskLevel: 'Critique',
    correctControl: 'preventive',
    explanationFr: 'Un contrôle PRÉVENTIF (blocage ERP automatique au-delà de 250 kMAD sans 2e signature) empêche l’engagement non autorisé avant décaissement.',
    explanationEn: 'A PREVENTIVE control (automatic ERP workflow block above 250k MAD without second sign-off) stops unauthorized commitments before cash leaves.',
  },
  {
    id: 'inv-2',
    txRef: 'TX-2026-0429',
    date: '22/03/2026',
    amountMad: '142 500 MAD',
    docALabelFr: 'Facture fournisseur #F-9912 comptabilisée deux fois sous deux libellés légèrement différents.',
    docALabelEn: 'Vendor invoice #F-9912 booked twice under slightly different reference labels.',
    docBLabelFr: 'Relevé bancaire du 24/03 : deux virements identiques de 142 500 MAD vers le même RIB à 48h d’intervalle.',
    docBLabelEn: 'Bank statement Mar 24: two identical wires of 142,500 MAD to the same IBAN 48h apart.',
    anomalyFr: 'Double paiement fournisseur détectable par rapprochement bancaire et contrôle de doublons.',
    anomalyEn: 'Duplicate vendor payment detectable via bank reconciliation & duplicate-invoice scan.',
    riskLevel: 'Élevé',
    correctControl: 'detective',
    explanationFr: 'Un contrôle DÉTECTIF (rapprochement bancaire hebdomadaire + script Python de détection de doublons montant/RIB/date) identifie rapidement l’anomalie.',
    explanationEn: 'A DETECTIVE control (weekly bank reconciliation + Python duplicate amount/IBAN/date scan) flags the duplicate payment promptly.',
  },
  {
    id: 'inv-3',
    txRef: 'TX-2026-0441',
    date: '29/03/2026',
    amountMad: '96 000 MAD',
    docALabelFr: 'Écart d’inventaire persistant sur un compte de suspens trésorerie ouvert depuis 95 jours.',
    docALabelEn: 'Unreconciled suspense account variance open for 95 days.',
    docBLabelFr: 'Note d’audit interne : aucune écriture de régularisation ni plan d’action documenté.',
    docBLabelEn: 'Internal audit memo: no adjusting entry or documented remediation plan.',
    anomalyFr: 'Absence d’apurement et de plan de remédiation sur compte d’attente ancien.',
    anomalyEn: 'Failure to clear aged suspense account and lack of remediation plan.',
    riskLevel: 'Modéré',
    correctControl: 'corrective',
    explanationFr: 'Un contrôle CORRECTIF (écriture de régularisation validée, apurement sous 15 jours et mise à jour de la procédure de clôture) corrige l’écart et évite sa récurrence.',
    explanationEn: 'A CORRECTIVE control (approved adjusting entry, 15-day clearance SLA, and updated closing procedure) resolves the variance and prevents recurrence.',
  },
];

export const FinancialExchange: React.FC<FinancialExchangeProps> = ({ lang, onSelectProject }) => {
  const { data } = usePortfolioStore();
  const fr = lang === 'fr';

  // Cinematic opening bell state
  const [bellRung, setBellRung] = useState(false);
  const [mode, setMode] = useState<ExchangeMode>('play');
  const [activeDesk, setActiveDesk] = useState<DeskId>('trading');

  // Simulation engine instance
  const [scenarioId, setScenarioId] = useState<ScenarioId>('bull');
  const [seed, setSeed] = useState<number>(20261126);
  const engineRef = useRef<MarketSimulationEngine>(
    new MarketSimulationEngine({ seed: 20261126, scenarioId: 'bull' })
  );
  const [tick, setTick] = useState(0);

  // Order ticket state
  const [selectedSymbol, setSelectedSymbol] = useState<string>('DRBK');
  const [orderSide, setOrderSide] = useState<OrderSide>('buy');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [orderQty, setOrderQty] = useState<number>(20);
  const [limitPrice, setLimitPrice] = useState<string>('480');
  const [lastOrderFeedback, setLastOrderFeedback] = useState<OrderResult | null>(null);
  const [closingReport, setClosingReport] = useState<TradingDayScore | null>(null);

  // Watch mode auto-tour timer
  const [watchStep, setWatchStep] = useState(0);

  // Investigation room answers
  const [selectedControls, setSelectedControls] = useState<Record<string, 'preventive' | 'detective' | 'corrective'>>({});
  const [investigationSubmitted, setInvestigationSubmitted] = useState(false);

  const resetSimulation = (nextScenario: ScenarioId = scenarioId, nextSeed: number = seed) => {
    engineRef.current = new MarketSimulationEngine({
      seed: nextSeed,
      scenarioId: nextScenario,
      initialCapital: INITIAL_VIRTUAL_CAPITAL,
    });
    setScenarioId(nextScenario);
    setSeed(nextSeed);
    setClosingReport(null);
    setLastOrderFeedback(null);
    const firstBook = engineRef.current.getBook(selectedSymbol);
    if (firstBook) setLimitPrice(String(firstBook.lastPrice));
    setTick((t) => t + 1);
  };

  // Ring the opening bell: light up floor and advance 1 opening print
  const handleRingBell = () => {
    if (!bellRung) {
      setBellRung(true);
      engineRef.current.advanceStep();
      setTick((t) => t + 1);
    }
  };

  // Watch mode automated tour (respects reduced motion cleanly by stepping gently every 3.2s)
  useEffect(() => {
    if (!bellRung || mode !== 'watch') return;
    const desks: DeskId[] = ['trading', 'risk', 'quant', 'ipo'];
    const id = window.setInterval(() => {
      setWatchStep((prev) => {
        const next = (prev + 1) % desks.length;
        setActiveDesk(desks[next]);
        return next;
      });
      if (engineRef.current.getStep() < engineRef.current.scenario.totalSteps) {
        engineRef.current.advanceStep();
        setTick((t) => t + 1);
      }
    }, 3200);
    return () => window.clearInterval(id);
  }, [bellRung, mode]);

  const eng = engineRef.current;
  const snapshot = useMemo(() => eng.getPortfolioSnapshot(), [tick, eng]);
  const selectedBook = useMemo(() => eng.getBook(selectedSymbol)!, [tick, eng, selectedSymbol]);
  const selectedHistory = useMemo(() => eng.getPriceHistory(selectedSymbol), [tick, eng, selectedSymbol]);
  const positions = useMemo(() => eng.getPositions(), [tick, eng]);
  const trades = useMemo(() => eng.getTrades(), [tick, eng]);
  const triggeredEvents = useMemo(() => eng.getTriggeredEvents(), [tick, eng]);
  const equityHistory = useMemo(() => eng.getEquityHistory(), [tick, eng]);
  const currentStep = eng.getStep();
  const totalSteps = eng.scenario.totalSteps;
  const sessionEnded = currentStep >= totalSteps;

  const assetRows = useMemo(() => {
    return SIMULATED_ASSETS.map((a) => {
      const h = eng.getPriceHistory(a.symbol);
      const last = h[h.length - 1] ?? a.basePrice;
      const prev = h.length > 1 ? h[h.length - 2] : a.basePrice;
      const chgPct = prev > 0 ? ((last - prev) / prev) * 100 : 0;
      return { ...a, last, chgPct };
    });
  }, [tick, eng]);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bellRung) setBellRung(true);
    const parsedLimit = Number(limitPrice);
    const res = eng.placeOrder({
      symbol: selectedSymbol,
      side: orderSide,
      type: orderType,
      quantity: Number(orderQty),
      limitPrice: orderType === 'limit' ? parsedLimit : undefined,
    });
    setLastOrderFeedback(res);
    setTick((t) => t + 1);
  };

  const handleNextSession = () => {
    if (!bellRung) setBellRung(true);
    if (eng.getStep() < eng.scenario.totalSteps) {
      eng.advanceStep();
      const b = eng.getBook(selectedSymbol);
      if (b) setLimitPrice(String(b.lastPrice));
      setTick((t) => t + 1);
      if (eng.getStep() >= eng.scenario.totalSteps) {
        setClosingReport(eng.computeTradingDayScore());
      }
    } else {
      setClosingReport(eng.computeTradingDayScore());
    }
  };

  // Price polyline for selected asset
  const priceChartPoints = useMemo(() => {
    const vals = selectedHistory;
    if (vals.length < 2) return '0,45 280,45';
    const min = Math.min(...vals) * 0.995;
    const max = Math.max(...vals) * 1.005;
    const range = Math.max(0.01, max - min);
    return vals
      .map((v, i) => {
        const x = (i / (vals.length - 1)) * 280;
        const y = 78 - ((v - min) / range) * 68;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [selectedHistory]);

  // Real projects from PortfolioStore for dynamic professional screens (no duplication!)
  const riskAndAuditProjects = useMemo(
    () => data.projects.filter((p) => p.status !== 'draft').slice(0, 4),
    [data.projects]
  );

  const investigationScore = useMemo(() => {
    return INVESTIGATION_CASES.reduce(
      (acc, c) => acc + (selectedControls[c.id] === c.correctControl ? 1 : 0),
      0
    );
  }, [selectedControls]);

  const watchCaption = [
    fr
      ? 'Zone Trading : carnet d’ordres simplifié, exécution prix-temps et suivi de liquidité.'
      : 'Trading Zone: simplified limit order book, price-time priority, and liquidity tracking.',
    fr
      ? 'Desk Risques : suivi du drawdown, exposition sectorielle HHI et alertes de régime.'
      : 'Risk Desk: drawdown monitoring, HHI sector exposure, and volatility regime alerts.',
    fr
      ? 'Recherche Quantitative : modèles synchronisés avec les projets et outils du portfolio.'
      : 'Quant Research: models synced directly with the portfolio projects and tools.',
    fr
      ? 'Espace IPO : valorisation, souscription et étude d’événement Cash Plus.'
      : 'IPO Space: valuation, subscription, and Cash Plus event study.',
  ][watchStep % 4];

  return (
    <section
      id="exchange"
      data-testid="financial-exchange-section"
      aria-labelledby="exchange-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 border-b border-champagne/30 dark:border-midnight-800"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-burgundy dark:text-champagne">
              {fr
                ? 'DR SPATIAL EXCHANGE · DESIGNED TO INSPIRE'
                : 'DR SPATIAL EXCHANGE · DESIGNED TO INSPIRE'}
            </p>
            <h2 id="exchange-heading" className="dr-section-title mt-1">
              {fr ? (
                <>
                  Parquet financier <em>interactif</em>
                </>
              ) : (
                <>
                  Interactive <em>Financial Floor</em>
                </>
              )}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink/75 dark:text-pearl/80">
              {fr
                ? 'Place boursière virtuelle pédagogique en point-and-click : sonnez la cloche d’ouverture, pilotez un portefeuille de 100 000 MAD virtuels à travers 7 scénarios économiques, ou auditez un dossier de contrôle interne.'
                : 'Point-and-click pedagogical virtual exchange: ring the opening bell, manage a 100,000 virtual MAD portfolio across 7 economic scenarios, or audit an internal control case file.'}
            </p>
          </div>

          {/* 3 Experience Modes */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Modes de la bourse">
            {[
              { id: 'watch' as ExchangeMode, icon: Eye, label: 'WATCH THE MARKET' },
              { id: 'play' as ExchangeMode, icon: Play, label: 'PLAY THE MARKET' },
              { id: 'explore' as ExchangeMode, icon: Compass, label: 'EXPLORE THE MARKET' },
            ].map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`exchange-mode-${m.id}`}
                  onClick={() => {
                    setMode(m.id);
                    if (m.id === 'watch' && !bellRung) handleRingBell();
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono tracking-wider transition border ${
                    active
                      ? 'bg-burgundy text-ivory border-burgundy dark:bg-sigpink dark:text-midnight-950 dark:border-sigpink'
                      : 'bg-white/80 dark:bg-midnight-900/70 text-ink dark:text-pearl border-champagne/40 dark:border-midnight-700 hover:border-burgundy/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pedagogical Disclaimer Banner */}
        <div className="flex items-start gap-2.5 px-4 py-2.5 rounded-xl bg-pearl/70 dark:bg-midnight-900/70 border border-champagne/40 dark:border-midnight-700 text-xs text-ink/80 dark:text-pearl/80">
          <ShieldCheck className="w-4 h-4 text-burgundy dark:text-champagne shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {fr
              ? 'Simulation 100 % pédagogique · Actifs fictifs · Capital virtuel (MAD) · Aucune connexion courtier réel, aucune affiliation à une bourse réglementée.'
              : '100% pedagogical simulation · Fictitious assets · Virtual capital (MAD) · No real broker, no regulated exchange affiliation.'}
          </span>
        </div>

        {/* Panoramic Trading Floor Stage (Interactive Point-and-Click, Desktop & Mobile) */}
        <div
          data-testid="exchange-floor-stage"
          className={`relative rounded-2xl border overflow-hidden transition-all duration-500 ${
            bellRung
              ? 'border-champagne/60 dr-spatial-stage text-ivory'
              : 'border-champagne/35 dr-spatial-stage text-ivory/90'
          }`}
        >
          {/* Panoramic Top Market Ticker */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-champagne/20 bg-black/25">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  bellRung ? 'bg-emerald-400' : 'bg-amber-300'
                }`}
                aria-hidden="true"
              />
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-champagne">
                {bellRung
                  ? fr
                    ? `SÉANCE OUVERTE · ÉTAPE ${currentStep}/${totalSteps} · RÉGIME ${eng.getRegime().toUpperCase()}`
                    : `MARKET OPEN · STEP ${currentStep}/${totalSteps} · REGIME ${eng.getRegime().toUpperCase()}`
                  : fr
                    ? 'PRÉ-OUVERTURE · EN ATTENTE DE LA CLOCHE'
                    : 'PRE-OPEN · AWAITING OPENING BELL'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {assetRows.map((a) => {
                const up = a.chgPct >= 0;
                return (
                  <button
                    key={a.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedSymbol(a.symbol);
                      setLimitPrice(String(a.last));
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition ${
                      selectedSymbol === a.symbol
                        ? 'border-champagne bg-champagne/15 text-ivory'
                        : 'border-white/10 bg-white/5 text-pearl/80 hover:border-champagne/40'
                    }`}
                  >
                    <span className="font-semibold">{a.symbol}</span>{' '}
                    <span>{a.last.toFixed(1)}</span>{' '}
                    <span className={up ? 'text-emerald-400' : 'text-rose-400'}>
                      {up ? '+' : ''}
                      {a.chgPct.toFixed(2)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floor Architectural Visual + Opening Bell + Clickable Desks */}
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Left: Panoramic Floor Visual & Bell */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-champagne/25 bg-black/25 p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-ballet">
                    {fr ? 'Écrans panoramiques · Sync PortfolioStore' : 'Panoramic Screens · PortfolioStore Sync'}
                  </span>
                  <span className="text-[11px] font-mono text-champagne">
                    {data.projects.filter((p) => p.status !== 'draft').length} {fr ? 'projets' : 'projects'} ·{' '}
                    {data.certifications.length} certs
                  </span>
                </div>

                {/* Live Mini Floor SVG Diagram */}
                <svg
                  viewBox="0 0 360 130"
                  className="w-full h-auto rounded-lg bg-[#160812]/80 border border-champagne/15"
                  role="img"
                  aria-label={
                    fr
                      ? 'Plan panoramique interactif du parquet DR Financial Exchange'
                      : 'Interactive panoramic floor map of DR Financial Exchange'
                  }
                >
                  {/* Panoramic curved screen */}
                  <path
                    d="M20 26 Q180 8 340 26 L340 52 Q180 34 20 52 Z"
                    fill={bellRung ? 'rgba(245,194,215,0.16)' : 'rgba(255,255,255,0.05)'}
                    stroke={bellRung ? '#E8C99B' : 'rgba(232,201,155,0.35)'}
                    strokeWidth="1.2"
                  />
                  {/* Live mini sparkline on screen */}
                  <polyline
                    fill="none"
                    stroke={bellRung ? '#34D399' : '#E8C99B'}
                    strokeWidth="1.6"
                    points="35,40 70,35 105,38 140,28 175,31 210,24 245,27 280,22 320,29"
                    opacity={bellRung ? 0.95 : 0.4}
                  />
                  {/* 4 Interactive Desk Zones on the Floor */}
                  {[
                    { id: 'trading' as DeskId, x: 24, label: 'TRADING' },
                    { id: 'risk' as DeskId, x: 106, label: 'RISK' },
                    { id: 'quant' as DeskId, x: 188, label: 'QUANT' },
                    { id: 'ipo' as DeskId, x: 270, label: 'IPO' },
                  ].map((desk) => {
                    const isAct = activeDesk === desk.id;
                    return (
                      <g
                        key={desk.id}
                        onClick={() => {
                          if (!bellRung) handleRingBell();
                          setActiveDesk(desk.id);
                        }}
                        className="cursor-pointer"
                      >
                        <rect
                          x={desk.x}
                          y={68}
                          width={68}
                          height={44}
                          rx={8}
                          fill={isAct ? 'rgba(214,69,129,0.38)' : 'rgba(255,255,255,0.06)'}
                          stroke={isAct ? '#E8C99B' : 'rgba(245,194,215,0.3)'}
                          strokeWidth={isAct ? 1.8 : 1}
                        />
                        <text
                          x={desk.x + 34}
                          y={94}
                          textAnchor="middle"
                          fill="#FFF8F4"
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="600"
                        >
                          {desk.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {mode === 'watch' && (
                  <p className="mt-3 text-xs text-champagne font-mono">
                    {watchCaption}
                  </p>
                )}
              </div>

              {/* Ceremonial Opening Bell CTA */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="exchange-opening-bell"
                  onClick={handleRingBell}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition ${
                    bellRung
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-champagne text-[#230E1D] hover:bg-ballet shadow-md'
                  }`}
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {bellRung
                    ? fr
                      ? 'Cloche sonnée · Marché actif'
                      : 'Bell rung · Market live'
                    : fr
                      ? 'Sonner la cloche d’ouverture'
                      : 'Ring the Opening Bell'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('explore');
                    setActiveDesk('investigation');
                  }}
                  data-testid="open-investigation-room"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs border border-champagne/40 text-ivory hover:bg-white/10 transition"
                >
                  <FileSearch className="w-3.5 h-3.5 text-champagne" aria-hidden="true" />
                  {fr ? 'Salle d’enquête (Contrôle interne)' : 'Investigation Room (Internal Control)'}
                </button>
              </div>
            </div>

            {/* Right: Portfolio KPIs & Desk Selector */}
            <div className="lg:col-span-7 space-y-4">
              {/* Desk Quick Switcher (Point & Click) */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'trading' as DeskId, labelFr: 'Zone Trading', labelEn: 'Trading Zone', icon: TrendingUp },
                  { id: 'risk' as DeskId, labelFr: 'Desk Risques', labelEn: 'Risk Desk', icon: ShieldAlert },
                  { id: 'quant' as DeskId, labelFr: 'Recherche Quant', labelEn: 'Quant Research', icon: BarChart3 },
                  { id: 'ipo' as DeskId, labelFr: 'Espace IPO', labelEn: 'IPO Space', icon: Activity },
                  { id: 'investigation' as DeskId, labelFr: 'Contrôle Interne', labelEn: 'Investigation Room', icon: FileSearch },
                ].map((d) => {
                  const Icon = d.icon;
                  const active = activeDesk === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      data-testid={`desk-btn-${d.id}`}
                      onClick={() => {
                        if (!bellRung) handleRingBell();
                        setActiveDesk(d.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        active
                          ? 'bg-sigpink text-midnight-950 border-sigpink font-semibold'
                          : 'bg-white/5 text-ivory/85 border-white/15 hover:border-champagne/50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {fr ? d.labelFr : d.labelEn}
                    </button>
                  );
                })}
              </div>

              {/* Real-Time Portfolio Valuation Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono uppercase text-ballet/80">
                    {fr ? 'Valorisation totale' : 'Total Equity'}
                  </div>
                  <div className="text-base font-mono font-semibold text-ivory tabular-nums mt-0.5">
                    {snapshot.totalEquity.toLocaleString('fr-FR')} MAD
                  </div>
                  <div
                    className={`text-[11px] font-mono tabular-nums ${
                      snapshot.returnPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {snapshot.returnPct >= 0 ? '+' : ''}
                    {snapshot.returnPct.toFixed(2)}%
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono uppercase text-ballet/80">
                    {fr ? 'Liquidités (Cash)' : 'Available Cash'}
                  </div>
                  <div className="text-base font-mono font-semibold text-ivory tabular-nums mt-0.5">
                    {snapshot.cash.toLocaleString('fr-FR')} MAD
                  </div>
                  <div className="text-[11px] font-mono text-champagne/80 tabular-nums">
                    {fr ? 'Frais' : 'Fees'}: {snapshot.totalFees.toFixed(1)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono uppercase text-ballet/80">
                    {fr ? 'P&L Latent / Réalisé' : 'Unrealized / Realized'}
                  </div>
                  <div
                    className={`text-sm font-mono font-semibold tabular-nums mt-0.5 ${
                      snapshot.unrealizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {snapshot.unrealizedPnl >= 0 ? '+' : ''}
                    {snapshot.unrealizedPnl.toFixed(0)} MAD
                  </div>
                  <div className="text-[11px] font-mono text-pearl/75 tabular-nums">
                    Real: {snapshot.realizedPnl >= 0 ? '+' : ''}
                    {snapshot.realizedPnl.toFixed(0)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono uppercase text-ballet/80">
                    {fr ? 'Drawdown / Diversif.' : 'Drawdown / Diversif.'}
                  </div>
                  <div className="text-base font-mono font-semibold text-ivory tabular-nums mt-0.5">
                    -{eng.getMaxDrawdownPct().toFixed(2)}%
                  </div>
                  <div className="text-[11px] font-mono text-champagne/80 tabular-nums">
                    {snapshot.diversifiedCount} {fr ? 'lignes' : 'lines'} · HHI {snapshot.hhi.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Scenario Controls & Session Stepper */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="exchange-scenario" className="text-[11px] font-mono text-champagne">
                    {fr ? 'Scénario :' : 'Scenario:'}
                  </label>
                  <select
                    id="exchange-scenario"
                    data-testid="exchange-scenario-select"
                    value={scenarioId}
                    onChange={(e) => resetSimulation(e.target.value as ScenarioId, seed)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1A0B16] border border-champagne/35 text-xs text-ivory"
                  >
                    {MARKET_SCENARIOS.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {fr ? sc.nameFr : sc.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="exchange-next-step"
                    onClick={handleNextSession}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-burgundy hover:bg-burgundy/80 border border-champagne/40 text-xs font-semibold text-ivory transition"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    {sessionEnded
                      ? fr
                        ? 'Afficher le rapport final'
                        : 'Show Closing Report'
                      : fr
                        ? `Séance suivante (${currentStep}/${totalSteps})`
                        : `Next Session (${currentStep}/${totalSteps})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetSimulation(scenarioId, seed + 1)}
                    aria-label={fr ? 'Réinitialiser la simulation' : 'Reset simulation'}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-ivory border border-white/15"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            ACTIVE WORKSPACE: TRADING DAY vs INVESTIGATION ROOM vs DESKS
           ============================================================ */}
        {activeDesk === 'investigation' ? (
          <div
            data-testid="investigation-room-panel"
            className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-burgundy dark:text-champagne">
                  {fr ? 'FINANCIAL INVESTIGATION ROOM · CONTRÔLE INTERNE' : 'FINANCIAL INVESTIGATION ROOM · INTERNAL CONTROL'}
                </p>
                <h3 className="text-xl font-display font-medium text-ink dark:text-ivory mt-0.5">
                  {fr
                    ? 'Dossier d’audit fictif : anomalies, preuves & contrôles'
                    : 'Fictitious Audit File: Anomalies, Evidence & Controls'}
                </h3>
              </div>
              {riskAndAuditProjects[0] && onSelectProject && (
                <button
                  type="button"
                  onClick={() => onSelectProject(riskAndAuditProjects[0].id)}
                  className="text-xs font-mono underline text-burgundy dark:text-champagne"
                >
                  {fr
                    ? `Voir projet réel lié : ${riskAndAuditProjects[0].title}`
                    : `Linked real project: ${riskAndAuditProjects[0].title}`}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {INVESTIGATION_CASES.map((item) => {
                const chosen = selectedControls[item.id];
                const isCorrect = chosen === item.correctControl;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-champagne/35 dark:border-midnight-700 bg-pearl/40 dark:bg-midnight-950/60 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-burgundy dark:text-champagne font-semibold">
                          {item.txRef} · {item.date}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
                          {item.riskLevel}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-ink dark:text-ivory">{item.amountMad}</div>
                      <div className="text-xs space-y-1.5 text-ink/80 dark:text-pearl/80">
                        <p>
                          <strong>Doc A :</strong> {fr ? item.docALabelFr : item.docALabelEn}
                        </p>
                        <p>
                          <strong>Doc B :</strong> {fr ? item.docBLabelFr : item.docBLabelEn}
                        </p>
                        <p className="text-burgundy dark:text-ballet font-medium">
                          {fr ? item.anomalyFr : item.anomalyEn}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-champagne/25 dark:border-midnight-800">
                      <div className="text-[11px] font-mono text-ink/70 dark:text-pearl/70">
                        {fr ? 'Contrôle prioritaire à recommander :' : 'Recommended primary control:'}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'preventive', fr: 'Préventif', en: 'Preventive' },
                            { id: 'detective', fr: 'Détectif', en: 'Detective' },
                            { id: 'corrective', fr: 'Correctif', en: 'Corrective' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedControls((prev) => ({ ...prev, [item.id]: opt.id }))
                            }
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition ${
                              chosen === opt.id
                                ? 'bg-burgundy text-ivory border-burgundy dark:bg-sigpink dark:text-midnight-950'
                                : 'bg-white dark:bg-midnight-900 border-champagne/40 dark:border-midnight-700 text-ink dark:text-pearl'
                            }`}
                          >
                            {fr ? opt.fr : opt.en}
                          </button>
                        ))}
                      </div>

                      {investigationSubmitted && (
                        <div
                          className={`p-2.5 rounded-lg text-xs border ${
                            isCorrect
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                              : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                          }`}
                        >
                          {fr ? item.explanationFr : item.explanationEn}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                data-testid="submit-investigation-btn"
                onClick={() => setInvestigationSubmitted(true)}
                className="px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs font-semibold hover:bg-burgundy/90 transition"
              >
                {fr ? 'Valider la matrice de contrôle' : 'Validate Control Matrix'}
              </button>
              {investigationSubmitted && (
                <div className="text-sm font-mono text-burgundy dark:text-champagne">
                  {fr
                    ? `Correction pédagogique : ${investigationScore} / ${INVESTIGATION_CASES.length} contrôles justes`
                    : `Pedagogical Score: ${investigationScore} / ${INVESTIGATION_CASES.length} correct controls`}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7 cols: Asset Chart + Order Book + Event Feed */}
            <div className="lg:col-span-7 space-y-5">
              {/* Price Chart & Asset Info */}
              <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-mono font-bold text-burgundy dark:text-champagne">
                        {selectedSymbol}
                      </span>
                      <span className="text-xs text-ink/70 dark:text-pearl/75">
                        {fr
                          ? SIMULATED_ASSETS.find((a) => a.symbol === selectedSymbol)?.nameFr
                          : SIMULATED_ASSETS.find((a) => a.symbol === selectedSymbol)?.nameEn}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-ink/60 dark:text-pearl/60">
                      {fr ? 'Dernier cours simulé' : 'Last simulated print'}:{' '}
                      <strong>{selectedBook.lastPrice.toFixed(2)} MAD</strong> · Spread:{' '}
                      {selectedBook.spread.toFixed(2)} MAD ({selectedBook.spreadBps} bps)
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-pearl dark:bg-midnight-800 text-burgundy dark:text-champagne border border-champagne/30">
                    {fr ? 'Graine' : 'Seed'} #{seed}
                  </span>
                </div>

                {/* v17 — OHLC Candlestick Chart (computed from simulated series) */}
                <svg
                  viewBox="0 0 280 96"
                  className="w-full h-36 rounded-xl bg-pearl/50 dark:bg-midnight-950/70 border border-champagne/25 dark:border-midnight-800"
                  role="img"
                  aria-label={`${fr ? 'Graphique en chandeliers simulé' : 'Simulated candlestick chart'} ${selectedSymbol}`}
                >
                  <line x1="0" y1="24" x2="280" y2="24" stroke="currentColor" strokeOpacity="0.08" />
                  <line x1="0" y1="48" x2="280" y2="48" stroke="currentColor" strokeOpacity="0.08" />
                  <line x1="0" y1="72" x2="280" y2="72" stroke="currentColor" strokeOpacity="0.08" />
                  <polyline
                    fill="none"
                    stroke="#B76E91"
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                    strokeLinejoin="round"
                    points={priceChartPoints}
                  />
                  {(() => {
                    const vals = selectedHistory;
                    if (vals.length < 2) return null;
                    const min = Math.min(...vals) * 0.992;
                    const max = Math.max(...vals) * 1.008;
                    const range = Math.max(0.01, max - min);
                    const yOf = (v: number) => 84 - ((v - min) / range) * 72;
                    const count = Math.min(12, vals.length - 1);
                    const start = vals.length - 1 - count;
                    const slotW = 256 / Math.max(1, count);
                    return Array.from({ length: count }, (_, idx) => {
                      const open = vals[start + idx];
                      const close = vals[start + idx + 1];
                      const up = close >= open;
                      const spreadPad = Math.max(0.35, Math.abs(close - open) * 0.35);
                      const high = Math.max(open, close) + spreadPad;
                      const low = Math.min(open, close) - spreadPad;
                      const cx = 14 + idx * slotW + slotW / 2;
                      const bodyTop = yOf(Math.max(open, close));
                      const bodyBot = yOf(Math.min(open, close));
                      const bodyH = Math.max(2.5, bodyBot - bodyTop);
                      const color = up ? '#10B981' : '#E11D48';
                      return (
                        <g key={idx}>
                          <line x1={cx} x2={cx} y1={yOf(high)} y2={yOf(low)} stroke={color} strokeWidth="1.2" />
                          <rect
                            x={cx - Math.min(7, slotW * 0.32)}
                            y={bodyTop}
                            width={Math.min(14, slotW * 0.64)}
                            height={bodyH}
                            rx={1.5}
                            fill={color}
                          />
                        </g>
                      );
                    });
                  })()}
                </svg>

                {/* v17 — Interactive Sector Market Heatmap (sized by cap, coloured by session perf) */}
                <div className="mt-4" data-testid="exchange-market-heatmap">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase text-ink/65 dark:text-pearl/65 mb-2">
                    <span>{fr ? 'Heatmap sectorielle (taille = cap. fictive · couleur = perf.)' : 'Sector Heatmap (size = fictitious cap · colour = perf.)'}</span>
                    <span>{fr ? 'Cliquer pour sélectionner' : 'Click to inspect'}</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {assetRows.map((a) => {
                      const up = a.chgPct >= 0;
                      const intensity = Math.min(0.38, 0.12 + Math.abs(a.chgPct) * 0.06);
                      const active = selectedSymbol === a.symbol;
                      return (
                        <button
                          key={a.symbol}
                          type="button"
                          onClick={() => {
                            setSelectedSymbol(a.symbol);
                            setLimitPrice(String(a.last));
                          }}
                          style={{
                            backgroundColor: up
                              ? `rgba(16, 185, 129, ${intensity})`
                              : `rgba(225, 29, 72, ${intensity})`,
                          }}
                          className={`p-2 rounded-lg text-left border transition ${
                            active ? 'border-burgundy dark:border-champagne ring-1 ring-burgundy/40' : 'border-champagne/25'
                          }`}
                        >
                          <div className="text-[11px] font-mono font-bold text-ink dark:text-ivory">{a.symbol}</div>
                          <div className="text-[9px] text-ink/70 dark:text-pearl/70 truncate">{a.sector}</div>
                          <div className={`text-[10px] font-mono font-semibold mt-0.5 ${up ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'}`}>
                            {up ? '+' : ''}{a.chgPct.toFixed(2)}%
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Simplified Limit Order Book */}
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <div className="flex justify-between text-[10px] uppercase text-emerald-700 dark:text-emerald-400 pb-1 border-b border-champagne/25">
                      <span>{fr ? 'Achat (Bid)' : 'Bid Price'}</span>
                      <span>{fr ? 'Qté' : 'Qty'}</span>
                    </div>
                    {selectedBook.bids.slice(0, 4).map((o) => (
                      <div key={o.id} className="flex justify-between py-1 text-ink/85 dark:text-pearl/85">
                        <span className="text-emerald-700 dark:text-emerald-400">{o.price.toFixed(2)}</span>
                        <span>
                          {o.remaining}
                          {o.owner === 'trader' ? ' ★' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] uppercase text-rose-700 dark:text-rose-400 pb-1 border-b border-champagne/25">
                      <span>{fr ? 'Vente (Ask)' : 'Ask Price'}</span>
                      <span>{fr ? 'Qté' : 'Qty'}</span>
                    </div>
                    {selectedBook.asks.slice(0, 4).map((o) => (
                      <div key={o.id} className="flex justify-between py-1 text-ink/85 dark:text-pearl/85">
                        <span className="text-rose-700 dark:text-rose-400">{o.price.toFixed(2)}</span>
                        <span>
                          {o.remaining}
                          {o.owner === 'trader' ? ' ★' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Economic Events & Desk Insights */}
              <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                    {fr ? 'Fil macroéconomique & scénario' : 'Macro Events & Scenario Feed'}
                  </h3>
                  <span className="text-[11px] font-mono text-burgundy dark:text-champagne">
                    {fr ? eng.scenario.nameFr : eng.scenario.nameEn}
                  </span>
                </div>
                <p className="text-xs text-ink/75 dark:text-pearl/75">
                  {fr ? eng.scenario.descriptionFr : eng.scenario.descriptionEn}
                </p>
                {triggeredEvents.length === 0 ? (
                  <p className="text-xs font-mono text-ink/55 dark:text-pearl/55">
                    {fr
                      ? 'Avancez les séances pour déclencher les chocs macroéconomiques du scénario.'
                      : 'Advance sessions to trigger scheduled macro shocks.'}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {triggeredEvents.map((ev, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 rounded-lg bg-pearl/70 dark:bg-midnight-950/70 border border-champagne/30 text-xs"
                      >
                        <div className="font-semibold text-burgundy dark:text-champagne">
                          [{fr ? 'Séance' : 'Step'} {ev.step}] {fr ? ev.titleFr : ev.titleEn}
                        </div>
                        <div className="text-ink/75 dark:text-pearl/75 mt-0.5">
                          {fr ? ev.impactFr : ev.impactEn}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Right 5 cols: Order Ticket + Positions + Closing Report */}
            <div className="lg:col-span-5 space-y-5">
              {/* Order Ticket */}
              <form
                onSubmit={handleSubmitOrder}
                data-testid="exchange-order-form"
                className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/95 dark:bg-midnight-900/90 p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                    {fr ? 'Carnet d’exécution · The Trading Day' : 'Order Ticket · The Trading Day'}
                  </h3>
                  <span className="text-[11px] font-mono text-ink/60 dark:text-pearl/60">
                    {fr ? 'Frais' : 'Fee'}: 15 bps
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="order-side-buy"
                    onClick={() => setOrderSide('buy')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition ${
                      orderSide === 'buy'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-pearl/50 dark:bg-midnight-950 text-ink dark:text-pearl border-champagne/30'
                    }`}
                  >
                    {fr ? 'ACHETER (BUY)' : 'BUY'}
                  </button>
                  <button
                    type="button"
                    data-testid="order-side-sell"
                    onClick={() => setOrderSide('sell')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition ${
                      orderSide === 'sell'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-pearl/50 dark:bg-midnight-950 text-ink dark:text-pearl border-champagne/30'
                    }`}
                  >
                    {fr ? 'VENDRE (SELL)' : 'SELL'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="order-type-select" className="block text-[11px] font-mono text-ink/70 dark:text-pearl/70 mb-1">
                      {fr ? 'Type d’ordre' : 'Order Type'}
                    </label>
                    <select
                      id="order-type-select"
                      value={orderType}
                      onChange={(e) => setOrderType(e.target.value as OrderType)}
                      className="w-full px-2.5 py-2 rounded-lg border border-champagne/40 dark:border-midnight-700 bg-white dark:bg-midnight-950 text-xs text-ink dark:text-ivory"
                    >
                      <option value="market">{fr ? 'Au marché (Market)' : 'Market Order'}</option>
                      <option value="limit">{fr ? 'À cours limité (Limit)' : 'Limit Order'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="order-qty-input" className="block text-[11px] font-mono text-ink/70 dark:text-pearl/70 mb-1">
                      {fr ? 'Quantité (titres)' : 'Quantity (shares)'}
                    </label>
                    <input
                      id="order-qty-input"
                      data-testid="order-qty-input"
                      type="number"
                      min={1}
                      step={1}
                      value={orderQty}
                      onChange={(e) => setOrderQty(Number(e.target.value))}
                      className="w-full px-2.5 py-2 rounded-lg border border-champagne/40 dark:border-midnight-700 bg-white dark:bg-midnight-950 text-xs font-mono text-ink dark:text-ivory"
                    />
                  </div>
                </div>

                {orderType === 'limit' && (
                  <div>
                    <label htmlFor="order-limit-input" className="block text-[11px] font-mono text-ink/70 dark:text-pearl/70 mb-1">
                      {fr ? 'Prix limite (MAD)' : 'Limit Price (MAD)'}
                    </label>
                    <input
                      id="order-limit-input"
                      type="number"
                      step="0.5"
                      min="1"
                      value={limitPrice}
                      onChange={(e) => setLimitPrice(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg border border-champagne/40 dark:border-midnight-700 bg-white dark:bg-midnight-950 text-xs font-mono text-ink dark:text-ivory"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="submit-order-btn"
                  className="w-full py-2.5 rounded-full bg-burgundy hover:bg-burgundy/90 text-ivory text-xs font-semibold transition"
                >
                  {fr
                    ? `Transmettre ordre ${orderSide === 'buy' ? 'd’achat' : 'de vente'} · ${selectedSymbol}`
                    : `Submit ${orderSide.toUpperCase()} Order · ${selectedSymbol}`}
                </button>

                {lastOrderFeedback && (
                  <div
                    role="status"
                    className={`p-2.5 rounded-lg text-xs border flex items-start gap-2 ${
                      lastOrderFeedback.accepted
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-500/10 border-rose-500/35 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    {lastOrderFeedback.accepted ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>
                      {lastOrderFeedback.accepted
                        ? fr
                          ? `Ordre ${lastOrderFeedback.status} : ${lastOrderFeedback.filledQuantity} exécutés @ ${lastOrderFeedback.avgFillPrice.toFixed(2)} MAD (frais ${lastOrderFeedback.totalFee.toFixed(2)} MAD).`
                          : `Order ${lastOrderFeedback.status}: ${lastOrderFeedback.filledQuantity} filled @ ${lastOrderFeedback.avgFillPrice.toFixed(2)} MAD (fee ${lastOrderFeedback.totalFee.toFixed(2)} MAD).`
                        : lastOrderFeedback.reason}
                    </span>
                  </div>
                )}
              </form>

              {/* Active Positions & Recent Fills */}
              <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                  {fr ? 'Positions & historique' : 'Holdings & Trade Blotter'} ({positions.length})
                </h3>
                {positions.length === 0 ? (
                  <p className="text-xs text-ink/60 dark:text-pearl/60">
                    {fr
                      ? 'Aucune position ouverte. Achetez 2 à 3 secteurs différents pour diversifier le portefeuille.'
                      : 'No open positions. Buy 2–3 sectors to diversify the portfolio.'}
                  </p>
                ) : (
                  <div className="space-y-1.5 text-xs font-mono">
                    {positions.map((pos) => {
                      const mark = eng.getBook(pos.symbol)?.lastPrice ?? pos.avgCost;
                      const pnl = (mark - pos.avgCost) * pos.quantity;
                      return (
                        <div
                          key={pos.symbol}
                          className="flex items-center justify-between py-1.5 border-b border-champagne/20 dark:border-midnight-800"
                        >
                          <span>
                            <strong>{pos.symbol}</strong> × {pos.quantity} @ {pos.avgCost.toFixed(1)}
                          </span>
                          <span className={pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                            {pnl >= 0 ? '+' : ''}
                            {pnl.toFixed(0)} MAD
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {trades.length > 0 && (
                  <div className="pt-2 text-[11px] font-mono text-ink/65 dark:text-pearl/65">
                    {fr ? 'Dernière exécution :' : 'Latest fill:'}{' '}
                    {trades[trades.length - 1].side.toUpperCase()} {trades[trades.length - 1].quantity}{' '}
                    {trades[trades.length - 1].symbol} @ {trades[trades.length - 1].price.toFixed(2)} MAD
                  </div>
                )}

                {/* Equity Mini Curve */}
                {equityHistory.length > 1 && (
                  <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-ink/65 dark:text-pearl/65">
                    <span>{fr ? 'Courbe de valeur' : 'Equity points'}: {equityHistory.length}</span>
                    <span>
                      {snapshot.returnPct >= 0 ? (
                        <TrendingUp className="inline w-3.5 h-3.5 text-emerald-500 mr-1" />
                      ) : (
                        <TrendingDown className="inline w-3.5 h-3.5 text-rose-500 mr-1" />
                      )}
                      {snapshot.totalEquity.toLocaleString('fr-FR')} MAD
                    </span>
                  </div>
                )}
              </div>

              {/* Pedagogical Closing Performance Report */}
              {closingReport && (
                <div
                  data-testid="trading-day-report"
                  className="rounded-2xl border-2 border-champagne bg-gradient-to-br from-[#2B1224] to-[#1D0C19] text-ivory p-5 space-y-3 shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-champagne" aria-hidden="true" />
                      <h3 className="text-sm font-semibold">
                        {fr ? 'Rapport de clôture pédagogique' : 'Pedagogical Closing Report'}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-champagne text-[#230E1D] text-xs font-mono font-bold">
                      {closingReport.totalScore}/100 ({closingReport.grade})
                    </span>
                  </div>
                  <p className="text-xs text-pearl/85">
                    {fr ? closingReport.summaryFr : closingReport.summaryEn}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div>{fr ? 'Rendement' : 'Return'}: {closingReport.returnScore}/30</div>
                    <div>{fr ? 'Maîtrise risque' : 'Risk control'}: {closingReport.riskScore}/30</div>
                    <div>{fr ? 'Diversification' : 'Diversification'}: {closingReport.diversificationScore}/25</div>
                    <div>{fr ? 'Discipline coûts' : 'Cost discipline'}: {closingReport.costScore}/15</div>
                  </div>
                  {closingReport.speculationPenalty > 0 && (
                    <div className="text-[11px] text-amber-300 font-mono">
                      {fr
                        ? `Pénalité concentration/spéculation : -${closingReport.speculationPenalty} pts`
                        : `Concentration/speculation penalty: -${closingReport.speculationPenalty} pts`}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
