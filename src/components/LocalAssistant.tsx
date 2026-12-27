import React, { useState } from 'react';
import { Bot, MessageSquare, Send, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { Lang } from '../data/types';

interface LocalAssistantProps {
  lang: Lang;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
}

interface ChatMsg {
  role: 'assistant' | 'user';
  text: string;
  action?: { label: string; run: () => void };
}

export const LocalAssistant: React.FC<LocalAssistantProps> = ({
  lang,
  onNavigate,
  onSelectProject,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Bonjour ! Je suis l’assistant local du portfolio de Douae Rahmani (100 % basé sur ses données réelles du CV, sans API externe). Posez-moi une question ou choisissez un raccourci ci-dessous.'
          : 'Hello! I am the local navigation assistant for Douae Rahmani’s portfolio (100% grounded in her real CV data, no external API). Ask a question or pick a shortcut below.',
    },
  ]);

  const answerQuestion = (qRaw: string): ChatMsg => {
    const q = qRaw.toLowerCase();

    if (q.includes('quant') || q.includes('ipo') || q.includes('cash') || q.includes('capm')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'En finance quantitative, Douae a mené l’étude d’événement sur l’IPO de Cash Plus (12 institutions financières cotées, CAPM, AR/CAR/CAAR, tests Patell et Kolari-Pynnönen : réaction modérée à court terme, sans impact significatif à moyen terme) et développé des modèles quantitatifs/actuariels sous Python chez TMSA.'
            : 'In quantitative finance, Douae conducted the Cash Plus IPO event study (12 listed financial institutions, CAPM, AR/CAR/CAAR, Patell & Kolari-Pynnönen tests: moderate short-term reaction, no significant medium-term impact) and built Python quantitative/actuarial models at TMSA.',
        action: {
          label: lang === 'fr' ? 'Ouvrir l’étude IPO Cash Plus →' : 'Open Cash Plus IPO Case Study →',
          run: () => onSelectProject('ipo-cash-plus'),
        },
      };
    }

    if (q.includes('risque') || q.includes('risk') || q.includes('actuar') || q.includes('assur')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'Douae se spécialise en Actuariat & Gestion des Risques à l’EMSI Tanger (mathématiques actuarielles, assurance vie/non-vie, GLM, gestion des risques). Elle a remporté la 3e place aux Olympiades du Forum Assur’Carrière (FMA, nov. 2026) et développé des modèles actuariels sous Python chez TMSA.'
            : 'Douae specializes in Actuarial Science & Risk Management at EMSI Tangier (actuarial math, life/non-life insurance, GLMs, risk management). She won 3rd place at the Forum Assur’Carrière Olympiads (FMA, Nov 2026) and built actuarial Python models at TMSA.',
        action: {
          label: lang === 'fr' ? 'Tester le Financial Lab (VaR & Risques) →' : 'Try the Financial Lab (VaR & Risk) →',
          run: () => onNavigate('lab'),
        },
      };
    }

    if (q.includes('outil') || q.includes('tool') || q.includes('python') || q.includes('stack')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'Ses outils vérifiés sur le CV sont : Python (Pandas, NumPy), R, Excel avancé (modélisation, TCD, KPI), SPSS, Sage (comptabilité), SIMPL & SIT (fiscalité), Word et PowerPoint.'
            : 'Her CV-verified tools are: Python (Pandas, NumPy), R, Advanced Excel (modeling, pivot tables, KPIs), SPSS, Sage (accounting), SIMPL & SIT (tax), Word, and PowerPoint.',
        action: {
          label: lang === 'fr' ? 'Voir la Skills Intelligence Map →' : 'View Skills Intelligence Map →',
          run: () => onNavigate('skills'),
        },
      };
    }

    if (q.includes('cv') || q.includes('resume') || q.includes('contact') || q.includes('pfe') || q.includes('dispo')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? `Douae recherche un stage PFE de 4 mois à partir du 1er février 2027 (actuariat, finance, gestion des risques). Email : ${PROFILE.email} — son CV PDF est téléchargeable directement depuis la section Contact ou le Hero.`
            : `Douae is seeking a 4-month PFE internship starting February 1, 2027 (actuarial, finance, risk management). Email: ${PROFILE.email} — her PDF resume can be downloaded directly from the Contact or Hero section.`,
        action: {
          label: lang === 'fr' ? 'Aller à Contact & CV →' : 'Go to Contact & Resume →',
          run: () => onNavigate('contact'),
        },
      };
    }

    return {
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Douae Rahmani est élève-ingénieure en 5e année de Génie Financier (Option Actuariat & Finance, EMSI Tanger). Ses domaines clés couvrent l’Actuariat & Gestion des Risques, la Finance Quantitative, l’Ingénierie Financière, le Contrôle Interne et la Data Analytics.'
          : 'Douae Rahmani is a 5th-year Financial Engineering student (Actuarial & Finance track, EMSI Tangier). Her core expertise spans Actuarial & Risk Management, Quantitative Finance, Financial Engineering, Internal Control, and Data Analytics.',
      action: {
        label: lang === 'fr' ? 'Explorer le Dashboard →' : 'Explore Dashboard →',
        run: () => onNavigate('dashboard'),
      },
    };
  };

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerQuestion(trimmed);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, reply]);
    setInput('');
  };

  const quickChips =
    lang === 'fr'
      ? [
          'Quels sont ses projets en finance quantitative ?',
          'Quels outils maîtrise-t-elle ?',
          'Ses projets en actuariat & risques ?',
          'Comment consulter son CV et la contacter ?',
        ]
      : [
          'Quantitative finance projects?',
          'Which tools does she master?',
          'Actuarial & risk experience?',
          'How to download CV & contact?',
        ];

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={lang === 'fr' ? 'Ouvrir l’assistant local' : 'Open local assistant'}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 font-medium text-xs shadow-xl shadow-cyan-500/20 hover:scale-105 transition-transform"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Assistant Portfolio' : 'Portfolio Assistant'}</span>
        </button>
      ) : (
        <div className="w-[340px] sm:w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-midnight-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-950 dark:bg-midnight-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-cyan-400" />
              <div>
                <div className="text-xs font-semibold">
                  {lang === 'fr' ? 'Assistant de navigation' : 'Navigation Assistant'}
                </div>
                <div className="text-[10px] font-mono text-cyan-300">
                  {lang === 'fr' ? 'Assistant local · Données réelles du portfolio' : 'Local assistant · Real portfolio data'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-3 max-h-72 overflow-y-auto text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-cyan-500/15 text-slate-900 dark:text-cyan-100 ml-8'
                    : 'bg-slate-100 dark:bg-midnight-950 text-slate-800 dark:text-slate-200 mr-4'
                }`}
              >
                <p>{m.text}</p>
                {m.action && (
                  <button
                    type="button"
                    onClick={() => {
                      m.action?.run();
                      setOpen(false);
                    }}
                    className="mt-2 font-mono text-[11px] text-cyan-600 dark:text-cyan-300 hover:underline block"
                  >
                    {m.action.label}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Quick Chips */}
          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => ask(chip)}
                className="text-[11px] px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'fr' ? 'Poser une question...' : 'Ask a question...'}
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-midnight-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <button
              type="submit"
              aria-label="Send"
              className="p-2 rounded-xl bg-cyan-400 text-midnight-950 hover:bg-cyan-300"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
