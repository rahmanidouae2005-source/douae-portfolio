import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Building2, Check, Layers, Plus } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  CitySector,
  ShockVariableId,
  buildMarketCity,
  evaluateCityPortfolio,
} from '../../engines/v21Engines';

const MarketCity3D = lazy(() =>
  import('./MarketCity3D').then((m) => ({ default: m.MarketCity3D }))
);

interface MarketCityPanelProps {
  lang: Lang;
  variable: ShockVariableId;
  intensity: number;
}

const SECTORS: (CitySector | 'ALL')[] = [
  'ALL',
  'Banque & Finance',
  'Industrie & Matières',
  'Tech & Télécoms',
  'Infrastructures',
];

export const MarketCityPanel: React.FC<MarketCityPanelProps> = ({ lang, variable, intensity }) => {
  const fr = lang === 'fr';
  const [sector, setSector] = useState<CitySector | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string>('atw-sim');
  const [portfolioIds, setPortfolioIds] = useState<string[]>(['atw-sim', 'prt-sim']);
  const [use2D, setUse2D] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const { buildings } = useMemo(() => buildMarketCity(variable, intensity, sector), [variable, intensity, sector]);
  const active = buildings.find((b) => b.id === selectedId) ?? buildings[0];
  const pf = useMemo(() => evaluateCityPortfolio(buildings, portfolioIds), [buildings, portfolioIds]);

  const togglePortfolio = (id: string) => {
    setPortfolioIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A87C]">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            MARKET CITY — FINANCIAL DATA IN MOTION (SIMULÉ)
          </span>
          <p className="mt-0.5 text-xs text-[#E8D4DF]">
            {fr
              ? 'Hauteur = Capitalisation simulée (Md MAD) · Couleur = Performance · Pulsation = Volume. Synchronisé au scénario Butterfly Effect.'
              : 'Height = Simulated Market Cap (Bn MAD) · Color = Performance · Pulse = Volume. Linked to the Butterfly Effect scenario.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUse2D((v) => !v)}
          className="rounded-full border border-[#C9A87C]/60 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold text-[#FCF7FA] hover:bg-white/15"
        >
          {use2D ? (fr ? 'Passer en Ville 3D' : 'Switch to 3D City') : (fr ? 'Vue Skyline 2D' : '2D Skyline View')}
        </button>
      </div>

      {/* Sector Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SECTORS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSector(s)}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              sector === s
                ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
            }`}
          >
            {s === 'ALL' ? (fr ? 'Tous les secteurs' : 'All Sectors') : s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3D City or Accessible 2D Skyline */}
        <div className="lg:col-span-8">
          {!use2D ? (
            <Suspense
              fallback={
                <div className="flex h-[300px] items-center justify-center rounded-2xl border border-white/10 bg-[#150C18] font-mono text-xs text-[#F5DCE7]">
                  Loading Market City 3D...
                </div>
              }
            >
              <MarketCity3D buildings={buildings} selectedId={active?.id ?? ''} onSelect={setSelectedId} height={300} />
            </Suspense>
          ) : (
            <div className="flex h-[300px] items-end gap-3 rounded-2xl border border-white/10 bg-[#150C18] p-5">
              {buildings.map((b) => {
                const hPct = Math.max(18, Math.min(100, (b.marketCapBnMAD / 105) * 100));
                const barColor = b.perfPct >= 1 ? 'bg-emerald-500' : b.perfPct <= -0.8 ? 'bg-rose-500' : 'bg-[#C9A87C]';
                const sel = b.id === active?.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[10px] text-[#FCF7FA]">{b.perfPct >= 0 ? `+${b.perfPct}%` : `${b.perfPct}%`}</span>
                    <div
                      style={{ height: `${hPct}%` }}
                      className={`w-full rounded-t-xl transition ${barColor} ${sel ? 'ring-2 ring-[#FCF7FA]' : 'opacity-80 group-hover:opacity-100'}`}
                    />
                    <span className="font-mono text-[10px] font-bold text-[#F5DCE7]">{b.ticker}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Point-and-click asset bar below canvas for accessibility & quick comparison */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {buildings.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                  b.id === active?.id
                    ? 'border-[#FCF7FA] bg-[#702D4B] text-[#FCF7FA]'
                    : 'border-white/15 bg-white/5 text-[#E8D4DF] hover:bg-white/15'
                }`}
              >
                {b.ticker} · {b.perfPct >= 0 ? `+${b.perfPct}%` : `${b.perfPct}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Asset Inspector + Fictional Portfolio Builder */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 lg:col-span-4">
          {active && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#C9A87C]">{active.ticker}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#F5DCE7]">{active.sector}</span>
              </div>
              <h4 className="font-serif text-lg font-medium text-[#FCF7FA]">{fr ? active.nameFr : active.nameEn}</h4>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="rounded-xl bg-white/5 p-2">
                  <span className="block text-[9px] text-[#E9B5CF]">Cap. (Sim.)</span>
                  <strong>{active.marketCapBnMAD} Md MAD</strong>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <span className="block text-[9px] text-[#E9B5CF]">Perf. (Sim.)</span>
                  <strong className={active.perfPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {active.perfPct >= 0 ? `+${active.perfPct}%` : `${active.perfPct}%`}
                  </strong>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <span className="block text-[9px] text-[#E9B5CF]">Vol. / Beta</span>
                  <strong>{active.volumeM}M · β {active.beta}</strong>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <span className="block text-[9px] text-[#E9B5CF]">P/E (Sim.)</span>
                  <strong>{active.peRatio}×</strong>
                </div>
              </div>

              {/* Sparkline */}
              <svg viewBox="0 0 220 46" className="h-12 w-full rounded-xl bg-[#150C18] p-1.5" aria-hidden="true">
                <polyline
                  fill="none"
                  stroke={active.perfPct >= 0 ? '#34D399' : '#FB7185'}
                  strokeWidth="2.2"
                  points={active.sparkline
                    .map((val, i) => {
                      const min = Math.min(...active.sparkline);
                      const max = Math.max(...active.sparkline);
                      const x = 6 + (i / (active.sparkline.length - 1)) * 208;
                      const y = 38 - ((val - min) / (max - min || 1)) * 30;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              </svg>

              <button
                type="button"
                onClick={() => togglePortfolio(active.id)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#C9A87C] bg-[#C9A87C] px-3 py-2 text-xs font-semibold text-[#241A25] hover:bg-[#d8bc95]"
              >
                {portfolioIds.includes(active.id) ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>
                  {portfolioIds.includes(active.id)
                    ? fr ? 'Retirer du portefeuille fictif' : 'Remove from fictional portfolio'
                    : fr ? 'Ajouter au portefeuille fictif' : 'Add to fictional portfolio'}
                </span>
              </button>
            </div>
          )}

          {/* Fictional Portfolio Summary */}
          <div className="rounded-xl border border-[#C9A87C]/35 bg-[#702D4B]/30 p-3 text-xs">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-[#C9A87C]">
              <span className="inline-flex items-center gap-1"><Layers className="h-3 w-3" /> {fr ? 'PORTEFEUILLE FICTIF' : 'FICTIONAL PORTFOLIO'}</span>
              <span>{pf.count} {fr ? 'actifs' : 'assets'} · {pf.sectorCount} {fr ? 'sect.' : 'sect.'}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-xs text-[#FCF7FA]">
              <span>Perf. moy.: <strong className={pf.weightedPerfPct >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{pf.weightedPerfPct >= 0 ? `+${pf.weightedPerfPct}%` : `${pf.weightedPerfPct}%`}</strong></span>
              <span>β moy.: <strong>{pf.avgBeta}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
