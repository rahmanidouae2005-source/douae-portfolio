import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, FileText, Pause, Play, RefreshCw, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  MARKET_ASSETS,
  MARKET_EVENTS,
  MarketEventId,
  MarketState,
  buildMarketSessionReport,
  computeEquity,
  createInitialMarketState,
  executeMarketTrade,
  ringOpeningBell,
  runEducationalMonteCarlo,
  stepMarketGbm,
  triggerMarketEvent,
} from '../../engines/marketExperienceEngine';
const HISTORICAL_BENCHMARKS = [
  { id: 'maroc-2022', year: '2022–2023', titleFr: 'Cycle de hausse des taux & inflation (Maroc)', titleEn: 'Rate Hike & Inflation Cycle (Morocco)', contextFr: 'Relèvement du taux directeur de Bank Al-Maghrib (1,50 % → 3,00 %) : tension sur la duration obligataire et résilience des actifs réels.', contextEn: 'Bank Al-Maghrib policy rate hike (1.50% → 3.00%): pressure on bond duration and resilience of real assets.' },
  { id: 'covid-2020', year: '2020', titleFr: 'Choc de liquidité & rebond (2020)', titleEn: 'Liquidity Shock & Rebound (2020)', contextFr: 'Choc de volatilité rapide suivi d’un soutien monétaire : l’or et la diversification limitent le drawdown.', contextEn: 'Sharp volatility spike followed by monetary easing: gold and diversification cushion drawdown.' },
  { id: 'gfc-2008', year: '2008', titleFr: 'Crise financière mondiale (2008)', titleEn: 'Global Financial Crisis (2008)', contextFr: 'Stress systémique actions/crédit : les obligations souveraines et la trésorerie préservent le capital.', contextEn: 'Systemic equity/credit stress: sovereign bonds and cash preserve capital.' },
] as const;

interface MarketExperiencePanelV24Props {
  lang: Lang;
  expertMode: boolean;
}

