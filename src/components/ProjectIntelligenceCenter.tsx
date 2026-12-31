import { ProjectCover } from './ProjectCover';
import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  FlaskConical,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { CaseStudy, Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';
import {
  computeIpoEventStudy,
  computeTmsaStressTest,
  computeInvestmentFinancingNpv,
  computeWorkingCapitalSensitivity,
} from '../utils/projectSandboxMath';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ProjectIntelligenceCenterProps {
  lang: Lang;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  recommendedProjectIds?: string[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onSandboxInteract?: () => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

const FLAGSHIP_IDS = ['tmsa', 'ipo-cash-plus', 'montage-financier'];

const ProjectSandbox: React.FC<{
  project: CaseStudy;
  lang: Lang;
  onInteract: () => void;
}> = ({ project, lang, onInteract }) => {
  // Modeled financial parameters in direct real-world units (no opaque 0-100 scaling)
  // IPO Event Study
  const [ipoBeta, setIpoBeta] = useState(1.0);
  const [ipoMktRet, setIpoMktRet] = useState(0.2);
  const [ipoObsRet, setIpoObsRet] = useState(1.2);

  // TMSA CAPEX Stress Test
  const [tmsaCapex, setTmsaCapex] = useState(150);
  const [tmsaOverrun, setTmsaOverrun] = useState(5);
  const [tmsaRate, setTmsaRate] = useState(4.8);

  // Investment Financing Mix
  const [finEquity, setFinEquity] = useState(45);
  const [finDebt, setFinDebt] = useState(35);
  const [finCf, setFinCf] = useState(48);

  // Working Capital (BFR)
  const [wcDso, setWcDso] = useState(60);
  const [wcDpo, setWcDpo] = useState(45);
  const [wcMargin, setWcMargin] = useState(16);

  const onChangeNum = (setter: React.Dispatch<React.SetStateAction<number>>, val: number) => {
    setter(val);
    onInteract();
  };

  if (project.id === 'ipo-cash-plus') {
    const res = computeIpoEventStudy({
      beta: ipoBeta,
      eventDayMarketReturnPct: ipoMktRet,
      eventDayObservedReturnPct: ipoObsRet,
      riskFreeDailyPct: 0.01,
    });

    return (
      <div className="space-y-4" data-testid="ipo-event-study-sandbox">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-burgundy dark:text-ivory flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-deeprose dark:text-dusty" />
            {lang === 'fr'
              ? 'Modèle illustratif : Étude d’événement IPO [-2, +2] (CAPM, AR & CAR)'
              : 'Illustrative Model: IPO Event Window [-2, +2] (CAPM, AR & CAR)'}
          </h4>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
            {lang === 'fr'
              ? 'Données pédagogiques illustratives — hors observations brutes Cash Plus'
              : 'Illustrative pedagogical data — not raw Cash Plus observations'}
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-burgundy/80 dark:text-ballet/80">
                {lang === 'fr' ? 'Bêta estimé (β)' : 'Estimated Beta (β)'}
              </span>
              <span className="font-mono font-semibold text-burgundy dark:text-ivory">
                {ipoBeta.toFixed(2)} β
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.05}
              value={ipoBeta}
              onChange={(e) => onChangeNum(setIpoBeta, Number(e.target.value))}
              className="w-full accent-deeprose"
            />
          </label>

          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-burgundy/80 dark:text-ballet/80">
                {lang === 'fr' ? 'Rendement marché t=0 (Rm)' : 'Market return t=0 (Rm)'}
              </span>
              <span className="font-mono font-semibold text-burgundy dark:text-ivory">
                {ipoMktRet >= 0 ? '+' : ''}{ipoMktRet.toFixed(2)}%
              </span>
            </div>
            <input
              type="range"
              min={-4}
              max={4}
              step={0.1}
              value={ipoMktRet}
              onChange={(e) => onChangeNum(setIpoMktRet, Number(e.target.value))}
              className="w-full accent-deeprose"
            />
          </label>

          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-burgundy/80 dark:text-ballet/80">
                {lang === 'fr' ? 'Rendement observé t=0 (Ri)' : 'Observed return t=0 (Ri)'}
              </span>
              <span className="font-mono font-semibold text-burgundy dark:text-ivory">
                {ipoObsRet >= 0 ? '+' : ''}{ipoObsRet.toFixed(2)}%
              </span>
            </div>
            <input
              type="range"
              min={-6}
              max={8}
              step={0.1}
              value={ipoObsRet}
              onChange={(e) => onChangeNum(setIpoObsRet, Number(e.target.value))}
              className="w-full accent-deeprose"
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">β (CAPM)</div>
            <div className="text-xl font-bold font-mono mt-1 text-burgundy dark:text-ivory">{res.beta.toFixed(2)}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">AR (t = 0)</div>
            <div className={`text-xl font-bold font-mono mt-1 ${res.eventDayArPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {res.eventDayArPct >= 0 ? '+' : ''}{res.eventDayArPct.toFixed(2)}%
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">CAR [-2, +2] (Σ 5 jours)</div>
            <div data-testid="ipo-car-value" className="text-xl font-bold font-mono mt-1 text-deeprose dark:text-dusty">
              {res.carPct >= 0 ? '+' : ''}{res.carPct.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Explicit 5-day observation table */}
        <div className="overflow-x-auto rounded-xl border border-ballet/70 dark:border-midnight-700">
          <table className="w-full text-xs font-mono text-left">
            <thead className="bg-pearl dark:bg-midnight-900 text-burgundy dark:text-ballet">
              <tr>
                <th className="px-3 py-2">{lang === 'fr' ? 'Jour (t)' : 'Day (t)'}</th>
                <th className="px-3 py-2">{lang === 'fr' ? 'Observé Ri' : 'Observed Ri'}</th>
                <th className="px-3 py-2">{lang === 'fr' ? 'Marché Rm' : 'Market Rm'}</th>
                <th className="px-3 py-2">{lang === 'fr' ? 'Attendu E[Ri]' : 'Expected E[Ri]'}</th>
                <th className="px-3 py-2">AR_t</th>
                <th className="px-3 py-2">CAR_t</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ballet/50 dark:divide-midnight-800 bg-white dark:bg-midnight-950/60">
              {res.days.map((d) => (
                <tr key={d.day} className={d.day === 0 ? 'bg-ballet/25 dark:bg-burgundy/20 font-semibold' : ''}>
                  <td className="px-3 py-1.5">{d.day > 0 ? `+${d.day}` : d.day}</td>
                  <td className="px-3 py-1.5">{d.observedReturnPct >= 0 ? '+' : ''}{d.observedReturnPct.toFixed(2)}%</td>
                  <td className="px-3 py-1.5">{d.marketReturnPct >= 0 ? '+' : ''}{d.marketReturnPct.toFixed(2)}%</td>
                  <td className="px-3 py-1.5">{d.expectedReturnPct >= 0 ? '+' : ''}{d.expectedReturnPct.toFixed(2)}%</td>
                  <td className={`px-3 py-1.5 ${d.abnormalReturnPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {d.abnormalReturnPct >= 0 ? '+' : ''}{d.abnormalReturnPct.toFixed(2)}%
                  </td>
                  <td className="px-3 py-1.5">{d.cumulativeAbnormalReturnPct >= 0 ? '+' : ''}{d.cumulativeAbnormalReturnPct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-burgundy/80 dark:text-ballet/80 leading-relaxed">
          {lang === 'fr'
            ? 'Formule exacte : E[Ri,t] = Rf + β·(Rm,t − Rf) avec Rf = 0,01 %/jour, AR_t = Ri,t − E[Ri,t] et CAR[-2,+2] = Σ AR_t sur les 5 séances explicites. Les jours -2, -1, +1 et +2 utilisent une série illustrative fixe tandis que t = 0 répond à vos curseurs.'
            : 'Exact formula: E[Ri,t] = Rf + β·(Rm,t − Rf) with Rf = 0.01%/day, AR_t = Ri,t − E[Ri,t], and CAR[-2,+2] = Σ AR_t across all 5 explicit trading days. Days -2, -1, +1 and +2 use a fixed illustrative series while t = 0 reflects your sliders.'}
        </p>
      </div>
    );
  }

  if (project.id === 'tmsa') {
    const res = computeTmsaStressTest({
      budgetedCapexMMad: tmsaCapex,
      costOverrunPct: tmsaOverrun,
      financingRatePct: tmsaRate,
    });
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-burgundy dark:text-ivory flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-deeprose dark:text-dusty" />
            {lang === 'fr'
              ? 'Modèle synthétique : Écart budgétaire CAPEX & stress-test DSCR'
              : 'Synthetic Model: CAPEX Budget Variance & DSCR Stress Test'}
          </h4>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-ballet bg-pearl dark:bg-midnight-900 text-burgundy dark:text-ballet">
            {lang === 'fr' ? 'Données synthétiques — aucune donnée confidentielle TMSA' : 'Synthetic data — no confidential TMSA figures'}
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'CAPEX budgété' : 'Budgeted CAPEX'}</span>
              <span className="font-mono font-semibold">{tmsaCapex} M MAD</span>
            </div>
            <input type="range" min={80} max={250} step={5} value={tmsaCapex} onChange={(e) => onChangeNum(setTmsaCapex, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'Glissement coût' : 'Cost Variance'}</span>
              <span className="font-mono font-semibold">{tmsaOverrun >= 0 ? '+' : ''}{tmsaOverrun}%</span>
            </div>
            <input type="range" min={-10} max={30} step={1} value={tmsaOverrun} onChange={(e) => onChangeNum(setTmsaOverrun, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'Taux de financement' : 'Financing Rate'}</span>
              <span className="font-mono font-semibold">{tmsaRate.toFixed(1)}%</span>
            </div>
            <input type="range" min={3} max={10} step={0.1} value={tmsaRate} onChange={(e) => onChangeNum(setTmsaRate, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'CAPEX réalisé simulé' : 'Simulated Actual CAPEX'}</div>
            <div className="text-xl font-bold font-mono mt-1 text-burgundy dark:text-ivory">{res.actualCapexMMad.toFixed(1)} M MAD</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'Écart budgétaire' : 'Budget Variance'}</div>
            <div className={`text-xl font-bold font-mono mt-1 ${res.variancePct > 10 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {res.varianceMMad >= 0 ? '+' : ''}{res.varianceMMad.toFixed(1)} M MAD ({res.variancePct >= 0 ? '+' : ''}{res.variancePct.toFixed(0)}%)
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">DSCR</div>
            <div className={`text-xl font-bold font-mono mt-1 ${res.dscr < 1.2 ? 'text-amber-700 dark:text-amber-400' : 'text-deeprose dark:text-dusty'}`}>{res.dscr.toFixed(2)}x</div>
          </div>
        </div>
      </div>
    );
  }

  if (project.id === 'montage-financier') {
    const res = computeInvestmentFinancingNpv({
      equityPct: finEquity,
      debtPct: finDebt,
      annualCashFlowKMad: finCf,
    });
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-burgundy dark:text-ivory flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-deeprose dark:text-dusty" />
            {lang === 'fr'
              ? 'Modèle : Arbitrage Fonds Propres / Dette / Crédit-Bail & VAN (CAPEX 150 kMAD, 5 ans)'
              : 'Model: Equity / Debt / Leasing Mix & 5-Year NPV (150 kMAD CAPEX)'}
          </h4>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'Part Fonds Propres' : 'Equity Share'}</span>
              <span className="font-mono font-semibold">{res.equityPct}%</span>
            </div>
            <input type="range" min={15} max={85} step={1} value={finEquity} onChange={(e) => onChangeNum(setFinEquity, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'Part Dette Bancaire' : 'Bank Debt Share'}</span>
              <span className="font-mono font-semibold">{res.debtPct}%</span>
            </div>
            <input type="range" min={5} max={70} step={1} value={finDebt} onChange={(e) => onChangeNum(setFinDebt, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
          <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
            <div className="flex justify-between text-xs mb-1.5">
              <span>{lang === 'fr' ? 'Flux annuel net' : 'Annual Cash Flow'}</span>
              <span className="font-mono font-semibold">{finCf} kMAD</span>
            </div>
            <input type="range" min={25} max={90} step={1} value={finCf} onChange={(e) => onChangeNum(setFinCf, Number(e.target.value))} className="w-full accent-deeprose" />
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'Crédit-bail résiduel' : 'Residual Leasing'}</div>
            <div className="text-xl font-bold font-mono mt-1 text-burgundy dark:text-ivory">{res.leasingPct}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">WACC (IS 20 %)</div>
            <div className="text-xl font-bold font-mono mt-1 text-deeprose dark:text-dusty">{res.waccPct.toFixed(2)}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
            <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'VAN (5 ans)' : '5-Year NPV'}</div>
            <div className={`text-xl font-bold font-mono mt-1 ${res.npvKMad >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {res.npvKMad >= 0 ? '+' : ''}{res.npvKMad.toFixed(1)} kMAD
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Corporate diagnostic / BFR sensitivity in direct units (days & %)
  const res = computeWorkingCapitalSensitivity({
    dsoDays: wcDso,
    dpoDays: wcDpo,
    ebitdaMarginPct: wcMargin,
  });

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-bold text-burgundy dark:text-ivory flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-deeprose dark:text-dusty" />
        {lang === 'fr'
          ? 'Sensibilité BFR (DSO + DIO − DPO) & Trésorerie Nette'
          : 'Working Capital (DSO + DIO − DPO) & Net Cash Sensitivity'}
      </h4>

      <div className="grid sm:grid-cols-3 gap-3">
        <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
          <div className="flex justify-between text-xs mb-1.5">
            <span>{lang === 'fr' ? 'Délai clients (DSO)' : 'Receivables (DSO)'}</span>
            <span className="font-mono font-semibold">{wcDso} {lang === 'fr' ? 'jours' : 'days'}</span>
          </div>
          <input type="range" min={30} max={120} step={1} value={wcDso} onChange={(e) => onChangeNum(setWcDso, Number(e.target.value))} className="w-full accent-deeprose" />
        </label>
        <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
          <div className="flex justify-between text-xs mb-1.5">
            <span>{lang === 'fr' ? 'Délai fournisseurs (DPO)' : 'Payables (DPO)'}</span>
            <span className="font-mono font-semibold">{wcDpo} {lang === 'fr' ? 'jours' : 'days'}</span>
          </div>
          <input type="range" min={20} max={90} step={1} value={wcDpo} onChange={(e) => onChangeNum(setWcDpo, Number(e.target.value))} className="w-full accent-deeprose" />
        </label>
        <label className="p-3 rounded-xl bg-pearl/70 dark:bg-midnight-900/60 border border-ballet/70 dark:border-midnight-700 block">
          <div className="flex justify-between text-xs mb-1.5">
            <span>{lang === 'fr' ? 'Marge EBITDA' : 'EBITDA Margin'}</span>
            <span className="font-mono font-semibold">{wcMargin}%</span>
          </div>
          <input type="range" min={5} max={30} step={1} value={wcMargin} onChange={(e) => onChangeNum(setWcMargin, Number(e.target.value))} className="w-full accent-deeprose" />
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
          <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'BFR (DIO = 28 j)' : 'BFR (DIO = 28 d)'}</div>
          <div className="text-xl font-bold font-mono mt-1 text-burgundy dark:text-ivory">{res.bfrDays} {lang === 'fr' ? 'jours' : 'days'}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
          <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'Impact trésorerie vs 45 j' : 'Cash Impact vs 45 d'}</div>
          <div className={`text-xl font-bold font-mono mt-1 ${res.cashImpactKMad >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
            {res.cashImpactKMad >= 0 ? '+' : ''}{res.cashImpactKMad.toFixed(1)} kMAD
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-midnight-900 border border-ballet/70 dark:border-midnight-700">
          <div className="text-[11px] font-mono text-burgundy/70 dark:text-ballet/70">{lang === 'fr' ? 'Marge EBITDA' : 'EBITDA Margin'}</div>
          <div className="text-xl font-bold font-mono mt-1 text-deeprose dark:text-dusty">{res.ebitdaMarginPct.toFixed(1)}%</div>
        </div>
      </div>
    </div>
  );
};

export const ProjectIntelligenceCenter: React.FC<ProjectIntelligenceCenterProps> = React.memo(({
  lang,
  selectedProjectId,
  onSelectProject,
  onSandboxInteract,
}) => {
  const { publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const [kindFilter, setKindFilter] = useState<'all' | 'internship' | 'project'>('all');
  const [modalTab, setModalTab] = useState<'case' | 'sandbox'>('case');

  const selectedProject = useMemo(
    () => CASE_STUDIES.find((c) => c.id === selectedProjectId) || null,
    [CASE_STUDIES, selectedProjectId]
  );

  const dialogRef = useFocusTrap<HTMLDivElement>(Boolean(selectedProject), () => onSelectProject(null));

  const flagshipProjects = useMemo(
    () => FLAGSHIP_IDS.map((id) => CASE_STUDIES.find((c) => c.id === id)).filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [CASE_STUDIES]
  );

  const archiveProjects = useMemo(() => {
    const rest = CASE_STUDIES.filter((c) => !FLAGSHIP_IDS.includes(c.id));
    if (kindFilter === 'all') return rest;
    return rest.filter((c) => c.kind === kindFilter);
  }, [CASE_STUDIES, kindFilter]);

  const openCase = (id: string, tab: 'case' | 'sandbox' = 'case') => {
    setModalTab(tab);
    onSelectProject(id);
  };

  return (
    <section id="projects" className="py-16 lg:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono tabular-nums" style={{ color: 'var(--lux-primary)' }}>
              {lang === 'fr' ? '01 · Travaux et expériences phares' : '01 · Flagship work and experience'}
            </p>
            <h2 className="dr-section-title mt-2" style={{ color: 'var(--lux-ink)' }}>
              {lang === 'fr' ? (<>Mes <em>projets</em></>) : (<>My <em>projects</em></>)}
            </h2>
            <p className="mt-3 text-base max-w-2xl leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr'
                ? 'Trois réalisations clés en ingénierie financière, économétrie et analyse budgétaire, accompagnées de leurs modèles interactifs vérifiés et du détail de ma contribution personnelle.'
                : 'Three flagship engagements in financial engineering, econometrics, and budget analysis, paired with verified interactive models and clear individual contributions.'}
            </p>
          </div>
        </div>

        {/* 3 Flagship Cases */}
        <div className="dr-work-grid mb-12">
          {flagshipProjects.map((item, idx) => (
            <article
              key={item.id}
              data-testid={`flagship-card-${item.id}`}
              className={`dr-study${idx === 0 ? ' dr-study-featured' : ''}`}
            >
              <div className="dr-study-art">
                <ProjectCover scene={item.vizType} />
              </div>
              <div className="dr-study-body">
              <div>
                <div className="flex items-baseline justify-between gap-3 pb-3 mb-4 border-b text-xs font-mono tabular-nums" style={{ borderColor: 'var(--lux-border)' }}>
                  <span style={{ color: 'var(--lux-primary)' }}>
                    {String(idx + 1).padStart(2, '0')} · {item.kind === 'internship'
                      ? lang === 'fr' ? 'Stage' : 'Internship'
                      : lang === 'fr' ? 'Étude empirique' : 'Empirical study'}
                  </span>
                  <span className="shrink-0" style={{ color: 'var(--lux-ink-muted)' }}>
                    {item.period[lang]}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-medium leading-snug" style={{ color: 'var(--lux-ink)' }}>
                  {item.title[lang]}
                </h3>
                <p className="text-xs font-medium mt-1" style={{ color: 'var(--lux-primary)' }}>
                  {item.organization[lang]}
                </p>

                <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                  {item.tagline[lang]}
                </p>

                <div className="mt-4 pt-3 border-t space-y-1.5 text-xs" style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}>
                  <div>
                    <strong style={{ color: 'var(--lux-ink)' }}>{lang === 'fr' ? 'Résultat clé : ' : 'Key outcome: '}</strong>
                    {item.results[lang]}
                  </div>
                  <div>
                    <strong style={{ color: 'var(--lux-ink)' }}>{lang === 'fr' ? 'Outils : ' : 'Tools: '}</strong>
                    {item.tools.slice(0, 4).join(' · ')}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openCase(item.id, 'case')}
                  className="btn-luxury-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium"
                  
                >
                  {lang === 'fr' ? 'Lire l’étude de cas' : 'Read case study'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openCase(item.id, 'sandbox')}
                  className="inline-flex items-center gap-1.5 btn-luxury-outline px-3.5 py-2 rounded-lg text-xs font-medium"
                  style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                >
                  <FlaskConical className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} />
                  {lang === 'fr' ? 'Tester le modèle' : 'Test the model'}
                </button>
              </div>
              </div>
            </article>
          ))}
        </div>

        {/* Archive & Additional Experience */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
            {lang === 'fr' ? 'Autres expériences & analyses sectorielles' : 'Additional Experience & Sector Analyses'}
          </h3>
          <div className="inline-flex items-center gap-1.5 p-1 rounded-full border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
            {([
              { id: 'all', fr: 'Tout', en: 'All' },
              { id: 'internship', fr: 'Stages', en: 'Internships' },
              { id: 'project', fr: 'Projets', en: 'Projects' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setKindFilter(f.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  kindFilter === f.id
                    ? 'bg-burgundy text-ivory'
                    : 'text-burgundy/80 dark:text-ballet/80 hover:text-burgundy'
                }`}
              >
                {lang === 'fr' ? f.fr : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {archiveProjects.map((item) => (
            <article key={item.id} className="dr-study dr-study-compact">
              <div className="dr-study-art">
                <ProjectCover scene={item.vizType} />
              </div>
              <div className="dr-study-body">
              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-2" style={{ color: 'var(--lux-ink-muted)' }}>
                  <span>{item.kind === 'internship' ? (lang === 'fr' ? 'Stage' : 'Internship') : (lang === 'fr' ? 'Projet' : 'Project')}</span>
                  <span>{item.period[lang]}</span>
                </div>
                <h4 className="font-display text-xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
                  {item.title[lang]}
                </h4>
                <p className="text-xs mt-1" style={{ color: 'var(--lux-primary)' }}>{item.organization[lang]}</p>
                <p className="text-sm mt-2.5 leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                  {item.tagline[lang]}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--lux-border)' }}>
                <span className="text-[11px] font-mono truncate" style={{ color: 'var(--lux-ink-muted)' }}>
                  {item.tools.slice(0, 3).join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => openCase(item.id, 'case')}
                  className="inline-flex items-center gap-1 text-xs font-semibold shrink-0"
                  style={{ color: 'var(--lux-primary-deep)' }}
                >
                  {lang === 'fr' ? 'Détails' : 'Details'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </article>
          ))}
        </div>
      </div>

      {/* Accessible Modal Dialog with Focus Trap */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-midnight-950/70 backdrop-blur-sm"
          onClick={() => onSelectProject(null)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-dialog-title"
            data-testid="case-study-dialog"
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border p-6 sm:p-8 shadow-2xl"
            style={{
              backgroundColor: 'var(--lux-surface-solid)',
              borderColor: 'var(--lux-border-strong)',
              color: 'var(--lux-ink)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--lux-border)' }}>
              <div>
                <p className="text-xs font-mono " style={{ color: 'var(--lux-primary)' }}>
                  {selectedProject.organization[lang]} · {selectedProject.period[lang]}
                </p>
                <h3 id="case-study-dialog-title" className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                  {selectedProject.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label={lang === 'fr' ? 'Fermer l’étude de cas' : 'Close case study'}
                className="p-2 rounded-full border transition hover:bg-ballet/30"
                style={{ borderColor: 'var(--lux-border-strong)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                onClick={() => setModalTab('case')}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition ${
                  modalTab === 'case'
                    ? 'bg-burgundy text-ivory'
                    : 'border border-ballet dark:border-midnight-700 text-burgundy dark:text-ballet'
                }`}
              >
                {lang === 'fr' ? 'Étude de cas & Méthodologie' : 'Case Study & Methodology'}
              </button>
              <button
                type="button"
                data-testid="case-sandbox-tab"
                onClick={() => {
                  setModalTab('sandbox');
                  onSandboxInteract?.();
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition ${
                  modalTab === 'sandbox'
                    ? 'bg-burgundy text-ivory'
                    : 'border border-ballet dark:border-midnight-700 text-burgundy dark:text-ballet'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Tester le modèle' : 'Test the model'}
              </button>
            </div>

            <div className="mt-6">
              {modalTab === 'sandbox' ? (
                <ProjectSandbox
                  project={selectedProject}
                  lang={lang}
                  onInteract={() => onSandboxInteract?.()}
                />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl border sm:col-span-2" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
                    <div className="text-xs font-mono font-bold uppercase mb-1" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'Problématique & Contexte' : 'Question & Context'}
                    </div>
                    <p style={{ color: 'var(--lux-ink-muted)' }}>{selectedProject.context[lang]}</p>
                  </div>

                  <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
                    <div className="text-xs font-mono font-bold uppercase mb-1" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'Objectifs & Contribution' : 'Objectives & Contribution'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--lux-ink-muted)' }}>
                      {selectedProject.objectives[lang].map((o, i) => <li key={i}>{o}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
                    <div className="text-xs font-mono font-bold uppercase mb-1" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'Méthodologie' : 'Methodology'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--lux-ink-muted)' }}>
                      {selectedProject.methodology[lang].map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
                    <div className="text-xs font-mono font-bold uppercase mb-1" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'Résultats & Livrables' : 'Results & Deliverables'}
                    </div>
                    <p style={{ color: 'var(--lux-ink-muted)' }}>{selectedProject.results[lang]}</p>
                  </div>

                  <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--lux-border)', backgroundColor: 'var(--lux-surface-soft)' }}>
                    <div className="text-xs font-mono font-bold uppercase mb-1" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'Limites & Enseignements' : 'Limitations & Takeaways'}
                    </div>
                    <p style={{ color: 'var(--lux-ink-muted)' }}>{selectedProject.limitsAndPerspectives[lang]}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
