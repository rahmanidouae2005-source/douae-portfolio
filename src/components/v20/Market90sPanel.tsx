import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Flag, RotateCcw, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import { Lang } from '../../data/types';
import { INITIAL_VIRTUAL_CAPITAL, SIMULATED_ASSETS, createSeededRng } from '../../engines/marketEngine';
import { MACRO_SHOCK_EVENTS, MacroShockEvent, generateInitialCandles, stepCandle, CandlePoint } from '../../engines/galaxyWorldMath';
import { evaluateMarket90sReport } from '../../engines/v20Engines';

interface Market90sPanelProps {
  lang: Lang;
  onSessionFinished?: () => void;
}

export const Market90sPanel: React.FC<Market90sPanelProps> = ({ lang, onSessionFinished }) => {
  const fr = lang === 'fr';
  const rngRef = useRef(createSeededRng(202790));

  const [phase, setPhase] = useState<'ready' | 'live' | 'closed'>('ready');
  const [secondsLeft, setSecondsLeft] = useState<number>(90);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('DRBK');
  const [cash, setCash] = useState<number>(INITIAL_VIRTUAL_CAPITAL);
  const [positions, setPositions] = useState<Record<string, { shares: number; avgCost: number }>>({});
  const [tradedSymbols, setTradedSymbols] = useState<string[]>([]);
  const [lastShock, setLastShock] = useState<MacroShockEvent | null>(null);

  const [candlesBySym, setCandlesBySym] = useState<Record<string, CandlePoint[]>>(() =>
    Object.fromEntries(SIMULATED_ASSETS.map((a) => [a.symbol, generateInitialCandles(a.symbol, a.basePrice, 16, 2090)]))
  );

  const initialPrices = useMemo(
    () =>
      Object.fromEntries(
        SIMULATED_ASSETS.map((a) => {
          const list = candlesBySym[a.symbol] ?? [];
          return [a.symbol, list[0]?.close ?? a.basePrice];
        })
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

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

  const equity = useMemo(() => {
    const posVal = Object.entries(positions).reduce((s, [sym, p]) => s + p.shares * (prices[sym] ?? p.avgCost), 0);
    return Number((cash + posVal).toFixed(2));
  }, [cash, positions, prices]);

  const [equityCurve, setEquityCurve] = useState<number[]>([INITIAL_VIRTUAL_CAPITAL]);

  const tickMarket = (shockEvent?: MacroShockEvent) => {
    setCandlesBySym((prev) => {
      const next: Record<string, CandlePoint[]> = {};
      for (const a of SIMULATED_ASSETS) {
        const list = prev[a.symbol] ?? [];
        const last = list[list.length - 1];
        const shock = shockEvent ? shockEvent.sectorImpacts[a.sector] ?? 0 : 0;
        next[a.symbol] = [...list.slice(-19), stepCandle(last, shock, rngRef.current)];
      }
      return next;
    });
  };

  useEffect(() => {
    if (phase !== 'live') return;
    setEquityCurve((prev) => (prev[prev.length - 1] === equity ? prev : [...prev.slice(-39), equity]));
  }, [equity, phase]);

  useEffect(() => {
    if (phase !== 'live') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setPhase('closed');
          onSessionFinished?.();
          return 0;
        }
        if (s % 3 === 0) tickMarket();
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, onSessionFinished]);

  const trade = (side: 'buy' | 'sell', qty = 20) => {
    if (phase !== 'live') return;
    const px = prices[selectedSymbol] ?? 100;
    const fee = 0.0015;
    if (side === 'buy') {
      const cost = px * qty * (1 + fee);
      if (cost > cash) return;
      setCash((c) => Number((c - cost).toFixed(2)));
      setPositions((prev) => {
        const cur = prev[selectedSymbol] ?? { shares: 0, avgCost: 0 };
        const nShares = cur.shares + qty;
        return { ...prev, [selectedSymbol]: { shares: nShares, avgCost: Number(((cur.shares * cur.avgCost + px * qty) / nShares).toFixed(2)) } };
      });
      setTradedSymbols((prev) => (prev.includes(selectedSymbol) ? prev : [...prev, selectedSymbol]));
    } else {
      const cur = positions[selectedSymbol];
      if (!cur || cur.shares < qty) return;
      setCash((c) => Number((c + px * qty * (1 - fee)).toFixed(2)));
      setPositions((prev) => {
        const rem = cur.shares - qty;
        if (rem <= 0) {
          const clone = { ...prev };
          delete clone[selectedSymbol];
          return clone;
        }
        return { ...prev, [selectedSymbol]: { ...cur, shares: rem } };
      });
    }
  };

  const closeBell = () => {
    setPhase('closed');
    onSessionFinished?.();
  };

  const resetSession = () => {
    setPhase('ready');
    setSecondsLeft(90);
    setCash(INITIAL_VIRTUAL_CAPITAL);
    setPositions({});
    setTradedSymbols([]);
    setLastShock(null);
    setEquityCurve([INITIAL_VIRTUAL_CAPITAL]);
  };

  const report = useMemo(
    () =>
      evaluateMarket90sReport({
        initialCapital: INITIAL_VIRTUAL_CAPITAL,
        equityCurve,
        initialPrices,
        finalPrices: prices,
        distinctAssetsTraded: tradedSymbols.length,
      }),
    [equityCurve, initialPrices, prices, tradedSymbols]
  );

  const activeCandles = candlesBySym[selectedSymbol] ?? [];
  const minL = Math.min(...activeCandles.map((c) => c.low), 50);
  const maxH = Math.max(...activeCandles.map((c) => c.high), 100);
  const yC = (v: number) => 126 - ((v - minL) / Math.max(1, maxH - minL)) * 108;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A87C]">
            THE MARKET IN 90 SECONDS · {fr ? 'CAPITAL FICTIF 100 000 MAD (SIMULÉ)' : '100,000 VIRTUAL MAD (SIMULATED)'}
          </span>
          <h4 className="font-serif text-xl font-medium text-[#FCF7FA]">
            {phase === 'ready'
              ? fr ? 'Sonnez la cloche d’ouverture pour lancer votre séance accélérée.' : 'Ring the opening bell to start your accelerated session.'
              : phase === 'live'
                ? fr ? `Séance en cours — ${secondsLeft} s restantes · Capital : ${equity.toLocaleString('fr-FR')} MAD` : `Live Session — ${secondsLeft}s left · Equity: ${equity.toLocaleString('fr-FR')} MAD`
                : fr ? 'Clôture cinématographique — Rapport pédagogique & Benchmark' : 'Cinematic Close — Pedagogical Report & Benchmark'}
          </h4>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={() => setPhase('live')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A87C] px-4 py-2 text-xs font-semibold text-[#241A25] shadow-md hover:bg-[#d8bc95]"
            >
              <Bell className="h-3.5 w-3.5" />
              {fr ? 'Sonner la cloche d’ouverture' : 'Ring Opening Bell'}
            </button>
          )}
          {phase === 'live' && (
            <button
              type="button"
              onClick={closeBell}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/60 bg-[#C9A87C]/15 px-3.5 py-1.5 text-xs font-semibold text-[#C9A87C] hover:bg-[#C9A87C]/25"
            >
              <Flag className="h-3.5 w-3.5" />
              {fr ? 'Clôturer & Voir le rapport' : 'Close Bell & Report'}
            </button>
          )}
          {phase === 'closed' && (
            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#FCF7FA] hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {fr ? 'Nouvelle séance' : 'New Session'}
            </button>
          )}
        </div>
      </div>

      {phase === 'closed' ? (
        /* Cinematic Closing Pedagogical Report vs Equal-Weight Buy & Hold Benchmark */
        <div className="space-y-4 rounded-2xl border border-[#C9A87C]/45 bg-white/[0.04] p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="text-[10px] text-[#E9B5CF]">{fr ? 'Votre rendement' : 'Your Return'}</div>
              <div className={`font-mono text-base font-bold ${report.userReturnPct >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {report.userReturnPct >= 0 ? '+' : ''}{report.userReturnPct}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="text-[10px] text-[#E9B5CF]">Benchmark (Équipondéré)</div>
              <div className="font-mono text-base font-bold text-[#FCF7FA]">
                {report.benchmarkReturnPct >= 0 ? '+' : ''}{report.benchmarkReturnPct}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="text-[10px] text-[#E9B5CF]">Alpha vs Benchmark</div>
              <div className="font-mono text-base font-bold text-[#C9A87C]">
                {report.alphaVsBenchmarkPct >= 0 ? '+' : ''}{report.alphaVsBenchmarkPct}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="text-[10px] text-[#E9B5CF]">Max Drawdown</div>
              <div className="font-mono text-base font-bold text-rose-300">-{report.maxDrawdownPct}%</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="text-[10px] text-[#E9B5CF]">Sharpe · Vol</div>
              <div className="font-mono text-base font-bold text-[#FCF7FA]">{report.sharpeRatio} · {report.annualizedVolPct}%</div>
            </div>
            <div className="rounded-xl border border-[#C9A87C]/50 bg-[#702D4B]/40 p-3">
              <div className="text-[10px] text-[#C9A87C]">{fr ? 'Score Maîtrise Risque' : 'Risk Control Score'}</div>
              <div className="font-mono text-base font-bold text-[#FCF7FA]">{report.riskControlScore}/100</div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#FCF7FA]">
            {fr ? report.verdictFr : report.verdictEn}
          </p>
          <p className="font-mono text-[10px] text-[#E9B5CF]">
            {fr ? 'Simulation pédagogique uniquement — aucun argent réel, aucun courtier connecté.' : 'Pedagogical simulation only — no real money, no connected broker.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Asset selector + Candlesticks + Buy/Sell */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {SIMULATED_ASSETS.map((a) => {
              const px = prices[a.symbol] ?? a.basePrice;
              const chg = ((px - a.basePrice) / a.basePrice) * 100;
              return (
                <button
                  key={a.symbol}
                  type="button"
                  onClick={() => setSelectedSymbol(a.symbol)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    selectedSymbol === a.symbol ? 'border-[#C9A87C] bg-[#C9A87C]/15' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex justify-between text-[11px] font-mono">
                    <strong className="text-[#FCF7FA]">{a.symbol}</strong>
                    <span className={chg >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{chg >= 0 ? '+' : ''}{chg.toFixed(1)}%</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#E9B5CF]">{px.toFixed(1)} MAD · {positions[a.symbol]?.shares ?? 0} {fr ? 'titres' : 'sh'}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3 lg:col-span-2">
              <div className="mb-1 flex justify-between font-mono text-[11px] text-[#C9A87C]">
                <span>{selectedSymbol} · {prices[selectedSymbol]?.toFixed(2)} MAD</span>
                <span>{lastShock ? (fr ? lastShock.labelFr : lastShock.labelEn) : (fr ? 'Chandeliers OHLC simulés' : 'Simulated OHLC Candles')}</span>
              </div>
              <svg viewBox="0 0 460 136" className="h-36 w-full" role="img" aria-label="90s Market Candlestick Chart">
                {activeCandles.map((c, i) => {
                  const x = 16 + i * (428 / Math.max(1, activeCandles.length));
                  const up = c.close >= c.open;
                  const col = up ? '#6EE7B7' : '#FDA4AF';
                  const top = yC(Math.max(c.open, c.close));
                  const bot = yC(Math.min(c.open, c.close));
                  return (
                    <g key={c.step}>
                      <line x1={x} y1={yC(c.high)} x2={x} y2={yC(c.low)} stroke={col} strokeWidth="1.4" />
                      <rect x={x - 5} y={top} width="10" height={Math.max(2, bot - top)} rx="1.5" fill={col} />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/25 p-3">
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[#C9A87C]">
                  Cash: {cash.toLocaleString('fr-FR')} MAD
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={phase !== 'live'}
                    onClick={() => trade('buy', 20)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-400/90 py-2 text-xs font-semibold text-[#0B1F16] disabled:opacity-40"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    {fr ? 'Acheter 20' : 'Buy 20'}
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'live' || (positions[selectedSymbol]?.shares ?? 0) < 20}
                    onClick={() => trade('sell', 20)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-400/90 py-2 text-xs font-semibold text-[#240B14] disabled:opacity-40"
                  >
                    <TrendingDown className="h-3.5 w-3.5" />
                    {fr ? 'Vendre 20' : 'Sell 20'}
                  </button>
                </div>
              </div>

              <div className="mt-3 border-t border-white/10 pt-2">
                <div className="mb-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#E9B5CF]">
                  <Zap className="h-3 w-3 text-[#C9A87C]" />
                  {fr ? 'Événements macro' : 'Macro Shocks'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MACRO_SHOCK_EVENTS.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      disabled={phase !== 'live'}
                      onClick={() => {
                        setLastShock(ev);
                        tickMarket(ev);
                      }}
                      className="rounded-full border border-[#C9A87C]/40 bg-[#C9A87C]/10 px-2.5 py-1 text-[10px] text-[#FCF7FA] hover:bg-[#C9A87C]/25 disabled:opacity-40"
                    >
                      {fr ? ev.labelFr : ev.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
