import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  CheckCircle2,
  HelpCircle,
  PieChart,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CRISIS_SCENARIOS,
  FINANCIAL_QUIZ,
  RISK_CASE_ITEMS,
} from '../data/v2Data';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

type ChallengeTab = 'portfolio' | 'crisis' | 'risk' | 'quiz';

interface FinancialChallengeProps {
  lang: Lang;
  initialTab?: ChallengeTab;
  onSelectProject: (projectId: string) => void;
  onCompleteChallenge: () => void;
  onCompleteQuiz: () => void;
}

interface AssetClass {
  id: string;
  name: { fr: string; en: string };
  expectedReturn: number; // annual decimal
  volatility: number; // annual decimal
  color: string;
}

const ASSETS: AssetClass[] = [
  { id: 'bdt', name: { fr: 'Bons du Trésor (BDT)', en: 'Treasury Bonds (BDT)' }, expectedReturn: 0.036, volatility: 0.032, color: '#E88DB2' },
  { id: 'masi', name: { fr: 'Actions MASI', en: 'MASI Equities' }, expectedReturn: 0.088, volatility: 0.145, color: '#D9B78C' },
  { id: 'intl', name: { fr: 'Actions Internationales', en: 'Global Equities' }, expectedReturn: 0.105, volatility: 0.185, color: '#38BDF8' },
  { id: 'mon', name: { fr: 'OPCVM Monétaire', en: 'Money Market Fund' }, expectedReturn: 0.028, volatility: 0.009, color: '#34D399' },
  { id: 'opci', name: { fr: 'Immobilier / OPCI', en: 'Real Estate / OPCI' }, expectedReturn: 0.064, volatility: 0.085, color: '#F59E0B' },
];

// Pedagogical symmetric correlation matrix (5x5)
const CORR: number[][] = [
  [1.0, 0.15, 0.1, 0.35, 0.25],
  [0.15, 1.0, 0.52, 0.05, 0.35],
  [0.1, 0.52, 1.0, 0.0, 0.3],
  [0.35, 0.05, 0.0, 1.0, 0.1],
  [0.25, 0.35, 0.3, 0.1, 1.0],
];

const CAPITAL_MAD = 100000;
const RF_RATE = 0.028;

