import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw, Shield, Sparkles, TrendingUp } from 'lucide-react';
import { Lang } from '../../data/types';
import { ArcadeSettings } from '../../utils/gamification';
import { playClick, playSuccess, triggerHaptic } from '../../utils/soundFx';

interface TradingBattleGameProps {
  lang: Lang;
  settings: ArcadeSettings;
  onExit: () => void;
  onComplete: (result: { score: number; xp: number; won: boolean }) => void;
  onSelectProject: (projectId: string) => void;
}

interface AssetClass {
  id: 'bonds' | 'masi' | 'intl' | 'gold' | 'cash';
  label: { fr: string; en: string };
  baseVol: number; // annual pedagogical vol
  color: string;
}

const ASSETS: AssetClass[] = [
  { id: 'bonds', label: { fr: 'Bons du Trésor', en: 'Treasury Bonds' }, baseVol: 0.045, color: '#06b6d4' },
  { id: 'masi', label: { fr: 'Actions MASI (fictif)', en: 'MASI Equities (sim)' }, baseVol: 0.145, color: '#6366f1' },
  { id: 'intl', label: { fr: 'Actions Internationales', en: 'Global Equities' }, baseVol: 0.185, color: '#ec4899' },
  { id: 'gold', label: { fr: 'Or / Valeur Refuge', en: 'Gold / Safe Haven' }, baseVol: 0.11, color: '#f59e0b' },
  { id: 'cash', label: { fr: 'Monétaire / Liquidité', en: 'Money Market / Cash' }, baseVol: 0.012, color: '#10b981' },
];

interface MarketEvent {
  id: string;
  title: { fr: string; en: string };
  desc: { fr: string; en: string };
  returns: Record<AssetClass['id'], number>;
}

const EVENTS_POOL: MarketEvent[] = [
  {
    id: 'inflation',
    title: { fr: 'Poussée d’inflation (+2,4 %)', en: 'Inflation Spike (+2.4%)' },
    desc: { fr: 'L’or protège le capital, les obligations longues souffrent légèrement.', en: 'Gold hedges purchasing power while long bonds soften.' },
    returns: { bonds: -0.025, masi: 0.015, intl: -0.01, gold: 0.075, cash: 0.008 },
  },
  {
    id: 'rates',
    title: { fr: 'Hausse des taux directeurs (+100 bps)', en: 'Policy Rate Hike (+100 bps)' },
    desc: { fr: 'Le monétaire profite de la hausse des rendements, les actions internationales corrigent.', en: 'Money market yields rise while global growth equities pull back.' },
    returns: { bonds: -0.035, masi: -0.02, intl: -0.055, gold: 0.01, cash: 0.015 },
  },
  {
    id: 'vol-shock',
    title: { fr: 'Choc de volatilité géopolitique', en: 'Geopolitical Volatility Shock' },
    desc: { fr: 'Fuite vers la qualité : Or et Monétaire amortissent le drawdown.', en: 'Flight to safety: Gold and Cash cushion the drawdown.' },
    returns: { bonds: 0.02, masi: -0.06, intl: -0.085, gold: 0.065, cash: 0.009 },
  },
  {
    id: 'recovery',
    title: { fr: 'Reprise économique & résultats solides', en: 'Economic Recovery & Strong Earnings' },
    desc: { fr: 'Les actions MASI et internationales surperforment nettement.', en: 'MASI and Global Equities lead the rally.' },
    returns: { bonds: 0.012, masi: 0.078, intl: 0.095, gold: -0.015, cash: 0.007 },
  },
  {
    id: 'liquidity',
    title: { fr: 'Tension de liquidité bancaire', en: 'Banking Liquidity Squeeze' },
    desc: { fr: 'Les actifs risqués reculent, la diversification et le cash font la différence.', en: 'Risk assets dip; diversification and cash buffers shine.' },
    returns: { bonds: 0.018, masi: -0.035, intl: -0.045, gold: 0.035, cash: 0.011 },
  },
];

const BENCHMARK_WEIGHTS: Record<AssetClass['id'], number> = {
  bonds: 0.4,
  masi: 0.25,
  intl: 0.15,
  gold: 0.1,
  cash: 0.1,
};

