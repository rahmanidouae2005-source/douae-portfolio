import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bookmark,
  BookOpen,
  Check,
  Download,
  Layers,
  MessageSquareHeart,
  Plus,
  QrCode,
  Share2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { MarketExperiencePanelV24 } from './MarketExperiencePanelV24';
import {
  AssetClassId,
  buildFinancialWorld,
  decodeWorldShareParams,
  DEFAULT_WORLD_WEIGHTS,
  encodeWorldShareParams,
  WORLD_SCENARIOS_V24,
  WorldScenarioId,
} from '../../engines/v24Engines';
import { MYSTERY_DOSSIERS } from '../../engines/v21Engines';
import { isSupabaseConfigured } from '../../services/supabaseClient';

interface FinancialWorldV24Props {
  lang: Lang;
}

type HubTab = 'none' | 'audit' | 'share' | 'guestbook' | 'live';

export const FinancialWorldV24: React.FC<FinancialWorldV24Props> = ({ lang }) => {
  const [weights, setWeights] = useState<Record<AssetClassId, number>>(() => {
    if (typeof window !== 'undefined') {
      const decoded = decodeWorldShareParams(window.location.search);
      if (decoded) return decoded.weights;
    }
    return { ...DEFAULT_WORLD_WEIGHTS };
  });
  const [scenarioId, setScenarioId] = useState<WorldScenarioId>(() => {
    if (typeof window !== 'undefined') {
      const decoded = decodeWorldShareParams(window.location.search);
      if (decoded) return decoded.scenarioId;
    }
    return 'baseline';
  });
  const [view3D, setView3D] = useState(true);
  const [labTab, setLabTab] = useState<'portfolio' | 'market'>('portfolio');
  const [expertMode, setExpertMode] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<{
    label: string;
    weights: Record<AssetClassId, number>;
    endingMad: number;
    volPct: number;
    sharpe: number;
  } | null>(null);
  const [hubTab, setHubTab] = useState<HubTab>('none');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [liveChoice, setLiveChoice] = useState<WorldScenarioId | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const world = useMemo(
    () => buildFinancialWorld({ weights, scenarioId, horizonYears: 5 }),
    [weights, scenarioId]
  );

  // Lazy-generate QR code only when Live Audience tab is opened
  useEffect(() => {
    if (hubTab !== 'live' || qrDataUrl) return;
    let active = true;
    void import('qrcode').then((QRCode) => {
      const url = typeof window !== 'undefined' ? window.location.origin + '/#chapter-04' : 'https://douae-portfolio.vercel.app/#chapter-04';
      void QRCode.toDataURL(url, { width: 156, margin: 1, color: { dark: '#702D4B', light: '#FAF6F0' } }).then((uri) => {
        if (active) setQrDataUrl(uri);
      });
    });
    return () => {
      active = false;
    };
  }, [hubTab, qrDataUrl]);

  const updateAsset = (id: AssetClassId, value: number) => {
    setWeights((prev) => ({ ...prev, [id]: Math.max(0, Math.min(100, value)) }));
  };

  const removeAsset = (id: AssetClassId) => {
    setWeights((prev) => {
      const nonZero = Object.values(prev).filter((v) => v > 0).length;
      if (nonZero <= 1) return prev;
      return { ...prev, [id]: 0 };
    });
  };

  const addAsset = (id: AssetClassId) => {
    setWeights((prev) => ({ ...prev, [id]: 20 }));
  };

  const handleCopyShareUrl = async () => {
    const q = encodeWorldShareParams(weights, scenarioId);
    const url = window.location.origin + window.location.pathname + '?' + q + '#chapter-04';
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    } catch {
      window.history.replaceState(null, '', '?' + q + '#chapter-04');
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    }
  };

  const handleDownloadRecapPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FAF6F0';
    ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = '#702D4B';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 920, 500);

    ctx.fillStyle = '#702D4B';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('DOUAE RAHMANI — BUILD YOUR FINANCIAL WORLD', 48, 76);

    ctx.fillStyle = '#5D4655';
    ctx.font = '15px monospace';
    ctx.fillText(
      'SIMULATION PEDAGOGIQUE (100 000 MAD FICTIFS) · SCENARIO: ' + world.scenario.labelFr.toUpperCase(),
      48,
      110
    );

    ctx.fillStyle = '#241A25';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(
      world.endingValueMad.toLocaleString('fr-FR') + ' MAD  (' + (world.pnlPct >= 0 ? '+' : '') + world.pnlPct + '%)',
      48,
      172
    );

    ctx.font = '16px monospace';
    ctx.fillStyle = '#5D4655';
    ctx.fillText(
      'Volatilite: ' + world.annualizedVolPct + '%   |   VaR 95%: ' + world.var95Mad.toLocaleString('fr-FR') + ' MAD   |   Sharpe: ' + world.sharpeRatio,
      48,
      208
    );

    let y = 264;
    for (const a of world.allocations) {
      ctx.fillStyle = '#241A25';
      ctx.font = '15px sans-serif';
      ctx.fillText(a.asset.labelFr + ' : ' + a.weightPct + '% (' + a.amountMad.toLocaleString('fr-FR') + ' MAD)', 48, y);
      ctx.fillStyle = '#F5DCE7';
      ctx.fillRect(420, y - 14, 460, 16);
      ctx.fillStyle = a.asset.color;
      ctx.fillRect(420, y - 14, Math.max(4, (a.weightPct / 100) * 460), 16);
      y += 42;
    }

    ctx.fillStyle = '#702D4B';
    ctx.font = '12px monospace';
    ctx.fillText('Simulation pedagogique a hypotheses documentees — aucun courtage reel.', 48, 496);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'douae-rahmani-financial-world-recap.png';
    a.click();
  };

  // SVG P&L trajectory coordinates
  const trajW = 440;
  const trajH = 148;
  const allVals = world.trajectory.flatMap((t) => [t.portfolioMad, t.benchmarkMad]);
  const minV = Math.min(...allVals) * 0.96;
  const maxV = Math.max(...allVals) * 1.04;
  const tx = (yr: number) => 36 + (yr / world.horizonYears) * (trajW - 56);
  const ty = (v: number) => trajH - 24 - ((v - minV) / Math.max(1, maxV - minV)) * (trajH - 42);
  const portPath = world.trajectory.map((t, i) => (i === 0 ? 'M' : 'L') + tx(t.year).toFixed(1) + ' ' + ty(t.portfolioMad).toFixed(1)).join(' ');
  const benchPath = world.trajectory.map((t, i) => (i === 0 ? 'M' : 'L') + tx(t.year).toFixed(1) + ' ' + ty(t.benchmarkMad).toFixed(1)).join(' ');

  const removedAssets = world.allocations.filter((a) => a.weightPct === 0);
  const selectedDoc = MYSTERY_DOSSIERS.find((d) => d.id === selectedDocId);

  return (
    <section id="chapter-04" className="py-16 lg:py-20 bg-ivory border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy font-semibold">
              04 · Build Your Financial World · 100 000 MAD Fictifs
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight">
              Construisez votre portefeuille,{' '}
              <span className="italic font-normal text-burgundy">déclenchez l’effet papillon.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLabTab((t) => (t === 'portfolio' ? 'market' : 'portfolio'))}
              className={`rounded-full px-4 py-2 text-xs font-semibold border transition-colors ${
                labTab === 'market' ? 'bg-burgundy text-pearl border-burgundy' : 'bg-white text-burgundy border-burgundy/30 hover:bg-burgundy/10'
              }`}
            >
              {labTab === 'market'
                ? (lang === 'fr' ? '← Portefeuille 3D & Butterfly' : '← 3D Portfolio & Butterfly')
                : (lang === 'fr' ? '🔔 The Market Experience' : '🔔 The Market Experience')}
            </button>
            <button
              type="button"
              onClick={() => setExpertMode((e) => !e)}
              aria-pressed={expertMode}
              className={`rounded-full px-3.5 py-2 font-mono text-[11px] font-semibold border transition-colors ${
                expertMode ? 'bg-burgundy text-pearl border-burgundy' : 'bg-white text-burgundy border-burgundy/25 hover:bg-burgundy/10'
              }`}
            >
              {expertMode ? (lang === 'fr' ? 'Mode Expert : ON' : 'Expert Mode: ON') : (lang === 'fr' ? 'Mode Simple → Expert' : 'Simple → Expert')}
            </button>
            <button
              type="button"
              onClick={() => setView3D((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border border-line bg-white text-ink hover:border-burgundy/40"
            >
              <Layers className="w-3.5 h-3.5 text-burgundy" />
              <span>{view3D ? (lang === 'fr' ? 'Tours 3D (actif)' : '3D Towers (on)') : lang === 'fr' ? 'Vue 2D Barres' : '2D Bar View'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setSavedSnapshot({
                  label: world.scenario.labelFr + ' (' + world.allocations.filter((a) => a.weightPct > 0).length + ' actifs)',
                  weights: { ...weights },
                  endingMad: world.endingValueMad,
                  volPct: world.annualizedVolPct,
                  sharpe: world.sharpeRatio,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border border-burgundy/30 bg-pearl text-burgundy hover:bg-burgundy hover:text-pearl transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Mémoriser pour comparer' : 'Save to Compare'}</span>
            </button>
          </div>
        </div>

        {labTab === 'market' && <MarketExperiencePanelV24 lang={lang} expertMode={expertMode} />}

        {/* Main Playable Workbench */}
        <div className="rounded-3xl bg-white border border-line/80 shadow-sm p-6 lg:p-8 space-y-7">
          {/* Scenario selector */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy font-semibold">
                {lang === 'fr' ? '1. Déclencher un scénario économique' : '1. Trigger an Economic Scenario'}
              </span>
              <span className="text-[11px] font-mono text-muted">
                {lang === 'fr' ? 'Simulation pédagogique · Capital fictif 100 000 MAD' : 'Pedagogical simulation · Fictional 100,000 MAD'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {WORLD_SCENARIOS_V24.map((sc) => {
                const active = sc.id === scenarioId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setScenarioId(sc.id)}
                    className={
                      'px-3 py-2.5 rounded-2xl border text-left transition-all text-xs font-medium ' +
                      (active
                        ? 'bg-burgundy text-pearl border-burgundy shadow-sm'
                        : 'bg-pearl/60 text-ink border-line hover:border-burgundy/40')
                    }
                  >
                    {lang === 'fr' ? sc.labelFr : sc.labelEn}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted">
              {lang === 'fr' ? world.scenario.triggerFr : world.scenario.triggerEn}{' '}
              <span className="italic">({lang === 'fr' ? world.scenario.assumptionFr : world.scenario.assumptionEn})</span>
            </p>
          </div>

          {/* 3D Asset Towers (Left) + Allocation Sliders (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 3D Isometric Structures (height = portfolio weight) + 2D fallback */}
            <div className="lg:col-span-6 rounded-2xl bg-gradient-to-b from-pearl to-ivory border border-line/80 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between text-[11px] font-mono text-burgundy">
                <span>{lang === 'fr' ? 'Hauteur = poids dans le portefeuille (%)' : 'Height = portfolio weight (%)'}</span>
                <span>100 000 MAD</span>
              </div>

              <div className="h-52 flex items-end justify-around gap-3 pt-6 pb-2 px-2">
                {world.allocations.map((alloc) => {
                  const hPct = Math.max(8, Math.min(100, alloc.weightPct * 1.45));
                  return (
                    <div key={alloc.asset.id} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                      <span className="text-[11px] font-mono font-semibold text-ink">{alloc.weightPct}%</span>
                      <div className="w-full max-w-[68px] flex-1 flex items-end justify-center">
                        <div
                          className="w-full rounded-t-xl relative transition-all duration-500"
                          style={{
                            height: hPct + '%',
                            backgroundColor: alloc.asset.color,
                            opacity: alloc.weightPct === 0 ? 0.18 : 0.92,
                            transform: view3D ? 'perspective(400px) rotateY(-14deg) skewY(-3deg)' : undefined,
                            boxShadow: view3D ? '6px 8px 16px rgba(112, 45, 75, 0.18)' : undefined,
                          }}
                          title={alloc.asset.labelFr + ' : ' + alloc.weightPct + '% (' + alloc.amountMad.toLocaleString('fr-FR') + ' MAD)'}
                        >
                          {view3D && alloc.weightPct > 0 && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-2.5 rounded-t-xl bg-white/30"
                            />
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-muted text-center truncate w-full">
                        {lang === 'fr' ? alloc.asset.shortFr : alloc.asset.shortEn}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* P&L vs Educational 60/40 Benchmark Chart */}
              <div className="pt-3 border-t border-line/70 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-burgundy font-semibold">{lang === 'fr' ? 'Trajectoire P&L (5 ans)' : '5-Year P&L Trajectory'}</span>
                  <span className="text-muted">
                    — {lang === 'fr' ? 'Portefeuille' : 'Portfolio'} · - - Benchmark 60/40
                  </span>
                </div>
                <svg viewBox={'0 0 ' + trajW + ' ' + trajH} className="w-full h-32" role="img" aria-label="Courbe P&L portefeuille contre benchmark 60/40">
                  <path d={benchPath} fill="none" stroke="#C9A87C" strokeWidth="2" strokeDasharray="5 4" />
                  <path d={portPath} fill="none" stroke="#702D4B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  {world.trajectory.map((t) => (
                    <circle key={t.year} cx={tx(t.year)} cy={ty(t.portfolioMad)} r="3" fill="#702D4B" />
                  ))}
                  <text x={36} y={trajH - 6} fontSize="9" fill="#5D4655" fontFamily="monospace">t0</text>
                  <text x={trajW - 36} y={trajH - 6} fontSize="9" fill="#5D4655" fontFamily="monospace">+{world.horizonYears}a</text>
                </svg>
              </div>
            </div>

            {/* Interactive Allocation Controls + Live Risk Metrics */}
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl bg-ivory border border-burgundy/25 p-3">
                  <div className="text-[10px] font-mono text-muted uppercase">{lang === 'fr' ? 'Valeur 5 ans' : '5y Value'}</div>
                  <div className="font-serif text-xl text-burgundy font-semibold">
                    {world.endingValueMad.toLocaleString('fr-FR')}
                  </div>
                  <div className="text-[10px] font-mono text-ink">
                    {world.pnlPct >= 0 ? '+' : ''}{world.pnlPct}% MAD
                  </div>
                </div>
                <div className="rounded-2xl bg-pearl/70 border border-line p-3">
                  <div className="text-[10px] font-mono text-muted uppercase">{lang === 'fr' ? 'Volatilité' : 'Volatility'}</div>
                  <div className="font-mono text-lg text-ink font-semibold">{world.annualizedVolPct}%</div>
                  <div className="text-[10px] text-muted">Sharpe {world.sharpeRatio}</div>
                </div>
                <div className="rounded-2xl bg-pearl/70 border border-line p-3">
                  <div className="text-[10px] font-mono text-muted uppercase">VaR 95% (1a)</div>
                  <div className="font-mono text-lg text-burgundy font-semibold">
                    -{world.var95Mad.toLocaleString('fr-FR')}
                  </div>
                  <div className="text-[10px] text-muted">MAD</div>
                </div>
                <div className="rounded-2xl bg-pearl/70 border border-line p-3">
                  <div className="text-[10px] font-mono text-muted uppercase">vs 60/40</div>
                  <div className="font-mono text-lg text-ink font-semibold">
                    {world.alphaVsBenchmarkPct >= 0 ? '+' : ''}{world.alphaVsBenchmarkPct}%
                  </div>
                  <div className="text-[10px] text-muted">{lang === 'fr' ? 'écart 5 ans' : '5y spread'}</div>
                </div>
              </div>

              <div className="space-y-2.5">
                {world.allocations.filter((a) => a.weightPct > 0).map((alloc) => (
                  <div key={alloc.asset.id} className="rounded-xl border border-line/80 bg-pearl/40 px-3.5 py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-ink flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: alloc.asset.color }} />
                        {lang === 'fr' ? alloc.asset.labelFr : alloc.asset.labelEn}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-burgundy font-semibold">{alloc.weightPct}%</span>
                        <span className="text-muted text-[11px]">{alloc.amountMad.toLocaleString('fr-FR')} MAD</span>
                        <button
                          type="button"
                          onClick={() => removeAsset(alloc.asset.id)}
                          aria-label={(lang === 'fr' ? 'Retirer ' : 'Remove ') + alloc.asset.labelFr}
                          className="p-1 text-muted hover:text-burgundy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={weights[alloc.asset.id] ?? 0}
                      onChange={(e) => updateAsset(alloc.asset.id, Number(e.target.value))}
                      aria-label={alloc.asset.labelFr}
                      className="w-full accent-burgundy"
                    />
                  </div>
                ))}

                {removedAssets.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-muted">{lang === 'fr' ? 'Ajouter un actif :' : 'Add asset:'}</span>
                    {removedAssets.map((r) => (
                      <button
                        key={r.asset.id}
                        type="button"
                        onClick={() => addAsset(r.asset.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-burgundy/30 bg-ivory text-[11px] text-burgundy hover:bg-burgundy hover:text-pearl transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        {lang === 'fr' ? r.asset.shortFr : r.asset.shortEn}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {savedSnapshot && (
                <div className="rounded-2xl border border-champagne/70 bg-ivory p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-burgundy font-semibold">
                      {lang === 'fr' ? 'Comparaison vs composition mémorisée' : 'Comparison vs Saved Composition'}
                    </div>
                    <div className="text-ink">
                      {savedSnapshot.label} : <strong>{savedSnapshot.endingMad.toLocaleString('fr-FR')} MAD</strong> (Vol {savedSnapshot.volPct}% · Sharpe {savedSnapshot.sharpe})
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-burgundy">
                    {world.endingValueMad - savedSnapshot.endingMad >= 0 ? '+' : ''}
                    {(world.endingValueMad - savedSnapshot.endingMad).toLocaleString('fr-FR')} MAD
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Integrated Butterfly Effect: Rates -> Inflation -> Assets -> Companies -> Portfolio */}
          <div className="pt-4 border-t border-line/70 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy font-semibold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                {lang === 'fr'
                  ? 'Effet Papillon · Chaîne de propagation (Taux → Inflation → Actifs → Entreprises → Portefeuille)'
                  : 'Butterfly Effect · Causal Chain (Rates → Inflation → Assets → Corporates → Portfolio)'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {world.butterflyChain.map((node) => (
                <div key={node.id} className="rounded-2xl border border-line bg-pearl/55 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-ink">
                      {lang === 'fr' ? node.labelFr : node.labelEn}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-burgundy/20 text-burgundy font-semibold">
                      {node.deltaLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    {lang === 'fr' ? node.detailFr : node.detailEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Audience & Defense Hub (keeps page concise!) */}
          <div className="pt-4 border-t border-line/70 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'audit', icon: ShieldAlert, fr: 'Défi Audit (1 min)', en: 'Audit Challenge' },
                  { id: 'share', icon: Share2, fr: 'Partager & Télécharger PNG', en: 'Share & PNG Recap' },
                  { id: 'guestbook', icon: MessageSquareHeart, fr: 'Livre d’or digital', en: 'Digital Guestbook' },
                  { id: 'live', icon: QrCode, fr: 'Mode Soutenance (Live)', en: 'Live Audience Mode' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = hubTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHubTab(active ? 'none' : item.id)}
                    className={
                      'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ' +
                      (active
                        ? 'bg-burgundy text-pearl border-burgundy'
                        : 'bg-ivory text-ink border-line hover:border-burgundy/40')
                    }
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{lang === 'fr' ? item.fr : item.en}</span>
                  </button>
                );
              })}
            </div>

            {hubTab === 'audit' && (
              <div className="rounded-2xl border border-champagne/60 bg-ivory p-4 space-y-3">
                <p className="text-xs text-muted">
                  {lang === 'fr'
                    ? 'Mini-défi de contrôle interne : cliquez sur une pièce comptable pour repérer les anomalies 3-Way Match.'
                    : 'Internal-control mini-challenge: click a record to identify 3-Way Match anomalies.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {MYSTERY_DOSSIERS.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDocId(doc.id)}
                      className={
                        'text-left p-3 rounded-xl border text-xs transition-colors ' +
                        (selectedDocId === doc.id
                          ? doc.isAnomaly
                            ? 'bg-rose-50 border-burgundy text-burgundy'
                            : 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-white border-line text-ink hover:border-burgundy/40')
                      }
                    >
                      <div className="font-semibold">{lang === 'fr' ? doc.titleFr : doc.titleEn}</div>
                      <div className="text-[11px] text-muted mt-1 line-clamp-2">
                        {lang === 'fr' ? doc.excerptFr : doc.excerptEn}
                      </div>
                    </button>
                  ))}
                </div>
                {selectedDoc && (
                  <p className="text-xs text-burgundy font-medium">
                    {selectedDoc.isAnomaly ? (lang === 'fr' ? 'Anomalie : ' : 'Anomaly: ') : lang === 'fr' ? 'Conforme : ' : 'Clean: '}
                    {lang === 'fr' ? selectedDoc.hintFr : selectedDoc.hintEn}
                  </p>
                )}
              </div>
            )}

            {hubTab === 'share' && (
              <div className="rounded-2xl border border-line bg-pearl/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-ink">
                  {lang === 'fr'
                    ? 'Partagez cette composition exacte par lien URL ou téléchargez une carte récapitulative PNG.'
                    : 'Share this exact allocation via URL link or download a PNG experience recap card.'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-burgundy text-pearl text-xs font-medium"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? (lang === 'fr' ? 'Lien copié !' : 'Link copied!') : lang === 'fr' ? 'Copier le lien' : 'Copy Link'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRecapPng}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-burgundy/35 bg-white text-burgundy text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'fr' ? 'Télécharger récapitulatif PNG' : 'Download PNG Recap'}</span>
                  </button>
                </div>
              </div>
            )}

            {hubTab === 'guestbook' && (
              <div className="rounded-2xl border border-champagne/60 bg-ivory p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg text-ink">
                    {lang === 'fr' ? 'Livre d’or digital — Modération préalable' : 'Digital Guestbook — Pre-Moderated'}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-line font-mono text-[10px] text-burgundy">
                    {isSupabaseConfigured ? 'Modération active' : 'Désactivé (Supabase non connecté)'}
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {lang === 'fr'
                    ? 'Par transparence et sécurité (zéro faux témoignage, zéro spam), le livre d’or repose sur une table Supabase modérée (statut « pending » validé par Douae). Le backend Supabase n’étant pas encore connecté sur cette Preview, l’envoi est volontairement désactivé.'
                    : 'For transparency and safety (zero fake testimonials, zero spam), the guestbook relies on a pre-moderated Supabase table. Because Supabase is not yet connected on this Preview, submissions are intentionally disabled.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 opacity-60">
                  <input disabled placeholder={lang === 'fr' ? 'Votre nom (désactivé sans backend)' : 'Your name (disabled without backend)'} className="px-3 py-2 rounded-xl border border-line bg-white text-xs" />
                  <input disabled placeholder={lang === 'fr' ? 'Votre message (modéré avant publication)' : 'Your message (moderated before publishing)'} className="px-3 py-2 rounded-xl border border-line bg-white text-xs" />
                </div>
              </div>
            )}

            {hubTab === 'live' && (
              <div className="rounded-2xl border border-line bg-pearl/70 p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-3 flex flex-col items-center gap-2">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="QR Code vers le laboratoire financier" width={140} height={140} className="rounded-xl border border-burgundy/20 p-1 bg-ivory" />
                  ) : (
                    <div className="w-[140px] h-[140px] rounded-xl bg-ivory border border-line flex items-center justify-center text-xs text-muted">QR...</div>
                  )}
                  <span className="text-[10px] font-mono text-muted">{lang === 'fr' ? 'Scanner pour rejoindre' : 'Scan to join'}</span>
                </div>
                <div className="md:col-span-9 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg text-ink flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-burgundy" />
                      {lang === 'fr' ? 'Mode Soutenance — Scénario en direct' : 'Defense Mode — Live Scenario'}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-line font-mono text-[10px] text-burgundy">
                      {isSupabaseConfigured ? 'Synchronisation collective' : 'Mode individuel (sans Supabase)'}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    {lang === 'fr'
                      ? 'Question de soutenance : quel scénario macroéconomique tester en priorité sur ce portefeuille de 100 000 MAD ? En l’absence de backend Supabase connecté, ce vote pilote votre écran local (aucun participant fictif simulé).'
                      : 'Defense prompt: which macro scenario should we stress-test first? Without a connected Supabase backend, this vote drives your local screen only (zero simulated participants).'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {WORLD_SCENARIOS_V24.filter((s) => s.id !== 'baseline').map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setLiveChoice(sc.id);
                          setScenarioId(sc.id);
                        }}
                        className={
                          'px-3 py-1.5 rounded-full text-xs border transition-colors ' +
                          (liveChoice === sc.id
                            ? 'bg-burgundy text-pearl border-burgundy'
                            : 'bg-white text-ink border-line hover:border-burgundy/40')
                        }
                      >
                        {lang === 'fr' ? sc.labelFr : sc.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mandatory Hypothetical-Relationship Disclaimer */}
          <p className="text-[11px] text-muted border-t border-line/70 pt-3.5">
            <strong className="text-burgundy">{lang === 'fr' ? 'Simulation pédagogique : ' : 'Pedagogical simulation: '}</strong>
            {lang === 'fr' ? world.disclaimerFr : world.disclaimerEn}
          </p>
        </div>
      </div>
    </section>
  );
};
