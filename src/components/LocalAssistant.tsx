import React, { useState } from 'react';
import { ArrowUpRight, Bot, Download, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { Lang } from '../data/types';

interface LocalAssistantProps {
  lang: Lang;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onInteract?: () => void;
}

interface ActionBtn {
  label: string;
  run: () => void;
}

interface ChatMsg {
  role: 'assistant' | 'user';
  text: string;
  actions?: ActionBtn[];
}

export const LocalAssistant: React.FC<LocalAssistantProps> = ({
  lang,
  onNavigate,
  onSelectProject,
  onInteract,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const base = import.meta.env.BASE_URL;

  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    {
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Bonjour ! Je suis Ask Douae, l’assistant local vérifié du portfolio (basé uniquement sur le CV authentique de Douae Rahmani, sans IA générative externe). Que souhaitez-vous explorer ?'
          : 'Hello! I am Ask Douae, the verified local portfolio guide (powered strictly by Douae Rahmani’s authentic CV data, without external generative AI). What would you like to explore?',
    },
  ]);

  const suggestions =
    lang === 'fr'
      ? [
          'Quelles sont les compétences clés de Douae ?',
          'Montre-moi ses projets de finance quantitative',
          'Quels outils et langages utilise-t-elle ?',
          'Parle-moi de ses projets gestion des risques',
          'Comment la contacter ou télécharger son CV ?',
        ]
      : [
          'What are Douae’s strongest skills?',
          'Show me her quantitative finance projects',
          'Which programming languages does she use?',
          'Show me her risk management projects',
          'How can I contact Douae or download her CV?',
        ];

  const answerQuestion = (qRaw: string): ChatMsg => {
    const q = qRaw.toLowerCase();

    if (q.includes('arcade') || q.includes('jeu') || q.includes('game') || q.includes('escape') || q.includes('fraud') || q.includes('trading') || q.includes('genius') || q.includes('coffre') || q.includes('vault') || q.includes('secret')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'DR — Financial Arcade propose 4 expériences jouables (Financial Escape Room, The Fraud Detective, Trading Battle 100 000 MAD, Financial Genius) ainsi que le jeu secret Unlock My Portfolio (5 fragments cachés ouvrant la Surface de Risque Actuariel 3D) et un système XP à 5 niveaux.'
            : 'DR — Financial Arcade features 4 playable financial games (Financial Escape Room, The Fraud Detective, 100,000 MAD Trading Battle, Financial Genius), the hidden Unlock My Portfolio vault (5 fragments unlocking a 3D Actuarial Risk Surface), and a 5-level XP progression system.',
        actions: [
          { label: 'DR — Financial Arcade', run: () => onNavigate('arcade') },
        ],
      };
    }

    if (q.includes('quant') || q.includes('ipo') || q.includes('cash') || q.includes('capm') || q.includes('modèl') || q.includes('model')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'En finance quantitative et modélisation, Douae a mené l’étude d’événement IPO Cash Plus (CAPM, AR/CAR/CAAR, tests de Patell et Kolari-Pynnönen) ainsi que des modélisations actuarielles et financières (Markowitz, VaR/CVaR, VAN/TRI).'
            : 'In quantitative finance & modeling, Douae conducted the Cash Plus IPO event study (CAPM, AR/CAR/CAAR, Patell & Kolari-Pynnönen tests) alongside actuarial & financial modeling (Markowitz, VaR/CVaR, NPV/IRR).',
        actions: [
          { label: lang === 'fr' ? 'Ouvrir l’étude IPO Cash Plus' : 'Open Cash Plus Case Study', run: () => onSelectProject('ipo-cash-plus') },
          { label: 'Financial Lab', run: () => onNavigate('lab') },
        ],
      };
    }

    if (q.includes('risque') || q.includes('risk') || q.includes('actuar') || q.includes('assur') || q.includes('tmsa') || q.includes('contrôle') || q.includes('control')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'Douae est en 5e année Génie Financier (option Actuariat & Finance, EMSI Tanger), lauréate de la 3e place aux Olympiades du Forum Assur’Carrière (FMA, nov. 2026). Elle a effectué un stage chez TMSA (financement d’infrastructures portuaires & analyse financière/actuarielle) et à la DRI Tanger (contrôle fiscal).'
            : 'Douae is a 5th-year Financial Engineering student (Actuarial & Finance track, EMSI Tangier) and 3rd-place winner at the Forum Assur’Carrière Olympiads (FMA, Nov 2026). Her internships include TMSA (port infrastructure financing & financial/actuarial analysis) and DRI Tangier (tax control).',
        actions: [
          { label: lang === 'fr' ? 'Voir le stage TMSA' : 'Open TMSA Case Study', run: () => onSelectProject('tmsa') },
          { label: lang === 'fr' ? 'Défi Detect the Risk' : 'Detect the Risk Challenge', run: () => onNavigate('challenge') },
        ],
      };
    }

    if (q.includes('langag') || q.includes('outil') || q.includes('tool') || q.includes('python') || q.includes('compétence') || q.includes('skill')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? 'Outils et langages vérifiés sur son CV : Python (Pandas, NumPy), R (statistiques & actuariat), Excel (modélisation, TCD, KPI), SPSS, Sage, SIMPL, Word et PowerPoint. Langues : Arabe (natif), Français (C1), Anglais (C1).'
            : 'Verified CV tools & languages: Python (Pandas, NumPy), R (statistics & actuarial science), Excel (modeling, pivots, KPIs), SPSS, Sage, SIMPL, Word, and PowerPoint. Languages: Arabic (native), French (C1), English (C1).',
        actions: [
          { label: lang === 'fr' ? 'Explorer la Constellation' : 'Open Skills Universe', run: () => onNavigate('skills') },
        ],
      };
    }

    if (q.includes('contact') || q.includes('cv') || q.includes('resume') || q.includes('pfe') || q.includes('stage') || q.includes('mail')) {
      return {
        role: 'assistant',
        text:
          lang === 'fr'
            ? `Douae recherche un stage PFE de 4 mois dès le 1er février 2027. Email direct : ${PROFILE.email}. Vous pouvez aussi télécharger son CV PDF ou sa carte vCard dans la section Contact.`
            : `Douae is seeking a 4-month PFE internship starting February 1, 2027. Direct email: ${PROFILE.email}. You can also download her PDF Resume or vCard in the Contact section.`,
        actions: [
          { label: lang === 'fr' ? 'Aller au Contact interactif' : 'Go to Interactive Contact', run: () => onNavigate('contact') },
          {
            label: lang === 'fr' ? 'Télécharger le CV PDF' : 'Download Resume PDF',
            run: () => {
              const a = document.createElement('a');
              a.href = `${base}CV_Douae_RAHMANI.pdf`;
              a.download = 'CV_Douae_RAHMANI.pdf';
              a.click();
            },
          },
        ],
      };
    }

    return {
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Douae Rahmani est élève-ingénieure en 5e année Génie Financier (Actuariat & Finance) à l’EMSI Tanger, disponible pour un PFE de 4 mois dès le 1er février 2027. Son portfolio rassemble 3 stages (TMSA, DRI, STM), 5 projets majeurs, 5 certifications et 4 défis analytiques.'
          : 'Douae Rahmani is a 5th-year Financial Engineering student (Actuarial Science & Finance) at EMSI Tangier, available for a 4-month PFE starting February 1, 2027. Explore her 3 internships (TMSA, DRI, STM), 5 flagship projects, 5 certifications, and 4 analyst challenges.',
      actions: [
        { label: lang === 'fr' ? 'Projets & Études de cas' : 'Projects & Case Studies', run: () => onNavigate('projects') },
        { label: 'Think Like a Financial Analyst', run: () => onNavigate('challenge') },
      ],
    };
  };

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    onInteract?.();
    const reply = answerQuestion(clean);
    setMessages((prev) => [...prev, { role: 'user', text: clean }, reply]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            onInteract?.();
          }}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-semibold text-xs shadow-xl shadow-cyan-500/20 transition hover:scale-105"
          aria-label="Ask Douae"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Ask Douae</span>
        </button>
      ) : (
        <div className="bento-card w-[340px] sm:w-[390px] max-h-[540px] flex flex-col shadow-2xl border-cyan-500/30">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  Ask Douae
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {lang === 'fr'
                    ? 'Moteur local vérifié · Données CV uniquement'
                    : 'Verified local engine · Authentic CV data only'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              aria-label="Close Ask Douae"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-4 space-y-3 overflow-y-auto flex-1 max-h-72 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`px-3.5 py-2.5 rounded-2xl max-w-[90%] leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-cyan-500 text-slate-950 font-medium'
                      : 'bg-slate-100 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {m.text}
                </div>
                {m.actions && m.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.actions.map((act, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          act.run();
                          setOpen(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
                      >
                        {act.label.includes('CV') || act.label.includes('Resume') ? (
                          <Download className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Suggestions */}
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="px-2.5 py-1 rounded-full text-[11px] whitespace-nowrap bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-cyan-400"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'fr' ? 'Posez une question sur Douae...' : 'Ask a question about Douae...'}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