export const FinancialChallenge: React.FC<FinancialChallengeProps> = ({
  lang,
  initialTab = 'portfolio',
  onSelectProject,
  onCompleteChallenge,
  onCompleteQuiz,
}) => {
  const { publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const [tab, setTab] = useState<ChallengeTab>(initialTab);
  const [completedTabs, setCompletedTabs] = useState<Record<ChallengeTab, boolean>>({
    portfolio: false,
    crisis: false,
    risk: false,
    quiz: false,
  });

  const markDone = (t: ChallengeTab) => {
    setCompletedTabs((prev) => (prev[t] ? prev : { ...prev, [t]: true }));
    onCompleteChallenge();
    if (t === 'quiz') onCompleteQuiz();
  };

  // --- Challenge 1: Build Your Portfolio (100,000 MAD) ---
  const [rawWeights, setRawWeights] = useState<number[]>([25, 25, 20, 15, 15]);
  const portfolioStats = useMemo(() => {
    const sum = rawWeights.reduce((a, b) => a + b, 0) || 1;
    const w = rawWeights.map((v) => v / sum);
    const expRet = w.reduce((acc, wi, i) => acc + wi * ASSETS[i].expectedReturn, 0);
    let variance = 0;
    for (let i = 0; i < ASSETS.length; i++) {
      for (let j = 0; j < ASSETS.length; j++) {
        variance += w[i] * w[j] * ASSETS[i].volatility * ASSETS[j].volatility * CORR[i][j];
      }
    }
    const vol = Math.sqrt(Math.max(variance, 0));
    const sharpe = vol > 0.0001 ? (expRet - RF_RATE) / vol : 0;
    // Normalized diversification index from HHI: 100% when equal-weighted (HHI = 0.2), 0% when 100% single asset (HHI = 1)
    const hhi = w.reduce((acc, wi) => acc + wi * wi, 0);
    const divScore = Math.max(0, Math.min(100, ((1 - hhi) / (1 - 1 / ASSETS.length)) * 100));
    const var95 = CAPITAL_MAD * Math.max(0, 1.645 * vol - expRet);

    // 5-year simulated deterministic median, +1σ bull, -1σ bear paths
    const years = [0, 1, 2, 3, 4, 5];
    const median = years.map((t) => CAPITAL_MAD * Math.pow(1 + expRet, t));
    const bull = years.map((t) => CAPITAL_MAD * Math.exp((expRet - 0.5 * vol * vol) * t + vol * Math.sqrt(t)));
    const bear = years.map((t) => CAPITAL_MAD * Math.exp((expRet - 0.5 * vol * vol) * t - vol * Math.sqrt(t)));

    return { w, expRet, vol, sharpe, divScore, var95, median, bull, bear };
  }, [rawWeights]);

  const applyPreset = (vals: number[]) => {
    setRawWeights(vals);
    markDone('portfolio');
  };

  // --- Challenge 2: Survive the Financial Crisis ---
  const [crisisIdx, setCrisisIdx] = useState(0);
  const [crisisChoices, setCrisisChoices] = useState<Record<string, string>>({});
  const activeCrisis = CRISIS_SCENARIOS[crisisIdx];
  const chosenCrisisDecision = activeCrisis.decisions.find(
    (d) => d.id === crisisChoices[activeCrisis.id]
  );

  // --- Challenge 3: Detect the Risk ---
  const [selectedRiskIds, setSelectedRiskIds] = useState<string[]>([]);
  const [riskSubmitted, setRiskSubmitted] = useState(false);

  const toggleRiskId = (id: string) => {
    setRiskSubmitted(false);
    setSelectedRiskIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const riskScore = useMemo(() => {
    const trueItems = RISK_CASE_ITEMS.filter((i) => i.isTrueRisk);
    const hits = selectedRiskIds.filter((id) =>
      RISK_CASE_ITEMS.some((i) => i.id === id && i.isTrueRisk)
    ).length;
    const falsePos = selectedRiskIds.filter((id) =>
      RISK_CASE_ITEMS.some((i) => i.id === id && !i.isTrueRisk)
    ).length;
    const pct = Math.max(0, Math.round(((hits - falsePos * 0.5) / trueItems.length) * 100));
    return { hits, falsePos, totalTrue: trueItems.length, pct };
  }, [selectedRiskIds]);

  // --- Challenge 4: Financial Intelligence Quiz ---
  const [quizDiff, setQuizDiff] = useState<'all' | 'fondamentaux' | 'intermediaire' | 'avance'>('all');
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const filteredQuestions = useMemo(
    () => (quizDiff === 'all' ? FINANCIAL_QUIZ : FINANCIAL_QUIZ.filter((q) => q.difficulty === quizDiff)),
    [quizDiff]
  );
  const currentQ = filteredQuestions[Math.min(quizStep, filteredQuestions.length - 1)];
  const currentAnswer = currentQ ? quizAnswers[currentQ.id] : undefined;

  const quizCorrectCount = useMemo(
    () => filteredQuestions.filter((q) => quizAnswers[q.id] === q.correctIndex).length,
    [filteredQuestions, quizAnswers]
  );

  const recommendedQuizProjects = useMemo(() => {
    const ids = Array.from(new Set(filteredQuestions.map((q) => q.recommendedProjectId)));
    return CASE_STUDIES.filter((c) => ids.includes(c.id));
  }, [filteredQuestions]);

  const completedCount = Object.values(completedTabs).filter(Boolean).length;

  // SVG chart helper for Challenge 1
  const maxVal = Math.max(...portfolioStats.bull, 150000);
  const minVal = Math.min(...portfolioStats.bear, 70000);
  const toX = (i: number) => 36 + (i / 5) * 340;
  const toY = (v: number) => 156 - ((v - minVal) / (maxVal - minVal || 1)) * 132;
  const linePath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');

  return (
    <section id="challenge" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Gamification Financière Interactive' : 'Interactive Financial Gamification'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Think Like a Financial Analyst
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {lang === 'fr'
                ? 'Quatre défis interactifs basés sur des modèles mathématiques réels et transparents (simulations pédagogiques clairement identifiées).'
                : 'Four interactive challenges powered by real, transparent financial math (clearly labeled as pedagogical simulations).'}
            </p>
          </div>
          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <Award className={`w-5 h-5 ${completedCount === 4 ? 'text-amber-400' : 'text-cyan-400'}`} />
            <div className="text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                {lang === 'fr' ? 'Défis complétés :' : 'Challenges completed:'} {completedCount}/4
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                {completedCount === 4
                  ? lang === 'fr'
                    ? 'Badge Analyste complet débloqué !'
                    : 'Full Analyst Badge unlocked!'
                  : lang === 'fr'
                  ? 'Complétez les 4 pour l’animation finale'
                  : 'Complete all 4 for the completion badge'}
              </div>
            </div>
          </div>
        </div>

        {/* All 4 completed celebration banner */}
        {completedCount === 4 && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-emerald-500/15 border border-cyan-400/40 flex flex-wrap items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'fr'
                    ? 'Félicitations — Tous les défis « Think Like a Financial Analyst » sont validés (4/4) !'
                    : 'Congratulations — All "Think Like a Financial Analyst" challenges completed (4/4)!'}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {lang === 'fr'
                    ? 'Astuce Easter Egg : appuyez sur Ctrl+Shift+T pour ouvrir le mode Analyst Terminal.'
                    : 'Easter Egg tip: press Ctrl+Shift+T to launch the Analyst Terminal mode.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Challenge Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {(
            [
              {
                id: 'portfolio',
                icon: <PieChart className="w-4 h-4" />,
                title: { fr: '1. Build Your Portfolio', en: '1. Build Your Portfolio' },
                sub: { fr: '100 000 MAD · Markowitz', en: '100,000 MAD · Markowitz' },
              },
              {
                id: 'crisis',
                icon: <TrendingUp className="w-4 h-4" />,
                title: { fr: '2. Survive the Crisis', en: '2. Survive the Crisis' },
                sub: { fr: '5 scénarios de stress', en: '5 stress scenarios' },
              },
              {
                id: 'risk',
                icon: <ShieldAlert className="w-4 h-4" />,
                title: { fr: '3. Detect the Risk', en: '3. Detect the Risk' },
                sub: { fr: 'Cas & matrice 5×5', en: 'Case & 5×5 matrix' },
              },
              {
                id: 'quiz',
                icon: <HelpCircle className="w-4 h-4" />,
                title: { fr: '4. Financial Quiz', en: '4. Financial Quiz' },
                sub: { fr: '3 niveaux · 9 questions', en: '3 levels · 9 questions' },
              },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            const done = completedTabs[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:border-cyan-400/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={active ? 'text-cyan-400' : 'text-slate-500 dark:text-slate-400'}>
                    {item.icon}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title[lang]}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub[lang]}</div>
              </button>
            );
          })}
        </div>

        {/* Active Challenge Body */}
        <div className="bento-card p-6 sm:p-8">
          {/* CHALLENGE 1: BUILD YOUR PORTFOLIO */}
          {tab === 'portfolio' && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {lang === 'fr' ? 'Allouez 100 000 MAD de capital pédagogique' : 'Allocate 100,000 MAD Pedagogical Capital'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {lang === 'fr'
                        ? 'Modèle pédagogique de moyenne-variance (matrice de corrélation 5×5, taux sans risque 2,8 %).'
                        : 'Pedagogical mean-variance model (5×5 correlation matrix, 2.8% risk-free rate).'}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyPreset([45, 10, 5, 30, 10])}
                      className="px-2.5 py-1 rounded-md text-xs border border-slate-300 dark:border-slate-700 hover:border-cyan-400 text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'fr' ? 'Prudent' : 'Defensive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset([25, 25, 20, 15, 15])}
                      className="px-2.5 py-1 rounded-md text-xs border border-slate-300 dark:border-slate-700 hover:border-cyan-400 text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'fr' ? 'Équilibré' : 'Balanced'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset([5, 35, 45, 5, 10])}
                      className="px-2.5 py-1 rounded-md text-xs border border-slate-300 dark:border-slate-700 hover:border-cyan-400 text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'fr' ? 'Dynamique' : 'Growth'}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {ASSETS.map((asset, idx) => {
                    const pct = portfolioStats.w[idx] * 100;
                    const mad = Math.round(portfolioStats.w[idx] * CAPITAL_MAD);
                    return (
                      <div key={asset.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: asset.color }}
                            />
                            {asset.name[lang]}
                          </span>
                          <span className="font-mono text-slate-700 dark:text-slate-300">
                            {pct.toFixed(1)}% · {mad.toLocaleString('fr-FR')} MAD
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={rawWeights[idx]}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRawWeights((prev) => prev.map((x, i) => (i === idx ? val : x)));
                            markDone('portfolio');
                          }}
                          className="fin-slider w-full"
                          aria-label={asset.name[lang]}
                        />
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => markDone('portfolio')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {lang === 'fr' ? 'Valider mon allocation' : 'Validate my allocation'}
                </button>
              </div>

              <div className="lg:col-span-6 space-y-5">
                {/* KPI Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'fr' ? 'Rendement espéré' : 'Expected Return'}
                    </div>
                    <div className="text-lg font-bold text-emerald-500 dark:text-emerald-400 font-mono">
                      {(portfolioStats.expRet * 100).toFixed(2)}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'fr' ? 'Volatilité (σ)' : 'Volatility (σ)'}
                    </div>
                    <div className="text-lg font-bold text-cyan-500 dark:text-cyan-400 font-mono">
                      {(portfolioStats.vol * 100).toFixed(2)}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Sharpe</div>
                    <div className="text-lg font-bold text-indigo-500 dark:text-indigo-400 font-mono">
                      {portfolioStats.sharpe.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'fr' ? 'Diversification' : 'Diversification'}
                    </div>
                    <div className="text-lg font-bold text-amber-500 dark:text-amber-400 font-mono">
                      {portfolioStats.divScore.toFixed(0)}/100
                    </div>
                  </div>
                </div>

                {/* 5-Year Trajectory SVG */}
                <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {lang === 'fr' ? 'Projection pédagogique sur 5 ans (MAD)' : '5-Year Pedagogical Projection (MAD)'}
                    </span>
                    <span className="text-slate-500 font-mono">
                      VaR 95% (1a): {Math.round(portfolioStats.var95).toLocaleString('fr-FR')} MAD
                    </span>
                  </div>
                  <svg viewBox="0 0 400 180" className="w-full h-44">
                    <line x1="36" y1="156" x2="376" y2="156" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
                    <path d={linePath(portfolioStats.bull)} fill="none" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path d={linePath(portfolioStats.bear)} fill="none" stroke="#F87171" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path d={linePath(portfolioStats.median)} fill="none" stroke="#E88DB2" strokeWidth="2.8" />
                    {portfolioStats.median.map((v, i) => (
                      <g key={i}>
                        <circle cx={toX(i)} cy={toY(v)} r="3.5" fill="#E88DB2" />
                        <text x={toX(i)} y="172" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                          A{i}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    <span>
                      {lang === 'fr' ? 'Valeur médiane A5 :' : 'Year-5 Median:'}{' '}
                      <strong className="text-cyan-500 dark:text-cyan-300 font-mono">
                        {Math.round(portfolioStats.median[5]).toLocaleString('fr-FR')} MAD
                      </strong>
                    </span>
                    <span>{lang === 'fr' ? 'Simulation pédagogique · Hors conseil' : 'Pedagogical simulation · Not advice'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHALLENGE 2: SURVIVE THE FINANCIAL CRISIS */}
          {tab === 'crisis' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {CRISIS_SCENARIOS.map((sc, i) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setCrisisIdx(i)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      i === crisisIdx
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-cyan-400/40'
                    }`}
                  >
                    {sc.shockBadge[lang]}
                    {crisisChoices[sc.id] ? ' ✓' : ''}
                  </button>
                ))}
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-500 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{activeCrisis.shockBadge[lang]}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {activeCrisis.title[lang]}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeCrisis.context[lang]}
                  </p>

                  <div className="space-y-2.5 pt-2">
                    {activeCrisis.decisions.map((dec) => {
                      const picked = crisisChoices[activeCrisis.id] === dec.id;
                      return (
                        <button
                          key={dec.id}
                          type="button"
                          onClick={() => {
                            setCrisisChoices((prev) => ({ ...prev, [activeCrisis.id]: dec.id }));
                            markDone('crisis');
                          }}
                          className={`w-full text-left p-4 rounded-xl border transition ${
                            picked
                              ? 'border-cyan-400 bg-cyan-500/10'
                              : 'border-slate-200 dark:border-slate-800 hover:border-cyan-400/50 bg-slate-50/70 dark:bg-slate-900/50'
                          }`}
                        >
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {dec.label[lang]}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {dec.strategy[lang]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 h-full flex flex-col justify-between">
                    {chosenCrisisDecision ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                            {lang === 'fr' ? 'Impact simulé (pédagogique)' : 'Simulated Impact (Pedagogical)'}
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-500 font-mono">
                            Score {chosenCrisisDecision.overallScore}/100
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                            <div className="text-[11px] text-slate-500">Drawdown</div>
                            <div className="text-base font-bold text-rose-500 font-mono">
                              {chosenCrisisDecision.drawdownPct}%
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                            <div className="text-[11px] text-slate-500">
                              {lang === 'fr' ? 'Liquidité' : 'Liquidity'}
                            </div>
                            <div className="text-base font-bold text-emerald-500 font-mono">
                              {chosenCrisisDecision.liquidityScore}/100
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                            <div className="text-[11px] text-slate-500">
                              {lang === 'fr' ? 'Reprise' : 'Recovery'}
                            </div>
                            <div className="text-base font-bold text-indigo-400 font-mono">
                              {chosenCrisisDecision.recoveryQuarters}T
                            </div>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          <strong className="block mb-1 text-cyan-600 dark:text-cyan-300">
                            {lang === 'fr' ? 'Analyse financière :' : 'Financial Debrief:'}
                          </strong>
                          {chosenCrisisDecision.debrief[lang]}
                        </div>
                      </div>
                    ) : (
                      <div className="my-auto text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                        {lang === 'fr'
                          ? 'Sélectionnez une décision stratégique à gauche pour observer ses conséquences sur le drawdown, la liquidité et la reprise.'
                          : 'Pick a strategic decision on the left to observe its simulated impact on drawdown, liquidity, and recovery.'}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500 mt-4">
                      {lang === 'fr'
                        ? 'Modèle pédagogique transparent illustrant les arbitrages rendement / liquidité / duration.'
                        : 'Transparent pedagogical model illustrating return / liquidity / duration trade-offs.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHALLENGE 3: DETECT THE RISK */}
          {tab === 'risk' && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {lang === 'fr'
                      ? 'Cas d’entreprise pédagogique — Détectez les risques & contrôles clés'
                      : 'Pedagogical Corporate Case — Identify Key Risks & Controls'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {lang === 'fr'
                      ? 'Sélectionnez les véritables risques opérationnels, financiers, failles de contrôle interne et mesures correctives pertinentes (attention aux 2 bonnes pratiques pièges).'
                      : 'Select the genuine operational risks, financial risks, internal-control weaknesses, and corrective controls (watch out for 2 healthy-practice decoys).'}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {RISK_CASE_ITEMS.map((item) => {
                    const checked = selectedRiskIds.includes(item.id);
                    const badge =
                      item.category === 'operational'
                        ? lang === 'fr'
                          ? 'Opérationnel'
                          : 'Operational'
                        : item.category === 'financial'
                        ? lang === 'fr'
                          ? 'Financier'
                          : 'Financial'
                        : item.category === 'control'
                        ? lang === 'fr'
                          ? 'Contrôle interne'
                          : 'Internal Control'
                        : lang === 'fr'
                        ? 'Correctif'
                        : 'Remediation';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleRiskId(item.id)}
                        className={`p-3 rounded-xl border text-left transition ${
                          checked
                            ? 'border-cyan-400 bg-cyan-500/10'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-cyan-400/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
                            {badge}
                          </span>
                          {riskSubmitted && (
                            <span
                              className={`text-[10px] font-bold ${
                                item.isTrueRisk ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {item.isTrueRisk
                                ? lang === 'fr'
                                  ? 'À retenir'
                                  : 'Valid'
                                : lang === 'fr'
                                ? 'Bonne pratique'
                                : 'Healthy practice'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                          {item.label[lang]}
                        </div>
                        {riskSubmitted && (
                          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {item.explanation[lang]}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRiskSubmitted(true);
                      markDone('risk');
                    }}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
                  >
                    {lang === 'fr' ? 'Valider mon diagnostic' : 'Submit Risk Diagnosis'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRiskIds([]);
                      setRiskSubmitted(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Réinitialiser' : 'Reset'}
                  </button>
                </div>
              </div>

              {/* Dynamic 5x5 Risk Matrix */}
              <div className="lg:col-span-5">
                <div className="p-5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {lang === 'fr' ? 'Cartographie dynamique des risques (5×5)' : 'Dynamic 5×5 Risk Map'}
                    </span>
                    {riskSubmitted && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-500 font-mono">
                        {riskScore.pct}% ({riskScore.hits}/{riskScore.totalTrue})
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {[5, 4, 3, 2, 1].map((impact) =>
                      [1, 2, 3, 4, 5].map((lik) => {
                        const score = impact * lik;
                        const cellColor =
                          score >= 16
                            ? 'bg-rose-500/30 border-rose-500/40'
                            : score >= 9
                            ? 'bg-amber-500/25 border-amber-500/35'
                            : 'bg-emerald-500/20 border-emerald-500/30';
                        const itemsHere = RISK_CASE_ITEMS.filter(
                          (it) =>
                            it.isTrueRisk &&
                            it.impact === impact &&
                            it.likelihood === lik &&
                            (riskSubmitted || selectedRiskIds.includes(it.id))
                        );
                        return (
                          <div
                            key={`${impact}-${lik}`}
                            className={`h-11 rounded-lg border flex items-center justify-center text-[11px] font-mono font-bold ${cellColor}`}
                            title={`Impact ${impact} × Probabilité ${lik}`}
                          >
                            {itemsHere.length > 0 ? `●${itemsHere.length}` : ''}
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{lang === 'fr' ? '← Probabilité faible' : '← Low Likelihood'}</span>
                    <span>{lang === 'fr' ? 'Probabilité forte →' : 'High Likelihood →'}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {riskSubmitted
                      ? lang === 'fr'
                        ? `Diagnostic complété : ${riskScore.hits} éléments clés détectés (${riskScore.falsePos} faux positif(s)). Les mesures correctives ramènent les risques critiques vers la zone verte.`
                        : `Diagnosis complete: ${riskScore.hits} key items detected (${riskScore.falsePos} decoy(s)). Remediation controls move critical risks into the green zone.`
                      : lang === 'fr'
                      ? 'Les points sélectionnés apparaissent en direct sur la matrice Impact × Probabilité.'
                      : 'Your selected items appear live on the Impact × Likelihood matrix.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* CHALLENGE 4: FINANCIAL INTELLIGENCE QUIZ */}
          {tab === 'quiz' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'all', fr: 'Tous niveaux (9)', en: 'All Levels (9)' },
                      { id: 'fondamentaux', fr: 'Fondamentaux', en: 'Fundamentals' },
                      { id: 'intermediaire', fr: 'Intermédiaire', en: 'Intermediate' },
                      { id: 'avance', fr: 'Avancé', en: 'Advanced' },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setQuizDiff(d.id);
                        setQuizStep(0);
                        setQuizAnswers({});
                        setQuizFinished(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                        quizDiff === d.id
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {d[lang]}
                    </button>
                  ))}
                </div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {lang === 'fr' ? 'Question' : 'Question'} {Math.min(quizStep + 1, filteredQuestions.length)}/{filteredQuestions.length}
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-300"
                  style={{
                    width: `${((quizFinished ? filteredQuestions.length : quizStep + (currentAnswer !== undefined ? 1 : 0)) / filteredQuestions.length) * 100}%`,
                  }}
                />
              </div>

              {!quizFinished && currentQ ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 dark:text-indigo-300 font-semibold">
                      {currentQ.topic[lang]}
                    </span>
                    <span className="uppercase tracking-wider text-slate-400">{currentQ.difficulty}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {currentQ.question[lang]}
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {currentQ.options[lang].map((opt, idx) => {
                      const answered = currentAnswer !== undefined;
                      const isPicked = currentAnswer === idx;
                      const isCorrect = idx === currentQ.correctIndex;
                      let cls =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-cyan-400/50';
                      if (answered) {
                        if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/15';
                        else if (isPicked) cls = 'border-rose-400 bg-rose-500/15';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                          }
                          className={`p-4 rounded-xl border text-left text-sm transition ${cls}`}
                        >
                          <span className="font-mono text-xs text-slate-400 mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="text-slate-900 dark:text-slate-100">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {currentAnswer !== undefined && (
                    <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <strong className="block mb-1 text-cyan-600 dark:text-cyan-300">
                          {currentAnswer === currentQ.correctIndex
                            ? lang === 'fr'
                              ? 'Bonne réponse !'
                              : 'Correct!'
                            : lang === 'fr'
                            ? 'Explication :'
                            : 'Explanation:'}
                        </strong>
                        {currentQ.explanation[lang]}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (quizStep + 1 < filteredQuestions.length) {
                            setQuizStep((s) => s + 1);
                          } else {
                            setQuizFinished(true);
                            markDone('quiz');
                          }
                        }}
                        className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold shrink-0"
                      >
                        {quizStep + 1 < filteredQuestions.length
                          ? lang === 'fr'
                            ? 'Question suivante →'
                            : 'Next Question →'
                          : lang === 'fr'
                          ? 'Voir mon score'
                          : 'See Final Score'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-100/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-cyan-500 font-semibold">
                        {lang === 'fr' ? 'Résultat du Quiz' : 'Quiz Result'}
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                        {quizCorrectCount} / {filteredQuestions.length}{' '}
                        <span className="text-base font-normal text-slate-500">
                          ({Math.round((quizCorrectCount / filteredQuestions.length) * 100)}%)
                        </span>
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizStep(0);
                        setQuizAnswers({});
                        setQuizFinished(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {lang === 'fr' ? 'Recommencer' : 'Retake Quiz'}
                    </button>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      {lang === 'fr'
                        ? 'Projets de Douae recommandés en lien avec ces notions :'
                        : 'Recommended Douae projects connected to these concepts:'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recommendedQuizProjects.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onSelectProject(proj.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
                        >
                          {proj.title[lang]}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FinancialChallenge;