export const MarketExperiencePanelV24: React.FC<MarketExperiencePanelV24Props> = ({ lang, expertMode }) => {
  const [market, setMarket] = useState<MarketState>(() => createInitialMarketState(20270101, 100000));
  const [autoTick, setAutoTick] = useState<boolean>(false);
  const [showReport, setShowReport] = useState<boolean>(false);
  const [selectedAsset, setSelectedAsset] = useState<typeof MARKET_ASSETS[number]['id']>('equities');
  const [toast, setToast] = useState<string | null>(null);
  const [mcVol, setMcVol] = useState<number>(14);
  const [tmId, setTmId] = useState<string>(HISTORICAL_BENCHMARKS[0]?.id ?? 'maroc-2022');
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState<boolean>(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((entries) => {
      setInView(entries[0]?.isIntersecting ?? true);
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Auto-advance GBM only when Bell is rung, user enables autoTick, visible on screen, and not reduced-motion
  useEffect(() => {
    if (!market.isOpen || market.isClosed || !autoTick || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setMarket((prev) => stepMarketGbm(prev));
      }
    }, 1400);
    return () => window.clearInterval(id);
  }, [market.isOpen, market.isClosed, autoTick, inView]);

  const equity = useMemo(() => computeEquity(market), [market]);
  const pnl = Math.round(equity - market.initialCapital);
  const pnlPct = ((equity / market.initialCapital - 1) * 100).toFixed(2);
  const report = useMemo(() => buildMarketSessionReport(market), [market]);
  const mcFan = useMemo(() => runEducationalMonteCarlo(100000, 0.065, mcVol / 100, 60, 12, 2027), [mcVol]);
  const activeTm = useMemo(
    () => HISTORICAL_BENCHMARKS.find((p) => p.id === tmId) ?? HISTORICAL_BENCHMARKS[0],
    [tmId]
  );

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const handleRingBell = () => {
    setMarket((prev) => ringOpeningBell(prev));
    setAutoTick(true);
    setShowReport(false);
    notify(
      lang === 'fr'
        ? 'Cloche d’ouverture sonnée — marché simulé ouvert (100 000 MAD fictifs).'
        : 'Opening bell rung — simulated market open (100,000 fictional MAD).'
    );
  };

  const handleTrade = (assetId: typeof MARKET_ASSETS[number]['id'], side: 'buy' | 'sell') => {
    setMarket((prev) => executeMarketTrade(prev, assetId, side, 10000));
    const asset = MARKET_ASSETS.find((a) => a.id === assetId);
    notify(
      lang === 'fr'
        ? `${side === 'buy' ? 'Achat' : 'Vente'} simulé(e) : 10 000 MAD sur ${asset?.labelFr}`
        : `Simulated ${side}: 10,000 MAD on ${asset?.labelEn}`
    );
  };

  const handleEvent = (eventId: MarketEventId) => {
    const def = MARKET_EVENTS.find((e) => e.id === eventId);
    setMarket((prev) => triggerMarketEvent(prev, eventId));
    if (def) notify(lang === 'fr' ? `Événement : ${def.labelFr}` : `Event: ${def.labelEn}`);
  };

  // Equity chart SVG polyline
  const eqPoints = useMemo(() => {
    const vals = market.equityHistory;
    const min = Math.min(...vals, 95000);
    const max = Math.max(...vals, 105000);
    const span = Math.max(1000, max - min);
    return vals
      .map((v, i) => {
        const x = 16 + (i / Math.max(1, vals.length - 1)) * 308;
        const y = 112 - ((v - min) / span) * 92;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [market.equityHistory]);

  return (
    <div ref={sectionRef} className="space-y-5">
      {/* Header & Opening Bell */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-burgundy/20 bg-white/85 p-5 shadow-sm">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-burgundy">
            {lang === 'fr' ? 'THE MARKET EXPERIENCE · SIMULATION GBM DÉTERMINISTE' : 'THE MARKET EXPERIENCE · SEEDED GBM SIMULATION'}
          </span>
          <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
            {lang === 'fr' ? 'Séance de marché pédagogique (100 000 MAD fictifs)' : 'Educational Market Session (100,000 Fictional MAD)'}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {lang === 'fr'
              ? 'Données 100 % simulées (mouvement brownien géométrique + chocs). Aucun argent réel ni service de courtage.'
              : '100% simulated data (geometric Brownian motion + shocks). No real money or brokerage.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!market.isOpen ? (
            <button
              type="button"
              onClick={handleRingBell}
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-xs font-semibold text-pearl shadow-md hover:bg-burgundy/90 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {lang === 'fr' ? 'Sonner la cloche d’ouverture' : 'Ring Opening Bell'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setAutoTick((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/25 bg-white px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy/10"
              >
                {autoTick ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {autoTick ? (lang === 'fr' ? 'Pause séance' : 'Pause') : (lang === 'fr' ? 'Auto-tick' : 'Auto-tick')}
              </button>
              <button
                type="button"
                onClick={() => setMarket((prev) => stepMarketGbm(prev))}
                className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/25 bg-[#FFF6FA] px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy/10"
              >
                +1 {lang === 'fr' ? 'semaine' : 'week'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoTick(false);
                  setShowReport(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3.5 py-2 text-xs font-semibold text-pearl hover:bg-burgundy/90"
              >
                <FileText className="h-3.5 w-3.5" />
                {lang === 'fr' ? 'Rapport de clôture' : 'End-of-Session Report'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMarket(createInitialMarketState(20270101, 100000));
                  setAutoTick(false);
                  setShowReport(false);
                }}
                aria-label={lang === 'fr' ? 'Réinitialiser la séance' : 'Reset session'}
                className="rounded-full border border-burgundy/20 bg-white p-2 text-burgundy hover:bg-burgundy/10"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Discreet notification banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[#D9B78C]/60 bg-[#FFF9F2] px-4 py-2 text-xs font-medium text-burgundy shadow-sm"
        >
          {toast}
        </div>
      )}

      {/* KPIs + Equity Chart */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-sm lg:col-span-5 space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[#FFF6FA] p-2.5">
              <p className="font-mono text-[10px] text-muted">{lang === 'fr' ? 'Valeur totale' : 'Total Equity'}</p>
              <p className="mt-0.5 font-serif text-base font-bold text-ink">{Math.round(equity).toLocaleString('fr-FR')} MAD</p>
            </div>
            <div className="rounded-2xl bg-[#FFF6FA] p-2.5">
              <p className="font-mono text-[10px] text-muted">P&amp;L</p>
              <p className={`mt-0.5 font-serif text-base font-bold ${pnl >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {pnl >= 0 ? '+' : ''}{pnlPct}%
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF6FA] p-2.5">
              <p className="font-mono text-[10px] text-muted">{lang === 'fr' ? 'Liquidités' : 'Cash'}</p>
              <p className="mt-0.5 font-serif text-base font-bold text-burgundy">{Math.round(market.cash).toLocaleString('fr-FR')}</p>
            </div>
          </div>

          <svg viewBox="0 0 340 128" className="w-full rounded-2xl border border-burgundy/10 bg-[#FFFBFD]" role="img" aria-label="Simulated portfolio equity curve">
            <line x1="16" y1="64" x2="324" y2="64" stroke="#702343" strokeOpacity="0.14" strokeDasharray="4 4" />
            <polyline fill="none" stroke="#702343" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={eqPoints} />
          </svg>

          {/* Trigger Economic Events */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-burgundy">
              <Zap className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Déclencher un choc macroéconomique' : 'Trigger Macro Shock'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MARKET_EVENTS.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  disabled={!market.isOpen}
                  onClick={() => handleEvent(ev.id)}
                  className="rounded-xl border border-burgundy/20 bg-white px-2.5 py-2 text-left text-[11px] font-medium text-ink hover:border-burgundy hover:bg-[#FFF5F9] disabled:opacity-45 transition-colors"
                >
                  {lang === 'fr' ? ev.labelFr : ev.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Virtual Order Book: Buy / Sell 10,000 MAD slices */}
        <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-sm lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-burgundy">
              {lang === 'fr' ? 'Carnet virtuel · Ordres par tranche de 10 000 MAD' : 'Virtual Desk · 10,000 MAD Order Slices'}
            </p>
            <span className="font-mono text-[10px] text-muted">
              {lang === 'fr' ? `Pas t=${market.step} · ${market.tradesCount} ordres` : `Step t=${market.step} · ${market.tradesCount} trades`}
            </span>
          </div>

          <div className="space-y-2.5">
            {MARKET_ASSETS.map((a) => {
              const px = market.prices[a.id];
              const pctChg = ((px / a.initialPrice - 1) * 100).toFixed(1);
              const posVal = Math.round((market.holdings[a.id] || 0) * px);
              const isSel = selectedAsset === a.id;
              return (
                <div
                  key={a.id}
                  onClick={() => setSelectedAsset(a.id)}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 transition-colors cursor-pointer ${
                    isSel ? 'border-burgundy/40 bg-[#FFF5F9]' : 'border-burgundy/10 bg-white hover:border-burgundy/25'
                  }`}
                >
                  <div className="min-w-[140px]">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: a.color }} />
                      <span className="text-xs font-semibold text-ink">{lang === 'fr' ? a.labelFr : a.labelEn}</span>
                      <span className="font-mono text-[10px] text-muted">{a.ticker}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-muted">
                      {px.toFixed(2)} ·{' '}
                      <span className={Number(pctChg) >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                        {Number(pctChg) >= 0 ? '+' : ''}{pctChg}%
                      </span>{' '}
                      · {lang === 'fr' ? 'Position' : 'Pos'}: <strong>{posVal.toLocaleString('fr-FR')} MAD</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={!market.isOpen || market.cash < 100}
                      onClick={() => handleTrade(a.id, 'buy')}
                      className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3 py-1.5 text-[11px] font-semibold text-pearl disabled:opacity-40 hover:bg-burgundy/90"
                    >
                      <TrendingUp className="h-3 w-3" />
                      {lang === 'fr' ? 'Acheter' : 'Buy'}
                    </button>
                    <button
                      type="button"
                      disabled={!market.isOpen || posVal <= 0}
                      onClick={() => handleTrade(a.id, 'sell')}
                      className="inline-flex items-center gap-1 rounded-full border border-burgundy/30 bg-white px-3 py-1.5 text-[11px] font-semibold text-burgundy disabled:opacity-40 hover:bg-burgundy/10"
                    >
                      <TrendingDown className="h-3 w-3" />
                      {lang === 'fr' ? 'Vendre' : 'Sell'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* End-of-Session Report */}
      {showReport && (
        <div className="rounded-3xl border border-[#D9B78C] bg-gradient-to-br from-[#FFF9FB] to-[#FFF4E8] p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-lg font-semibold text-ink">
              {lang === 'fr' ? 'Rapport de clôture de séance (simulé)' : 'End-of-Session Report (Simulated)'}
            </h4>
            <span className="font-mono text-[10px] uppercase tracking-wider text-burgundy">
              {report.tradesCount} {lang === 'fr' ? 'ordres' : 'trades'} · {report.eventsTriggered} {lang === 'fr' ? 'chocs' : 'shocks'}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
            <div className="rounded-2xl bg-white/90 p-3">
              <p className="font-mono text-[10px] text-muted">P&amp;L</p>
              <p className="font-serif text-base font-bold text-ink">{report.pnlMad >= 0 ? '+' : ''}{report.pnlMad.toLocaleString('fr-FR')} MAD ({report.pnlPct}%)</p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3">
              <p className="font-mono text-[10px] text-muted">Max Drawdown</p>
              <p className="font-serif text-base font-bold text-rose-700">-{report.maxDrawdownPct}%</p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3">
              <p className="font-mono text-[10px] text-muted">{lang === 'fr' ? 'Volatilité ann.' : 'Ann. Vol'}</p>
              <p className="font-serif text-base font-bold text-burgundy">{report.annualizedVolPct}%</p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3">
              <p className="font-mono text-[10px] text-muted">Sharpe (approx.)</p>
              <p className="font-serif text-base font-bold text-ink">{report.sharpeApprox}</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted">
            {lang === 'fr' ? report.simulatedDisclaimerFr : report.simulatedDisclaimerEn}
          </p>
        </div>
      )}

      {/* Expert Mode: Monte-Carlo Fan + Financial Time Machine */}
      {expertMode && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-burgundy/20 bg-white/85 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-burgundy">
                {lang === 'fr' ? 'Mode Expert · Monte-Carlo (60 trajectoires, 12 mois)' : 'Expert Mode · Monte-Carlo (60 paths, 12m)'}
              </p>
              <label className="flex items-center gap-2 font-mono text-[11px] text-ink">
                σ = {mcVol}%
                <input
                  type="range"
                  min={6}
                  max={30}
                  value={mcVol}
                  onChange={(e) => setMcVol(Number(e.target.value))}
                  aria-label="Monte-Carlo volatility"
                  className="w-24 accent-[#702343]"
                />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[#FFF5F9] p-2.5">
                <p className="font-mono text-[10px] text-muted">P10 (prudent)</p>
                <p className="font-serif text-sm font-bold text-rose-700">{mcFan[12].p10.toLocaleString('fr-FR')} MAD</p>
              </div>
              <div className="rounded-2xl bg-[#FFF5F9] p-2.5">
                <p className="font-mono text-[10px] text-muted">P50 (médiane)</p>
                <p className="font-serif text-sm font-bold text-burgundy">{mcFan[12].p50.toLocaleString('fr-FR')} MAD</p>
              </div>
              <div className="rounded-2xl bg-[#FFF5F9] p-2.5">
                <p className="font-mono text-[10px] text-muted">P90 (favorable)</p>
                <p className="font-serif text-sm font-bold text-emerald-700">{mcFan[12].p90.toLocaleString('fr-FR')} MAD</p>
              </div>
            </div>
          </div>

          {activeTm && (
            <div className="rounded-3xl border border-burgundy/20 bg-white/85 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-burgundy">
                  {lang === 'fr' ? 'Mode Expert · Financial Time Machine' : 'Expert Mode · Financial Time Machine'}
                </p>
                <select
                  value={tmId}
                  onChange={(e) => setTmId(e.target.value)}
                  aria-label="Time Machine preset"
                  className="rounded-full border border-burgundy/25 bg-white px-3 py-1 text-[11px] font-medium text-ink"
                >
                  {HISTORICAL_BENCHMARKS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.year} — {lang === 'fr' ? p.titleFr : p.titleEn}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink">
                {lang === 'fr' ? activeTm.contextFr : activeTm.contextEn}
              </p>
              <p className="mt-2 font-mono text-[10px] text-muted">
                {lang === 'fr' ? 'Repère pédagogique historique — données simulées.' : 'Historical educational benchmark — simulated data.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
