import React, { useEffect, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { MessageSquare, ArrowUpRight, Send, X } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface LocalAssistantProps {
  lang: Lang;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (id: string) => void;
  onOpenDynamicCv?: () => void;
  onOpenGalaxy?: () => void;
  onInteract?: () => void;
  hidden?: boolean;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

interface ActionBtn {
  label: string;
  onClick: () => void;
}

interface ChatMsg {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  actions?: ActionBtn[];
}

const layoutRect = (el: HTMLElement) => {
  let top = 0;
  let left = 0;
  let current: HTMLElement | null = el;
  while (current) {
    top += current.offsetTop;
    left += current.offsetLeft;
    current = current.offsetParent as HTMLElement | null;
  }
  top -= window.scrollY;
  left -= window.scrollX;
  return { top, bottom: top + el.offsetHeight, left, right: left + el.offsetWidth, height: el.offsetHeight };
};

export const LocalAssistant: React.FC<LocalAssistantProps> = ({
  lang,
  onNavigate,
  onSelectProject,
  onOpenDynamicCv,
  onOpenGalaxy,
  onInteract,
  hidden = false,
  externalOpen,
  onExternalOpenChange,
}) => {
  const [contactVisible, setContactVisible] = useState(false);
  const [clearingQuote, setClearingQuote] = useState(false);
  const [launcherOffset, setLauncherOffset] = useState(0);
  const {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
    publishedTimeline,
    publishedAchievements,
  } = usePortfolioStore();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof val === 'function' ? val(open) : val;
    setInternalOpen(next);
    onExternalOpenChange?.(next);
  };
  const dialogRef = useFocusTrap<HTMLDivElement>(open, () => setOpen(false));

  useEffect(() => {
    const checkContact = () => {
      const target = document.getElementById('contact');
      // On small screens, step aside while the launcher would cover the hero quote.
      const protectedText = document.querySelectorAll(
        '[data-testid="hero-signature-quote"], #top .dr-intro-distinction'
      );
      let overlaps = false;
      if (window.innerWidth < 640) {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const launcherTop = vh - 20 - 44;
        const launcherLeft = window.innerWidth - 20 - 120;
        protectedText.forEach((el) => {
          const q = layoutRect(el as HTMLElement);
          if (q.height > 0 && q.bottom > launcherTop - 8 && q.top < vh && q.right > launcherLeft) {
            overlaps = true;
          }
        });
      }
      // Keep the launcher available by moving it above the quote when there is room.
      let offset = 0;
      if (overlaps) {
        const quote = document.querySelector('[data-testid="hero-signature-quote"]');
        if (quote) {
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const candidate = Math.ceil((vh - 20) - (layoutRect(quote as HTMLElement).top - 10));
          if (candidate > 0 && (vh - 20 - candidate - 40) >= 76) offset = candidate;
        }
      }
      setLauncherOffset(offset);
      setClearingQuote(overlaps && offset === 0);
      if (!target) {
        setContactVisible(false);
        return;
      }
      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const visiblePx = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      setContactVisible(visiblePx > 40);
    };
    checkContact();
    window.addEventListener('scroll', checkContact, { passive: true });
    window.addEventListener('resize', checkContact, { passive: true });
    window.addEventListener('load', checkContact);
    document.addEventListener('animationend', checkContact);
    const observer = new ResizeObserver(checkContact);
    observer.observe(document.body);
    document.fonts?.ready.then(checkContact);
    return () => {
      window.removeEventListener('scroll', checkContact);
      window.removeEventListener('resize', checkContact);
      window.removeEventListener('load', checkContact);
      document.removeEventListener('animationend', checkContact);
      observer.disconnect();
    };
  }, [hidden]);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text:
        lang === 'fr'
          ? 'Bonjour ! Je suis Douae AI, assistant local de navigation ancré strictement sur les données validées du portfolio de Douae Rahmani (aucune clé API externe, aucune donnée inventée). Posez-moi une question sur ses certifications, projets, 10 univers de compétences, le Financial Lab ou sa disponibilité PFE.'
          : 'Hello! I am Douae AI, a local portfolio guide grounded strictly in Douae Rahmani’s validated portfolio data (no external API key, no invented facts). Ask me about her certifications, projects, 10 skill universes, Financial Lab, or PFE availability.',
    },
  ]);

  const answerQuestion = (rawQuery: string): { text: string; actions?: ActionBtn[] } => {
    const q = rawQuery.toLowerCase();
    const { profile } = data;

    // 1. Certifications (100% live from publishedCertifications)
    if (/certif|dipl|coursera|ibm|educba|ofppt|formation qualif/.test(q)) {
      const list = publishedCertifications
        .map((c) => '• ' + c.title[lang] + ' (' + c.issuer + (c.date ? ', ' + c.date : '') + ')')
        .join('\n');
      return {
        text:
          (lang === 'fr'
            ? 'Douae détient actuellement ' + publishedCertifications.length + ' certifications publiées (synchronisées en temps réel) :\n'
            : 'Douae currently holds ' + publishedCertifications.length + ' published certifications (synced live):\n') +
          list,
        actions: [
          {
            label: lang === 'fr' ? 'Voir la timeline & certifications' : 'View timeline & certifications',
            onClick: () => onNavigate('timeline'),
          },
          ...(onOpenGalaxy
            ? [{ label: lang === 'fr' ? 'DR Financial Galaxy (Achievement World)' : 'DR Financial Galaxy (Achievement World)', onClick: onOpenGalaxy }]
            : []),
        ],
      };
    }

    // 2. Projects & Internships (100% live from publishedProjects)
    if (/projet|stage|tmsa|cash|ipo|ocp|dri|stm|akdital|montage|exp[eé]rience/.test(q)) {
      const matched = publishedProjects.filter(
        (p) =>
          p.title.fr.toLowerCase().includes(q) ||
          p.title.en.toLowerCase().includes(q) ||
          p.organization.fr.toLowerCase().includes(q) ||
          p.tools.some((t) => q.includes(t.toLowerCase()))
      );
      const items = matched.length > 0 ? matched : publishedProjects;
      const list = items
        .slice(0, 6)
        .map((p) => '• ' + p.title[lang] + ' — ' + p.organization[lang] + ' (' + p.period[lang] + ')')
        .join('\n');
      return {
        text:
          (lang === 'fr'
            ? 'Voici ' + items.length + ' réalisations publiées dans le portfolio :\n'
            : 'Here are ' + items.length + ' published items in the portfolio:\n') + list,
        actions: items.slice(0, 3).map((p) => ({
          label: p.title[lang].slice(0, 32),
          onClick: () => onSelectProject(p.id),
        })),
      };
    }

    // 3. Skills & Tools (live from publishedSkills & profile.toolsOrdered)
    if (/comp[eé]tence|skill|python|excel|spss|sage|simpl|actuar|risque|outil|r/.test(q)) {
      const tools = profile.toolsOrdered.map((t) => t.name).join(', ');
      const skills = publishedSkills.slice(0, 6).map((s) => s.name[lang]).join(', ');
      return {
        text:
          lang === 'fr'
            ? 'Outils vérifiés : ' + tools + '. Compétences clés publiées (' + publishedSkills.length + ') : ' + skills + '.'
            : 'Verified tools: ' + tools + '. Published skills (' + publishedSkills.length + '): ' + skills + '.',
        actions: [{ label: lang === 'fr' ? 'Explorer les compétences' : 'Explore skills', onClick: () => onNavigate('skills') }],
      };
    }

    // 4. Contact, Availability, PFE, CV
    if (/contact|email|mail|linkedin|github|pfe|disponib|cv|recrut/.test(q)) {
      return {
        text:
          lang === 'fr'
            ? profile.name + ' — ' + profile.availability.fr + '. Email : ' + profile.email + '. Localisation : ' + profile.location.fr + '.'
            : profile.name + ' — ' + profile.availability.en + '. Email: ' + profile.email + '. Location: ' + profile.location.en + '.',
        actions: [
          { label: lang === 'fr' ? 'Espace Contact' : 'Contact Section', onClick: () => onNavigate('contact') },
          ...(onOpenDynamicCv
            ? [{ label: lang === 'fr' ? 'Ouvrir le CV Dynamique ATS' : 'Open Dynamic ATS CV', onClick: onOpenDynamicCv }]
            : []),
        ],
      };
    }

    // 5. Distinctions & Timeline
    if (/prix|fma|assur|medays|distinction|parcours|emsi|formation/.test(q)) {
      const ach = publishedAchievements.map((a) => '• ' + a.title[lang] + ' (' + a.date + ')').join('\n');
      const edu = publishedTimeline
        .filter((t) => t.category === 'education')
        .map((e) => '• ' + e.title[lang] + ' — ' + e.organization[lang])
        .join('\n');
      return {
        text: (lang === 'fr' ? 'Formation & distinctions publiées :\n' : 'Published education & honors:\n') + edu + '\n' + ach,
        actions: [{ label: lang === 'fr' ? 'Voir la timeline' : 'View timeline', onClick: () => onNavigate('timeline') }],
      };
    }

    // 6. Dynamic keyword search across certifications + projects + skills before falling back
    const matchingCert = publishedCertifications.find(
      (c) => c.title.fr.toLowerCase().includes(q) || c.title.en.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q)
    );
    if (matchingCert) {
      return {
        text:
          (lang === 'fr' ? 'Certification trouvée dans la base en direct : ' : 'Certification found in live database: ') +
          matchingCert.title[lang] +
          ' — ' +
          matchingCert.issuer +
          (matchingCert.date ? ' (' + matchingCert.date + ')' : '') +
          '. ' +
          matchingCert.summary[lang],
      };
    }

    return {
      text:
        lang === 'fr'
          ? 'Cette information ne figure pas dans les données publiques vérifiées du portfolio. Je peux répondre en direct sur les ' +
            publishedProjects.length +
            ' projets, ' +
            publishedCertifications.length +
            ' certifications, ' +
            publishedSkills.length +
            ' compétences, le parcours EMSI ou la disponibilité PFE.'
          : 'That information is not present in the verified public portfolio data. I can answer live about the ' +
            publishedProjects.length +
            ' projects, ' +
            publishedCertifications.length +
            ' certifications, ' +
            publishedSkills.length +
            ' skills, EMSI education, or PFE availability.',
    };
  };

  const handleSend = (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;
    onInteract?.();
    const reply = answerQuestion(q);
    setMessages((prev) => [
      ...prev,
      { id: 'u-' + Date.now(), role: 'user', text: q },
      { id: 'a-' + Date.now() + '1', role: 'assistant', text: reply.text, actions: reply.actions },
    ]);
    setInput('');
  };

  if (hidden && !open) return null;

  return (
    <>
      {!contactVisible && !open && (
      <button
        type="button"
        data-testid="ask-douae-toggle-btn"
        onClick={() => {
          setOpen((o) => !o);
          onInteract?.();
        }}
        aria-label="Douae AI"
        style={launcherOffset ? { transform: 'translateY(-' + launcherOffset + 'px)' } : undefined}
        className={"fixed bottom-5 right-5 z-[80] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-burgundy dark:bg-sigpink text-ivory dark:text-midnight-950 font-medium text-xs border border-burgundy/40 dark:border-sigpink/40 transition-colors hover:bg-[#5C1B36] print:hidden" + (clearingQuote ? ' is-clearing-quote' : '')}
      >
        <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Douae AI</span>
      </button>
      )}

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'fr' ? 'Assistant portfolio Douae Rahmani' : 'Douae Rahmani portfolio assistant'}
          data-testid="ask-douae-panel"
          className="fixed bottom-20 right-4 sm:right-5 z-[85] w-[calc(100vw-2rem)] sm:w-96 max-h-[70vh] rounded-2xl border border-slate-700/80 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-xl flex flex-col overflow-hidden print:hidden"
        >
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-sigpink" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-white">Douae AI · Synchronisé</p>
                <p className="text-[10px] text-slate-400">
                  {publishedProjects.length} projets · {publishedCertifications.length} certifications · live
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs" data-testid="ask-douae-messages">
            {messages.map((m) => (
              <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={
                    'max-w-[88%] rounded-xl px-3 py-2 whitespace-pre-line leading-relaxed ' +
                    (m.role === 'user'
                      ? 'bg-burgundy text-ivory font-medium'
                      : 'bg-slate-900 border border-slate-800 text-slate-200')
                  }
                >
                  {m.text}
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.actions.map((act) => (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => {
                            act.onClick();
                            setOpen(false);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-burgundy/30 text-ballet text-[11px] border border-sigpink/35"
                        >
                          {act.label}
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 border-t border-slate-800/80 flex gap-1.5 overflow-x-auto">
            {[
              lang === 'fr' ? 'Quelles certifications ?' : 'Certifications?',
              lang === 'fr' ? 'Projets TMSA & Finance' : 'Projects',
              lang === 'fr' ? 'Disponibilité PFE & CV' : 'PFE & CV',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-sigpink/50 text-[11px] text-slate-300 whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              data-testid="ask-douae-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'fr' ? 'Posez une question sur Douae...' : 'Ask about Douae...'}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-sigpink focus:outline-none"
            />
            <button
              type="submit"
              data-testid="ask-douae-send-btn"
              aria-label="Envoyer"
              className="p-2 rounded-xl bg-burgundy text-ivory hover:opacity-90"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