export const TradingBattleGame: React.FC<TradingBattleGameProps> = ({
  lang,
  settings,
  onExit,
  onComplete,
  onSelectProject,
}) => {
  const [weights, setWeights] = useState<Record<AssetClass['id'], number>>({
    bonds: 30,
    masi: 25,
    intl: 20,
    gold: 15,
    cash: 10,
  });
  const [turn, setTurn] = useState<number>(0); // 0..5
  const [portfolioSeries, setPortfolioSeries] = useState<number[]>([100000]);
  const [benchmarkSeries, setBenchmarkSeries] = useState<number[]>([100000]);
  const [turnReturns, setTurnReturns] = useState<number[]>([]);
  const [eventLog, setEventLog] = useState<{ turn: number; event: MarketEvent; pRet: number; bRet: number }[]>([]);

  const totalRaw = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const normWeights = useMemo(() => {
    const out = {} as Record<AssetClass['id'], number>;
    for (const a of ASSETS) out[a.id] = weights[a.id] / totalRaw;
    return out;
  }, [weights, totalRaw]);

  const diversificationScore = useMemo(() => {
    const hhi = Object.values(normWeights).reduce((acc, w) => acc + w * w, 0);
    // For 5 assets, HHI in [0.2, 1.0]. Map to 0..100
    return Math.round(((1 - hhi) / 0.8) * 100);
  }, [normWeights]);

  const currentVal = portfolioSeries[portfolioSeries.length - 1];
  const benchVal = benchmarkSeries[benchmarkSeries.length - 1];
  const cumReturn = (currentVal / 100000 - 1) * 100;

  const stats = useMemo(() => {
    const estVol =
      Math.sqrt(
        ASSETS.reduce((acc, a) => acc + Math.pow(normWeights[a.id] * a.baseVol, 2), 0) +
          0.35 * normWeights.masi * normWeights.intl * 0.145 * 0.185
      ) || 0.02;
    let peak = portfolioSeries[0];
    let maxDd = 0;
    for (const v of portfolioSeries) {
      if (v > peak) peak = v;
      const dd = (peak - v) / peak;
      if (dd > maxDd) maxDd = dd;
    }
    const avgTurn = turnReturns.length ? turnReturns.reduce((a, b) => a + b, 0) / turnReturns.length : 0;
    const sharpe = ((avgTurn * 5 - 0.03) / Math.max(0.025, estVol));
    const var95 = currentVal * (1.645 * (estVol / Math.sqrt(5)));
    return { volPct: estVol * 100, maxDdPct: maxDd * 100, sharpe, var95 };
  }, [normWeights, portfolioSeries, turnReturns, currentVal]);

  const playNextTurn = () => {
    if (turn >= 5) return;
    playClick(settings.soundEnabled);
    triggerHaptic(settings.hapticEnabled, 16);

    const ev = EVENTS_POOL[turn];
    const pRet = ASSETS.reduce((acc, a) => acc + normWeights[a.id] * ev.returns[a.id], 0);
    const bRet = ASSETS.reduce((acc, a) => acc + BENCHMARK_WEIGHTS[a.id] * ev.returns[a.id], 0);
    const nextP = Math.round(currentVal * (1 + pRet));
    const nextB = Math.round(benchVal * (1 + bRet));

    const nextPSeries = [...portfolioSeries, nextP];
    const nextBSeries = [...benchmarkSeries, nextB];
    const nextReturns = [...turnReturns, pRet];

    setPortfolioSeries(nextPSeries);
    setBenchmarkSeries(nextBSeries);
    setTurnReturns(nextReturns);
    setEventLog((prev) => [...prev, { turn: turn + 1, event: ev, pRet, bRet }]);

    const nextTurn = turn + 1;
    setTurn(nextTurn);

    if (nextTurn === 5) {
      playSuccess(settings.soundEnabled);
      // Score rewards risk-adjusted mastery (Sharpe + diversification + drawdown control)
      const finalCum = nextP / 100000 - 1;
      let pk = 100000;
      let ddMax = 0;
      for (const v of nextPSeries) {
        if (v > pk) pk = v;
        ddMax = Math.max(ddMax, (pk - v) / pk);
      }
      const riskScore = Math.max(
        20,
        Math.min(100, Math.round(55 + finalCum * 220 + diversificationScore * 0.25 - ddMax * 220))
      );
      onComplete({ score: riskScore, xp: Math.round(riskScore * 1.2), won: riskScore >= 65 });
    }
  };

  const resetBattle = () => {
    setTurn(0);
    setPortfolioSeries([100000]);
    setBenchmarkSeries([100000]);
    setTurnReturns([]);
    setEventLog([]);
  };

  // SVG chart
  const chartW = 380;
  const chartH = 135;
  const pad = 20;
  const allVals = [...portfolioSeries, ...benchmarkSeries, 94000, 108000];
  const minV = Math.min(...allVals) * 0.99;
  const maxV = Math.max(...allVals) * 1.01;
  const toPath = (arr: number[]) =>
    arr
      .map((v, i) => {
        const x = pad + (i / 5) * (chartW - pad * 2);
        const y = chartH - pad - ((v - minV) / Math.max(1, maxV - minV)) * (chartH - pad * 2);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="rounded-3xl border border-emerald-500/30 bg-slate-950 text-white p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              TRADING BATTLE · 100 000 MAD ({lang === 'fr' ? 'DONNÉES SIMULÉES PÉDAGOGIQUES' : 'SIMULATED PEDAGOGICAL DATA'})
            </div>
            <h3 className="text-lg font-display font-bold">
              {lang === 'fr' ? `Gestion de Portefeuille Multi-Actifs · Tour ${turn}/5` : `Multi-Asset Portfolio Battle · Turn ${turn}/5`}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={resetBattle}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 hover:border-emerald-400"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'fr' ? 'Recommencer' : 'Restart'}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { k: lang === 'fr' ? 'Portefeuille' : 'Portfolio', v: `${currentVal.toLocaleString('fr-FR')} MAD`, c: 'text-emerald-300' },
          { k: lang === 'fr' ? 'Perf. cumulée' : 'Cum. Return', v: `${cumReturn >= 0 ? '+' : ''}${cumReturn.toFixed(2)}%`, c: cumReturn >= 0 ? 'text-cyan-300' : 'text-rose-300' },
          { k: lang === 'fr' ? 'Volatilité est.' : 'Est. Vol', v: `${stats.volPct.toFixed(1)}%`, c: 'text-indigo-300' },
          { k: 'Max Drawdown', v: `-${stats.maxDdPct.toFixed(2)}%`, c: 'text-rose-300' },
          { k: 'VaR 95% (1T)', v: `-${Math.round(stats.var95).toLocaleString('fr-FR')}`, c: 'text-amber-300' },
          { k: 'Sharpe / Div.', v: `${stats.sharpe.toFixed(2)} · ${diversificationScore}%`, c: 'text-white' },
        ].map((item) => (
          <div key={item.k} className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/70">
            <div className="text-[10px] font-mono text-slate-400">{item.k}</div>
            <div className={`text-xs sm:text-sm font-mono font-bold mt-0.5 ${item.c}`}>{item.v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Allocation Sliders */}
        <div className="lg:col-span-6 p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-emerald-300">
              {lang === 'fr' ? 'Réallocation avant le prochain choc' : 'Rebalance Before Next Market Event'}
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {lang === 'fr' ? 'Normalisé 100 %' : 'Auto-normalized 100%'}
            </span>
          </div>
          {ASSETS.map((a) => (
            <label key={a.id} className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-200">{a.label[lang]}</span>
                <span className="font-mono font-semibold" style={{ color: a.color }}>
                  {Math.round(normWeights[a.id] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={turn >= 5}
                value={weights[a.id]}
                onChange={(e) => setWeights((prev) => ({ ...prev, [a.id]: Number(e.target.value) }))}
                className="w-full accent-emerald-400"
              />
            </label>
          ))}
          {turn < 5 ? (
            <button
              type="button"
              data-testid="trading-next-turn-btn"
              onClick={playNextTurn}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {lang === 'fr' ? `Exécuter le Tour ${turn + 1}/5` : `Run Market Turn ${turn + 1}/5`}
              </span>
            </button>
          ) : (
            <div className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                <Shield className="w-4 h-4" />
                <span>
                  {lang === 'fr'
                    ? `Bataille terminée ! Valeur finale : ${currentVal.toLocaleString('fr-FR')} MAD vs Benchmark ${benchVal.toLocaleString('fr-FR')} MAD`
                    : `Battle complete! Final value: ${currentVal.toLocaleString('fr-FR')} MAD vs Benchmark ${benchVal.toLocaleString('fr-FR')} MAD`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'ipo-cash-plus', label: 'IPO Cash Plus (Finance Quantitative)' },
                  { id: 'tmsa', label: 'TMSA Tanger Med (Analyse actuarielle)' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/35 text-emerald-200 text-xs hover:bg-slate-900"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{p.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SVG Chart + Event Feed */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 text-white">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                {lang === 'fr' ? 'Votre Portefeuille vs Benchmark Équilibré' : 'Your Portfolio vs Balanced Benchmark'}
              </span>
              <span>
                <span className="text-emerald-400">— Vous</span> · <span className="text-slate-400">-- Bench</span>
              </span>
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36 overflow-visible">
              <line x1={pad} y1={chartH - pad} x2={chartW - pad} y2={chartH - pad} stroke="currentColor" strokeOpacity="0.15" />
              <path d={toPath(benchmarkSeries)} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />
              <path d={toPath(portfolioSeries)} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
            </svg>
          </div>

          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2 max-h-48 overflow-y-auto">
            <div className="text-xs font-mono uppercase text-slate-400">
              {lang === 'fr' ? 'Chronique des chocs de marché' : 'Market Shock Feed'}
            </div>
            {eventLog.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === 'fr'
                  ? 'Ajustez vos pondérations puis lancez le Tour 1 pour observer la réaction de votre portefeuille.'
                  : 'Adjust your weights then run Turn 1 to see how your portfolio reacts.'}
              </p>
            ) : (
              eventLog.map((e) => (
                <div key={e.turn} className="text-xs border-l-2 border-emerald-500/50 pl-3 py-0.5">
                  <div className="font-semibold text-white">
                    T{e.turn} · {e.event.title[lang]}
                  </div>
                  <div className="text-slate-400 text-[11px]">{e.event.desc[lang]}</div>
                  <div className="font-mono text-[11px] text-emerald-300">
                    Vous: {e.pRet >= 0 ? '+' : ''}{(e.pRet * 100).toFixed(2)}% · Bench: {e.bRet >= 0 ? '+' : ''}{(e.bRet * 100).toFixed(2)}%
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingBattleGame;
