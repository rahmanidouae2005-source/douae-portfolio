import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Zap, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { Lang } from '../../data/types';
import { SIMULATED_ASSETS, INITIAL_VIRTUAL_CAPITAL, createSeededRng } from '../../engines/marketEngine';
import {
  CandlePoint,
  MACRO_SHOCK_EVENTS,
  MacroShockEvent,
  computeFictionalIndices,
  computePortfolioRiskReturn,
  generateInitialCandles,
  stepCandle,
} from '../../engines/galaxyWorldMath';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  onCompleteQuest: () => void;
}

export const MarketWorldPanel: React.FC<Props> = ({ lang, questCompleted, onCompleteQuest }) => {
  const rngRef = useRef(createSeededRng(202701));
  const [selectedSymbol, setSelectedSymbol] = useState<string>('DRBK');
  const [qty, setQty] = useState<number>(10);
  const [liveTick, setLiveTick] = useState<boolean>(true);
  const [lastEvent, setLastEvent] = useState<MacroShockEvent | null>(null);
  const [triggeredEventCount, setTriggeredEventCount] = useState<number>(0);
  const [didBuy, setDidBuy] = useState<boolean>(false);
  const [didSell, setDidSell] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [candlesBySym, setCandlesBySym] = useState<Record<string, CandlePoint[]>>(() =>
    Object.fromEntries(
      SIMULATED_ASSETS.map((a) => [a.symbol, generateInitialCandles(a.symbol, a.basePrice, 20, 1810)])
    )
  );

  const [cash, setCash] = useState<number>(INITIAL_VIRTUAL_CAPITAL);
  const [positions, setPositions] = useState<Record<string, { shares: number; avgCost: number }>>({});
  const [equityHistory, setEquityHistory] = useState<number[]>([INITIAL_VIRTUAL_CAPITAL, 100420, 100180, 100850]);

  const prices = useMemo(
    () =>
      Object.fromEntries(
        SIMULATED_ASSETS.map((a) => {
          const list = candlesBySym[a.symbol] ?? [];
          return [a.symbol, list[list.length - 1]?.close ?? a.basePrice];
        })
      ),
    [candlesBySym]
  );

  const advanceMarket = (event?: MacroShockEvent) => {
    setCandlesBySym((prev) => {
      const next: Record<string, CandlePoint[]> = {};
      for (const a of SIMULATED_ASSETS) {
        const list = prev[a.symbol] ?? [];
        const last = list[list.length - 1];
        const shock = event ? event.sectorImpacts[a.sector] ?? 0 : 0;
        const c = stepCandle(last, shock, rngRef.current);
        next[a.symbol] = [...list.slice(-23), c];
      }
      return next;
    });
  };

  useEffect(() => {
    if (!liveTick) return;
    const id = window.setInterval(() => advanceMarket(), 2800);
    return () => window.clearInterval(id);
  }, [liveTick]);

  const portfolioValue = useMemo(() => {
    const posVal = Object.entries(positions).reduce(
      (sum, [sym, p]) => sum + p.shares * (prices[sym] ?? p.avgCost),
      0
    );
    return Number((cash + posVal).toFixed(2));
  }, [cash, positions, prices]);

  useEffect(() => {
    setEquityHistory((prev) => {
      if (prev[prev.length - 1] === portfolioValue) return prev;
      return [...prev.slice(-29), portfolioValue];
    });
  }, [portfolioValue]);

  const riskReturn = useMemo(() => computePortfolioRiskReturn(equityHistory), [equityHistory]);
  const indices = useMemo(() => computeFictionalIndices(prices), [prices]);
  const activeCandles = candlesBySym[selectedSymbol] ?? [];
  const activePrice = prices[selectedSymbol] ?? 100;

  const handleTrade = (side: 'buy' | 'sell') => {
    const feeRate = 0.0015;
    if (side === 'buy') {
      const cost = activePrice * qty * (1 + feeRate);
      if (cost > cash) return;
      setCash((c) => Number((c - cost).toFixed(2)));
      setPositions((prev) => {
        const cur = prev[selectedSymbol] ?? { shares: 0, avgCost: 0 };
        const newShares = cur.shares + qty;
        const newAvg = (cur.shares * cur.avgCost + activePrice * qty) / newShares;
        return { ...prev, [selectedSymbol]: { shares: newShares, avgCost: Number(newAvg.toFixed(2)) } };
      });
      setDidBuy(true);
    } else {
      const cur = positions[selectedSymbol];
      if (!cur || cur.shares < qty) return;
      const proceeds = activePrice * qty * (1 - feeRate);
      setCash((c) => Number((c + proceeds).toFixed(2)));
      setPositions((prev) => {
        const rem = cur.shares - qty;
        if (rem <= 0) {
          const clone = { ...prev };
          delete clone[selectedSymbol];
          return clone;
        }
        return { ...prev, [selectedSymbol]: { ...cur, shares: rem } };
      });
      setDidSell(true);
    }
  };

  useEffect(() => {
    if (!questCompleted && triggeredEventCount > 0 && didBuy && didSell) {
      onCompleteQuest();
    }
  }, [questCompleted, triggeredEventCount, didBuy, didSell, onCompleteQuest]);

  const minLow = Math.min(...activeCandles.map((c) => c.low), activePrice * 0.95);
  const maxHigh = Math.max(...activeCandles.map((c) => c.high), activePrice * 1.05);
  const span = Math.max(1, maxHigh - minLow);
  const yScale = (v: number) => 165 - ((v - minLow) / span) * 145;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F5D7E3]">
        <span className="font-mono uppercase tracking-wider text-[#F2D5A7]">
          {lang === 'fr' ? 'Données boursières 100% simulées (pédagogique)' : '100% Simulated Market Data (Pedagogical)'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLiveTick((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#FDF7F9] hover:bg-white/10"
          >
            {liveTick ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {liveTick ? (lang === 'fr' ? 'Pause cours' : 'Pause Feed') : (lang === 'fr' ? 'Animer cours' : 'Resume Feed')}
          </button>
          <button
            type="button"
            onClick={() => advanceMarket()}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#FDF7F9] hover:bg-white/10"
          >
            {lang === 'fr' ? '+1 Séance' : '+1 Tick'}
          </button>
        </div>
      </div>

      {/* Fictional Indices Strip */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {indices.map((idx) => (
          <div key={idx.id} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <div className="flex items-center justify-between text-[11px] text-[#E6CAD7]">
              <span className="font-mono font-semibold text-[#F2D5A7]">{idx.id}</span>
              <span className={idx.changePct >= 0 ? 'font-mono text-emerald-300' : 'font-mono text-rose-300'}>
                {idx.changePct >= 0 ? '+' : ''}
                {idx.changePct.toFixed(2)}%
              </span>
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#FDF7F9]">{idx.value.toFixed(2)} pts</div>
            <div className="text-[10px] text-[#D8B8C8]">{idx.name}</div>
          </div>
        ))}
      </div>

      {/* Candlestick Chart + Order Ticket */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3 lg:col-span-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-sm font-bold text-[#FDF7F9]">{selectedSymbol}</span>
              <span className="ml-2 text-xs text-[#E6CAD7]">
                {(() => { const a = SIMULATED_ASSETS.find((x) => x.symbol === selectedSymbol); return a ? (lang === 'fr' ? a.nameFr : a.nameEn) : ''; })()}
              </span>
            </div>
            <div className="font-mono text-xs text-[#F2D5A7]">
              {activePrice.toFixed(2)} MAD · H {maxHigh.toFixed(1)} / L {minLow.toFixed(1)}
            </div>
          </div>
          <svg viewBox="0 0 520 180" className="h-44 w-full" role="img" aria-label="Candlestick chart">
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1="8" y1={180 * f} x2="512" y2={180 * f} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            ))}
            {activeCandles.map((c, i) => {
              const x = 18 + i * (484 / Math.max(1, activeCandles.length));
              const up = c.close >= c.open;
              const color = up ? '#6EE7B7' : '#FDA4AF';
              const top = yScale(Math.max(c.open, c.close));
              const bot = yScale(Math.min(c.open, c.close));
              return (
                <g key={c.step}>
                  <line x1={x} y1={yScale(c.high)} x2={x} y2={yScale(c.low)} stroke={color} strokeWidth="1.4" />
                  <rect x={x - 5} y={top} width="10" height={Math.max(2, bot - top)} rx="1.5" fill={color} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Buy / Sell Ticket + Risk-Return Indicators */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#F2D5A7]">
              {lang === 'fr' ? 'Carnet simulé' : 'Simulated Order Ticket'}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#E6CAD7]">
              <span>{lang === 'fr' ? 'Quantité' : 'Quantity'}</span>
              <div className="flex gap-1">
                {[5, 10, 25, 50].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQty(q)}
                    className={
                      qty === q
                        ? 'rounded-md bg-[#F2D5A7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B0D18]'
                        : 'rounded-md border border-white/15 px-2 py-0.5 font-mono text-[11px] text-[#FDF7F9]'
                    }
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTrade('buy')}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-500/90 px-3 py-2 text-xs font-semibold text-[#0B1F16] hover:bg-emerald-400"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                {lang === 'fr' ? `Acheter ${qty}` : `Buy ${qty}`}
              </button>
              <button
                type="button"
                onClick={() => handleTrade('sell')}
                disabled={(positions[selectedSymbol]?.shares ?? 0) < qty}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-400/90 px-3 py-2 text-xs font-semibold text-[#2A0A14] hover:bg-rose-300 disabled:opacity-40"
              >
                <TrendingDown className="h-3.5 w-3.5" />
                {lang === 'fr' ? `Vendre ${qty}` : `Sell ${qty}`}
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-[11px]">
            <div>
              <div className="text-[#D8B8C8]">{lang === 'fr' ? 'Rendement' : 'Return'}</div>
              <div className={riskReturn.totalReturnPct >= 0 ? 'font-mono font-semibold text-emerald-300' : 'font-mono font-semibold text-rose-300'}>
                {riskReturn.totalReturnPct >= 0 ? '+' : ''}{riskReturn.totalReturnPct}%
              </div>
            </div>
            <div>
              <div className="text-[#D8B8C8]">{lang === 'fr' ? 'Volatilité (ann.)' : 'Ann. Vol'}</div>
              <div className="font-mono font-semibold text-[#FDF7F9]">{riskReturn.annualizedVolPct}%</div>
            </div>
            <div>
              <div className="text-[#D8B8C8]">Sharpe</div>
              <div className="font-mono font-semibold text-[#F2D5A7]">{riskReturn.sharpeRatio}</div>
            </div>
            <div>
              <div className="text-[#D8B8C8]">Max Drawdown</div>
              <div className="font-mono font-semibold text-rose-300">-{riskReturn.maxDrawdownPct}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Triggerable Economic Events */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-[#F2D5A7]">
            <Zap className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Déclencher un événement économique simulé' : 'Trigger a Simulated Economic Event'}
          </span>
          {lastEvent && (
            <span className="text-[#F5D7E3]">
              {lang === 'fr' ? lastEvent.descriptionFr : lastEvent.descriptionEn}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {MACRO_SHOCK_EVENTS.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                setLastEvent(ev);
                setTriggeredEventCount((c) => c + 1);
                advanceMarket(ev);
              }}
              className="rounded-full border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-1 text-xs font-medium text-[#FDF7F9] hover:bg-[#F2D5A7]/25"
            >
              {lang === 'fr' ? ev.labelFr : ev.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Sector Heatmap */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {SIMULATED_ASSETS.map((a) => {
          const cur = prices[a.symbol] ?? a.basePrice;
          const pct = ((cur - a.basePrice) / a.basePrice) * 100;
          const active = selectedSymbol === a.symbol;
          return (
            <button
              key={a.symbol}
              type="button"
              onClick={() => setSelectedSymbol(a.symbol)}
              className={`rounded-xl border p-2.5 text-left transition ${
                active
                  ? 'border-[#F2D5A7] bg-[#F2D5A7]/15'
                  : pct >= 0
                    ? 'border-emerald-400/25 bg-emerald-500/10 hover:bg-emerald-500/15'
                    : 'border-rose-400/25 bg-rose-500/10 hover:bg-rose-500/15'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#FDF7F9]">{a.symbol}</span>
                <span className="text-[10px] text-[#E6CAD7]">{a.sector}</span>
              </div>
              <div className="mt-1 font-mono text-xs text-[#FDF7F9]">{cur.toFixed(1)} MAD</div>
              <div className={`font-mono text-[11px] font-semibold ${pct >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {pct >= 0 ? '+' : ''}{pct.toFixed(2)}%
              </div>
            </button>
          );
        })}
      </div>

      {/* Virtual Portfolio Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#1B0D18]/70 p-3 text-xs">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[#FDF7F9]">
            {lang === 'fr' ? 'Portefeuille Virtuel' : 'Virtual Portfolio'} · {portfolioValue.toLocaleString('fr-FR')} MAD
          </span>
          <span className="font-mono text-[#E6CAD7]">
            Cash: {cash.toLocaleString('fr-FR')} MAD
          </span>
        </div>
        {Object.keys(positions).length === 0 ? (
          <p className="text-[#D8B8C8]">
            {lang === 'fr'
              ? 'Aucune position ouverte. Achetez un actif simulé ci-dessus pour suivre votre P&L en temps réel.'
              : 'No open positions yet. Buy a simulated asset above to track live P&L.'}
          </p>
        ) : (
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="border-b border-white/10 text-[#D8B8C8]">
              <tr>
                <th className="py-1">Ticker</th>
                <th className="py-1">{lang === 'fr' ? 'Qté' : 'Qty'}</th>
                <th className="py-1">PRU</th>
                <th className="py-1">{lang === 'fr' ? 'Cours' : 'Price'}</th>
                <th className="py-1">P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[#FDF7F9]">
              {Object.entries(positions).map(([sym, p]) => {
                const cur = prices[sym] ?? p.avgCost;
                const pnl = (cur - p.avgCost) * p.shares;
                const pnlPct = ((cur - p.avgCost) / p.avgCost) * 100;
                return (
                  <tr key={sym}>
                    <td className="py-1.5 font-bold">{sym}</td>
                    <td className="py-1.5">{p.shares}</td>
                    <td className="py-1.5">{p.avgCost.toFixed(2)}</td>
                    <td className="py-1.5">{cur.toFixed(2)}</td>
                    <td className={`py-1.5 font-semibold ${pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {pnl >= 0 ? '+' : ''}{pnl.toFixed(1)} MAD ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Quest Puzzle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D5A7]/30 bg-[#F2D5A7]/10 px-3 py-2 text-xs text-[#FDF7F9]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F2D5A7]" />
          <span>
            {questCompleted
              ? lang === 'fr'
                ? 'Artefact collecté : Cristal de la Cloche (utilisable dans Quantitative World !)'
                : 'Artifact collected: Bell Crystal (usable in Quantitative World!)'
              : lang === 'fr'
                ? `Puzzle Quête : Déclenchez 1 événement (${triggeredEventCount > 0 ? '✓' : '○'}) + Achetez (${didBuy ? '✓' : '○'}) + Vendez (${didSell ? '✓' : '○'}).`
                : `Quest Puzzle: Trigger 1 event (${triggeredEventCount > 0 ? '✓' : '○'}) + Buy (${didBuy ? '✓' : '○'}) + Sell (${didSell ? '✓' : '○'}).`}
          </span>
        </div>
        {!questCompleted && (
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="underline decoration-[#F2D5A7]/60 text-[11px] text-[#F2D5A7]"
          >
            {showHint ? (lang === 'fr' ? 'Masquer l’indice' : 'Hide hint') : (lang === 'fr' ? 'Indice débutant' : 'Beginner hint')}
          </button>
        )}
      </div>
      {showHint && !questCompleted && (
        <p className="text-[11px] text-[#E6CAD7]">
          {lang === 'fr'
            ? 'Cliquez simplement sur un bouton d’événement macro (ex. Baisse de taux), puis cliquez sur « Acheter 10 » puis « Vendre 10 ».'
            : 'Simply click any macro event button (e.g., Rate Cut), then click "Buy 10" and "Sell 10".'}
        </p>
      )}
    </div>
  );
};
