import React, { Suspense, lazy, useState } from 'react';
import { Building2, Clock, Compass, FileSearch, Network, Sparkles, TrendingUp } from 'lucide-react';
import { Lang } from '../../data/types';
import { ShockVariableId } from '../../engines/v21Engines';
import { ButterflyEffectPanel } from './ButterflyEffectPanel';
import { MarketCityPanel } from './MarketCityPanel';
import { FinancialMysteryPanel } from './FinancialMysteryPanel';
import { Market90sPanel } from '../v20/Market90sPanel';
import { FinancialTimeMachinePanel } from '../v20/FinancialTimeMachinePanel';
import { ActuarialWorldPanel } from '../galaxy/ActuarialWorldPanel';

const LivingSculpture3D = lazy(() =>
  import('../v20/LivingSculpture3D').then((m) => ({ default: m.LivingSculpture3D }))
);

type ExperienceTab = 'butterfly' | 'city' | 'timemachine' | 'trading' | 'quant' | 'actuarial' | 'mystery';

interface FinancialExperienceV21Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

export const FinancialExperienceV21: React.FC<FinancialExperienceV21Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const [entered, setEntered] = useState(false);
  const [tab, setTab] = useState<ExperienceTab>('butterfly');

  // Shared Butterfly <-> Market City macro scenario state
  const [shockVar, setShockVar] = useState<ShockVariableId>('interestRates');
  const [shockIntensity, setShockIntensity] = useState<number>(1.0);
  const [actSolved, setActSolved] = useState(false);

  const TABS: { id: ExperienceTab; label: string; icon: React.ReactNode }[] = [
    { id: 'butterfly', label: 'The Butterfly Effect', icon: <Network className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'city', label: 'Market City', icon: <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'timemachine', label: 'Time Machine', icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'trading', label: 'Market 90s', icon: <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'quant', label: 'Quant Lab', icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'actuarial', label: 'Actuarial Lab', icon: <Compass className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: 'mystery', label: 'Financial Mystery', icon: <FileSearch className="h-3.5 w-3.5" aria-hidden="true" /> },
  ];

  return (
    <section
      id="chapter-04"
      aria-label="04 — THE FINANCIAL EXPERIENCE"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-8 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          04 · THE FINANCIAL EXPERIENCE · ONE COHERENT UNIVERSE
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Expérimentez la finance ' : 'Experience finance '}
          <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
            {fr ? 'en temps réel.' : 'in living motion.'}
          </span>
        </h2>
        <p className="mt-2 text-sm text-[#3E2736] dark:text-[#F0E3EA]">
          {fr
            ? 'The Butterfly Effect, Market City 3D/2D, Financial Time Machine, Séance 90s, Quant & Actuarial Labs et Financial Mystery — unifiés dans une seule interface chargée à la demande.'
            : 'The Butterfly Effect, Market City 3D/2D, Financial Time Machine, 90s Trading, Quant & Actuarial Labs, and Financial Mystery — unified in one lazy-loaded interface.'}
        </p>
      </div>

      <div className="overflow-hidden rounded-[30px] border border-[#E9B5CF]/50 bg-gradient-to-br from-[#241A25] via-[#321C2E] to-[#1C111E] p-5 text-[#FCF7FA] shadow-[0_24px_70px_rgba(36,26,37,0.28)] sm:p-7">
        {!entered ? (
          <div className="flex flex-col items-start justify-between gap-6 py-4 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/55 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#C9A87C]">
                THE FINANCIAL EXPERIENCE · 0 OCTET 3D AVANT CLIC
              </span>
              <h3 className="font-serif text-2xl font-medium sm:text-3xl">
                {fr
                  ? 'Choisissez votre porte d’entrée : Réseau systémique, Ville 3D ou Enquête financière.'
                  : 'Choose your entry point: Systemic Network, 3D Market City, or Financial Mystery.'}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => { setEntered(true); setTab('butterfly'); }}
                className="rounded-full bg-[#C9A87C] px-5 py-3 text-xs font-semibold text-[#241A25] shadow-md hover:bg-[#d8bc95]"
              >
                The Butterfly Effect
              </button>
              <button
                type="button"
                onClick={() => { setEntered(true); setTab('city'); }}
                className="rounded-full border border-[#E9B5CF]/60 bg-white/5 px-5 py-3 text-xs font-semibold text-[#FCF7FA] hover:bg-white/15"
              >
                Market City 3D
              </button>
              <button
                type="button"
                onClick={() => { setEntered(true); setTab('mystery'); }}
                className="rounded-full border border-[#E9B5CF]/60 bg-white/5 px-5 py-3 text-xs font-semibold text-[#FCF7FA] hover:bg-white/15"
              >
                Financial Mystery
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Shared Unified Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="The Financial Experience modules">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                      tab === t.id
                        ? 'border-[#C9A87C] bg-[#C9A87C] text-[#241A25]'
                        : 'border-white/15 bg-white/5 text-[#FCF7FA] hover:bg-white/15'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#F5DCE7] hover:bg-white/10"
              >
                {fr ? 'Réduire' : 'Collapse'}
              </button>
            </div>

            {tab === 'butterfly' && (
              <ButterflyEffectPanel
                lang={lang}
                variable={shockVar}
                setVariable={setShockVar}
                intensity={shockIntensity}
                setIntensity={setShockIntensity}
              />
            )}
            {tab === 'city' && <MarketCityPanel lang={lang} variable={shockVar} intensity={shockIntensity} />}
            {tab === 'timemachine' && <FinancialTimeMachinePanel lang={lang} />}
            {tab === 'trading' && <Market90sPanel lang={lang} />}
            {tab === 'quant' && (
              <div className="space-y-3">
                <p className="font-mono text-[11px] text-[#C9A87C]">
                  QUANTITATIVE LAB · SURFACE DE VOLATILITÉ 3D (THREE.JS LAZY-LOADED)
                </p>
                <Suspense fallback={<div className="flex h-[280px] items-center justify-center font-mono text-xs">Loading Quant 3D...</div>}>
                  <LivingSculpture3D mode="volatility-surface" volatility={18} expectedReturn={9.5} correlation={0.3} />
                </Suspense>
              </div>
            )}
            {tab === 'actuarial' && (
              <ActuarialWorldPanel lang={lang} questCompleted={actSolved} onCompleteQuest={() => setActSolved(true)} />
            )}
            {tab === 'mystery' && <FinancialMysteryPanel lang={lang} onSelectProject={onSelectProject} />}
          </div>
        )}
      </div>
    </section>
  );
};
