import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  MessageSquarePlus,
  Radio,
  RotateCcw,
  Send,
  Unlock,
  X,
} from 'lucide-react';
import {
  buildLiveSessionUrl,
  createInitialSessionState,
  fetchSessionState,
  generateSessionCode,
  isLiveBackendConfigured,
  LiveSessionState,
  recordAnonymousQuestion,
  recordVote,
  saveSessionState,
  subscribeSession,
} from '../services/liveSession';
import { Lang } from '../data/types';
import { QrCodeSvg } from './QrCodeSvg';

interface LivePresentationModeProps {
  open: boolean;
  lang: Lang;
  initialSessionCode?: string | null;
  onClose: () => void;
}

interface LiveSlide {
  id: string;
  kind: 'poll' | 'crisis' | 'quiz' | 'qa';
  badge: { fr: string; en: string };
  title: { fr: string; en: string };
  prompt: { fr: string; en: string };
  options?: { id: string; label: { fr: string; en: string } }[];
  correctOptionId?: string;
  analysis: { fr: string; en: string };
}

const SLIDES: LiveSlide[] = [
  {
    id: 'slide-poll',
    kind: 'poll',
    badge: { fr: 'Sondage Live · Introduction', en: 'Live Poll · Introduction' },
    title: { fr: 'Quel levier crée le plus de valeur en finance aujourd’hui ?', en: 'Which lever creates the most value in finance today?' },
    prompt: { fr: 'Votez depuis votre téléphone ou en mode démonstration local pour comparer les priorités du public.', en: 'Vote from your phone or in local demo mode to compare audience priorities.' },
    options: [
      { id: 'actuariat', label: { fr: 'Modélisation actuarielle & gestion des risques', en: 'Actuarial modeling & risk management' } },
      { id: 'quant', label: { fr: 'Finance quantitative & économétrie de marché', en: 'Quantitative finance & market econometrics' } },
      { id: 'data', label: { fr: 'Data Analytics (Python / R) & automatisation', en: 'Data Analytics (Python / R) & automation' } },
      { id: 'control', label: { fr: 'Contrôle interne, conformité & gouvernance', en: 'Internal control, compliance & governance' } },
    ],
    analysis: {
      fr: 'La force d’un profil Génie Financier — Actuariat & Finance est précisément d’articuler rigueur quantitative, maîtrise des risques et gouvernance opérationnelle.',
      en: 'A Financial Engineering — Actuarial & Finance profile bridges quantitative rigor, risk governance, and operational execution.',
    },
  },
  {
    id: 'slide-crisis',
    kind: 'crisis',
    badge: { fr: 'Décision de Crise · Vote Public', en: 'Crisis Decision · Audience Vote' },
    title: { fr: 'Choc de taux +250 bps : quelle stratégie adoptez-vous ?', en: 'Rate Shock +250 bps: Which strategy do you pick?' },
    prompt: { fr: 'Votre portefeuille obligataire porte une duration de 6,5 ans. Décidez avant la révélation de l’analyse.', en: 'Your bond portfolio carries a 6.5-year duration. Decide before revealing the financial debrief.' },
    options: [
      { id: 'shorten', label: { fr: 'Réduire la duration & basculer vers taux variable / monétaire', en: 'Shorten duration & rotate to floating / money market' } },
      { id: 'hold', label: { fr: 'Conserver les obligations longues sans couverture', en: 'Hold long bonds unhedged' } },
      { id: 'leverage', label: { fr: 'Vendre les obligations et acheter des actions à effet de levier', en: 'Sell bonds & buy leveraged equities' } },
    ],
    analysis: {
      fr: 'Approche ALM optimale : réduire la duration limite immédiatement la perte en capital (~ -D × Δy) et permet de réinvestir les flux à des taux supérieurs.',
      en: 'Optimal ALM response: shortening duration caps mark-to-market drawdown (~ -D × Δy) and enables reinvestment at higher yields.',
    },
  },
  {
    id: 'slide-quiz',
    kind: 'quiz',
    badge: { fr: 'Quiz Collectif · Risques de Queue', en: 'Collective Quiz · Tail Risk' },
    title: { fr: 'VaR 95 % vs CVaR 95 % : quelle mesure capture les pertes extrêmes ?', en: '95% VaR vs 95% CVaR: Which captures tail severity?' },
    prompt: { fr: 'Choisissez la réponse exacte avant que le présentateur ne révèle la correction.', en: 'Select the right answer before the presenter reveals the solution.' },
    options: [
      { id: 'cvar', label: { fr: 'La CVaR (Expected Shortfall) : moyenne des pertes au-delà du quantile 95 %', en: 'CVaR (Expected Shortfall): average loss beyond the 95th percentile' } },
      { id: 'var', label: { fr: 'La VaR : elle mesure toujours la perte maximale possible', en: 'VaR: it always measures the maximum possible loss' } },
      { id: 'std', label: { fr: 'L’écart-type seul suffit en régime de queues épaisses', en: 'Standard deviation alone is sufficient under fat tails' } },
    ],
    analysis: {
      fr: 'Réponse exacte : la CVaR (Expected Shortfall) est une mesure cohérente (sous-additive) qui quantifie l’espérance de perte dans les 5 % pires scénarios.',
      en: 'Correct answer: CVaR (Expected Shortfall) is a coherent (sub-additive) risk measure quantifying expected loss in the worst 5% scenarios.',
    },
  },
  {
    id: 'slide-arcade-crisis',
    kind: 'poll',
    badge: { fr: 'Arcade Live · Vote de Crise CFO', en: 'Arcade Live · CFO Crisis Vote' },
    title: { fr: 'Atlas Industries SA : crise de liquidité à J-30', en: 'Atlas Industries SA: D-30 Liquidity Squeeze' },
    prompt: {
      fr: 'Vote collectif chronométré : 310 k MAD sont bloqués en créances >90j et une échéance de 180 k MAD arrive. Quel levier activez-vous en priorité ?',
      en: 'Timed collective vote: 310k MAD is trapped in >90d receivables with 180k MAD due soon. Which lever do you trigger first?',
    },
    correctOptionId: 'factoring-bfr',
    options: [
      { id: 'factoring-bfr', label: { fr: 'Affacturage partiel des créances + gel du CapEx non critique', en: 'Partial receivables factoring + freeze non-core CapEx' } },
      { id: 'special-div', label: { fr: 'Verser un dividende exceptionnel pour rassurer les actionnaires', en: 'Pay a special dividend to reassure shareholders' } },
      { id: 'wait-cash', label: { fr: 'Attendre le trimestre suivant sans ajuster le BFR', en: 'Wait until next quarter without touching working capital' } },
    ],
    analysis: {
      fr: 'Réponse optimale (Mission: Survival) : l’affacturage partiel + gel CapEx libère rapidement le cash sans dégrader durablement la solvabilité.',
      en: 'Optimal response (Mission: Survival): partial factoring + CapEx freeze unlocks fast liquidity without hurting long-term solvency.',
    },
  },
  {
    id: 'slide-arcade-genius',
    kind: 'quiz',
    badge: { fr: 'Arcade Live · Collective Financial Genius', en: 'Arcade Live · Collective Financial Genius' },
    title: { fr: 'Défi Collectif : Contrôle Interne & Fraude', en: 'Collective Challenge: Internal Control & Fraud' },
    prompt: {
      fr: 'Entrez votre pseudonyme (facultatif) et votez : quel contrôle bloque le plus efficacement une fraude au faux changement de RIB ?',
      en: 'Enter your pseudonym (optional) and vote: which control best blocks a spoofed vendor IBAN-change fraud?',
    },
    correctOptionId: 'callback-sod',
    options: [
      { id: 'callback-sod', label: { fr: 'Contre-appel indépendant sur numéro certifié + séparation des tâches', en: 'Independent callback on verified number + segregation of duties' } },
      { id: 'reply-email', label: { fr: 'Répondre au même e-mail pour demander confirmation', en: 'Reply to the same email asking for confirmation' } },
      { id: 'raise-limit', label: { fr: 'Augmenter le plafond de virement automatique', en: 'Increase the automatic wire transfer limit' } },
    ],
    analysis: {
      fr: 'Réponse exacte (The Fraud Detective) : un contre-appel hors-bande sur un numéro pré-certifié + validation indépendante DAF neutralise l’usurpation.',
      en: 'Correct answer (The Fraud Detective): out-of-band callback on a pre-verified number + independent CFO approval neutralizes spoofing.',
    },
  },
  {
    id: 'slide-qa',
    kind: 'qa',
    badge: { fr: 'Questions Anonymes & Conclusion', en: 'Anonymous Q&A & Closing' },
    title: { fr: 'Questions du jury ou du public', en: 'Audience & Jury Q&A' },
    prompt: { fr: 'Soumettez une question anonyme (si activé par le présentateur) sur le parcours, les stages ou les modèles financiers.', en: 'Submit an anonymous question (when enabled by presenter) on projects, internships, or financial models.' },
    analysis: {
      fr: 'Merci pour votre attention ! Stage PFE de 4 mois recherché dès le 1er février 2027 — Douae Rahmani (EMSI Tanger).',
      en: 'Thank you for your attention! Seeking a 4-month PFE internship starting February 1, 2027 — Douae Rahmani (EMSI Tangier).',
    },
  },
];

export const LivePresentationMode: React.FC<LivePresentationModeProps> = ({
  open,
  lang,
  initialSessionCode,
  onClose,
}) => {
  const [sessionCode] = useState<string>(() => initialSessionCode || generateSessionCode());
  const [state, setState] = useState<LiveSessionState>(() => createInitialSessionState(sessionCode));
  const [role, setRole] = useState<'presenter' | 'audience'>(initialSessionCode ? 'audience' : 'presenter');
  const [questionDraft, setQuestionDraft] = useState('');
  const [pseudonym, setPseudonym] = useState('');
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    if (!open || !state.timerEndsAt) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [open, state.timerEndsAt]);

  const backendReady = isLiveBackendConfigured();
  const sessionUrl = buildLiveSessionUrl(sessionCode);

  useEffect(() => {
    if (!open) return;
    fetchSessionState(sessionCode).then(setState);
    const unsub = subscribeSession(sessionCode, setState);
    return unsub;
  }, [open, sessionCode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (role === 'presenter') {
        if (e.key === 'ArrowRight') {
          const nextIdx = Math.min(SLIDES.length - 1, state.slideIndex + 1);
          saveSessionState({ ...state, slideIndex: nextIdx, revealed: false }).then(setState);
        } else if (e.key === 'ArrowLeft') {
          const prevIdx = Math.max(0, state.slideIndex - 1);
          saveSessionState({ ...state, slideIndex: prevIdx, revealed: false }).then(setState);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, role, state]);

  if (!open) return null;

  const slide = SLIDES[Math.min(state.slideIndex, SLIDES.length - 1)];
  const slideVotes = state.votes[slide.id] || {};
  const totalVotes = Object.values(slideVotes).reduce((a, b) => a + b, 0);

  const updatePresenter = (patch: Partial<LiveSessionState>) => {
    saveSessionState({ ...state, ...patch }).then(setState);
  };

  const castVote = async (optionId: string) => {
    const pts = slide.correctOptionId ? (optionId === slide.correctOptionId ? 100 : 20) : 50;
    const next = await recordVote(sessionCode, slide.id, optionId, pseudonym, pts);
    setState(next);
  };

  const remainingSec = state.timerEndsAt ? Math.max(0, Math.ceil((state.timerEndsAt - nowTs) / 1000)) : null;
  const leaderboard = Object.values(state.participants || {}).sort((a, b) => b.score - a.score).slice(0, 8);

  const submitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionDraft.trim()) return;
    const next = await recordAnonymousQuestion(sessionCode, questionDraft);
    setState(next);
    setQuestionDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Live Presentation Mode"
    >
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Radio className="w-3.5 h-3.5" />
            Live Presentation Mode
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              backendReady
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
            }`}
          >
            {backendReady
              ? lang === 'fr'
                ? 'Sync temps réel active'
                : 'Live Sync Active'
              : lang === 'fr'
              ? 'Mode démonstration local (aucun vote simulé)'
              : 'Local Demo Mode (zero simulated votes)'}
          </span>
          <span className="text-xs font-mono text-slate-400">
            Session: <strong className="text-white">{sessionCode}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRole(role === 'presenter' ? 'audience' : 'presenter')}
            className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:border-cyan-400"
          >
            {role === 'presenter'
              ? lang === 'fr'
                ? 'Vue : Présentateur (tester vue Public)'
                : 'View: Presenter (switch to Audience)'
              : lang === 'fr'
              ? 'Vue : Public (revenir Présentateur)'
              : 'View: Audience (switch to Presenter)'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-400 text-slate-300"
            aria-label="Close Live Mode"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* Slide Content */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              {slide.badge[lang]}
            </span>
            <span className="text-xs font-mono text-slate-400">
              Slide {state.slideIndex + 1} / {SLIDES.length}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
            {slide.title[lang]}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">{slide.prompt[lang]}</p>

          {/* Synchronized Timer & Pseudonym Bar */}
          {slide.options && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-slate-900/60">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={pseudonym}
                  onChange={(e) => setPseudonym(e.target.value)}
                  maxLength={28}
                  placeholder={lang === 'fr' ? 'Votre pseudonyme (optionnel, pour le classement réel)' : 'Your pseudonym (optional, for real leaderboard)'}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500"
                />
              </div>
              <div className="flex items-center gap-2">
                {remainingSec !== null && (
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/35 font-mono text-xs text-cyan-300">
                    {remainingSec}s
                  </span>
                )}
                {role === 'presenter' && (
                  <button
                    type="button"
                    onClick={() => updatePresenter({ timerEndsAt: Date.now() + 30000 })}
                    className="px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-mono hover:bg-amber-500/20"
                  >
                    {lang === 'fr' ? 'Chrono 30s' : '30s Timer'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Interactive Voting Options */}
          {slide.options && (
            <div className="space-y-3">
              {slide.options.map((opt) => {
                const count = slideVotes[opt.id] || 0;
                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={state.locked}
                    onClick={() => castVote(opt.id)}
                    className="w-full text-left p-4 rounded-xl border border-slate-800 bg-slate-900/80 hover:border-cyan-400/60 disabled:opacity-60 transition relative overflow-hidden"
                  >
                    {state.revealed && (
                      <div
                        className="absolute inset-y-0 left-0 bg-cyan-500/20 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    )}
                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <span className="text-sm font-medium text-white">{opt.label[lang]}</span>
                      {state.revealed ? (
                        <span className="text-xs font-mono font-bold text-cyan-300 shrink-0">
                          {pct}% ({count})
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {state.locked
                            ? lang === 'fr'
                              ? 'Verrouillé'
                              : 'Locked'
                            : lang === 'fr'
                            ? 'Cliquer pour voter'
                            : 'Click to vote'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              <div className="text-xs text-slate-400 font-mono">
                {lang === 'fr' ? 'Votes réels enregistrés sur cette session :' : 'Real votes recorded in this session:'}{' '}
                <strong className="text-white">{totalVotes}</strong>
              </div>
            </div>
          )}

          {/* Anonymous Q&A */}
          {leaderboard.length > 0 && (
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-2">
              <div className="text-xs font-mono uppercase text-amber-300">
                {lang === 'fr' ? 'Classement réel des participants' : 'Real Participant Leaderboard'} ({leaderboard.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {leaderboard.map((p, idx) => (
                  <div key={p.name} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
                    <span className="font-medium text-slate-200">
                      #{idx + 1} {p.name}
                    </span>
                    <span className="font-mono text-cyan-300">{p.score} pts</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide.kind === 'qa' && (
            <div className="space-y-4">
              {state.qaEnabled ? (
                <form onSubmit={submitQuestion} className="flex gap-2">
                  <input
                    type="text"
                    value={questionDraft}
                    onChange={(e) => setQuestionDraft(e.target.value)}
                    placeholder={
                      lang === 'fr'
                        ? 'Écrire une question anonyme (max 220 car.)...'
                        : 'Type an anonymous question (max 220 chars)...'
                    }
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Envoyer' : 'Submit'}
                  </button>
                </form>
              ) : (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
                  {lang === 'fr' ? 'Les questions anonymes sont désactivées par le présentateur.' : 'Anonymous Q&A is disabled by the presenter.'}
                </div>
              )}

              <div className="space-y-2">
                {state.questions.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {lang === 'fr' ? 'Aucune question soumise pour l’instant.' : 'No questions submitted yet.'}
                  </p>
                ) : (
                  state.questions.map((q) => (
                    <div key={q.id} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-slate-200">
                      {q.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Presenter Revealed Analysis */}
          {state.revealed && (
            <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-400/40 text-sm text-cyan-100">
              <strong className="block text-cyan-300 text-xs uppercase tracking-wider mb-1">
                {lang === 'fr' ? 'Analyse financière — Douae Rahmani' : 'Financial Analysis — Douae Rahmani'}
              </strong>
              {slide.analysis[lang]}
            </div>
          )}
        </div>

        {/* Right Column: QR Code + Presenter Controls */}
        <div className="lg:col-span-4 space-y-5">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col items-center text-center space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              {lang === 'fr' ? 'Scanner pour rejoindre la session' : 'Scan to Join Session'}
            </div>
            <QrCodeSvg value={sessionUrl} size={156} label="Live Session QR Code" />
            <div className="text-[11px] font-mono text-slate-400 break-all">{sessionUrl}</div>
            {!backendReady && (
              <p className="text-[11px] text-amber-300/90 leading-snug">
                {lang === 'fr'
                  ? 'Mode démo local : synchronise en direct entre onglets de ce navigateur. Pour la sync multi-téléphones, configurez VITE_FIREBASE_DATABASE_URL (voir docs/live-backend-setup.md).'
                  : 'Local Demo Mode: syncs live across tabs in this browser. For multi-phone audience sync, configure VITE_FIREBASE_DATABASE_URL (see docs/live-backend-setup.md).'}
              </p>
            )}
          </div>

          {role === 'presenter' && (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {lang === 'fr' ? 'Contrôles Présentateur (← / →)' : 'Presenter Controls (← / →)'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={state.slideIndex === 0}
                  onClick={() => updatePresenter({ slideIndex: Math.max(0, state.slideIndex - 1), revealed: false })}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {lang === 'fr' ? 'Précédent' : 'Prev'}
                </button>
                <button
                  type="button"
                  disabled={state.slideIndex === SLIDES.length - 1}
                  onClick={() => updatePresenter({ slideIndex: Math.min(SLIDES.length - 1, state.slideIndex + 1), revealed: false })}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold"
                >
                  {lang === 'fr' ? 'Suivant' : 'Next'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => updatePresenter({ revealed: !state.revealed })}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition"
              >
                {state.revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {state.revealed
                  ? lang === 'fr'
                    ? 'Masquer les résultats'
                    : 'Hide Results'
                  : lang === 'fr'
                  ? 'Révéler les résultats & l’analyse'
                  : 'Reveal Results & Analysis'}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updatePresenter({ locked: !state.locked })}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-xs font-semibold hover:border-cyan-400"
                >
                  {state.locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {state.locked ? (lang === 'fr' ? 'Déverrouiller' : 'Unlock') : lang === 'fr' ? 'Verrouiller' : 'Lock'}
                </button>
                <button
                  type="button"
                  onClick={() => updatePresenter({ qaEnabled: !state.qaEnabled })}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-xs font-semibold hover:border-cyan-400"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  Q&amp;A: {state.qaEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => updatePresenter({ votes: {}, questions: [], revealed: false, locked: false })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 text-xs text-slate-400 hover:text-rose-300 hover:border-rose-500/40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Réinitialiser la session' : 'Reset Session'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LivePresentationMode;
