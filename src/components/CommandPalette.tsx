import { useFocusTrap } from '../hooks/useFocusTrap';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Compass,
  Copy,
  Download,
  FlaskConical,
  FolderKanban,
  Gamepad2,
  KeyRound,
  Languages,
  Layers,
  Moon,
  Radio,
  Search,
  Sparkles,
  Sun,
  Terminal,
  UserCheck,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, Theme, ViewMode } from '../data/types';

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  theme: Theme;
  viewMode: ViewMode;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onSelectTheme: (theme: Theme) => void;
  onToggleLang: () => void;
  onToggleViewMode: () => void;
  onOpenJourney: () => void;
  onOpenPassport: () => void;
  onOpenLive: () => void;
  onOpenTerminal: () => void;
  onOpenVault: () => void;
  onOpenXp: () => void;
  onOpenQuest: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  lang,
  theme,
  viewMode,
  onClose,
  onNavigate,
  onSelectProject,
  onSelectTheme,
  onToggleLang,
  onToggleViewMode,
  onOpenJourney,
  onOpenPassport,
  onOpenLive,
  onOpenTerminal,
  onOpenVault,
  onOpenXp,
  onOpenQuest,
}) => {
  const { data, publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const PROFILE = data.profile;
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allItems = useMemo(() => {
    const nav = [
      {
        id: 'nav-quest',
        group: 'DOUAE QUEST V4',
        label: lang === 'fr' ? 'DOUAE QUEST — Enter My World (Jeu 2D 6 Mondes)' : 'DOUAE QUEST — Enter My World (2D 6-World Game)',
        icon: <Gamepad2 className="w-4 h-4 text-amber-400" />,
        run: () => {
          onOpenQuest();
          onClose();
        },
      },
      {
        id: 'nav-arcade',
        group: 'Arcade V3',
        label: lang === 'fr' ? 'DR — Financial Arcade (4 Jeux Interactifs)' : 'DR — Financial Arcade (4 Playable Games)',
        icon: <Gamepad2 className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onNavigate('arcade');
          onClose();
        },
      },
      {
        id: 'nav-vault',
        group: 'Arcade V3',
        label: lang === 'fr' ? 'Unlock My Portfolio — Coffre Numérique 3D' : 'Unlock My Portfolio — 3D Secret Vault',
        icon: <KeyRound className="w-4 h-4 text-fuchsia-400" />,
        run: () => {
          onClose();
          onOpenVault();
        },
      },
      {
        id: 'nav-xp',
        group: 'Arcade V3',
        label: lang === 'fr' ? 'Tableau XP, Niveaux & Badges' : 'XP Progression, Levels & Badges',
        icon: <Sparkles className="w-4 h-4 text-amber-400" />,
        run: () => {
          onClose();
          onOpenXp();
        },
      },
      {
        id: 'nav-challenge',
        group: 'Navigation',
        label: lang === 'fr' ? 'Think Like a Financial Analyst (4 Défis)' : 'Think Like a Financial Analyst (4 Challenges)',
        icon: <Sparkles className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onNavigate('challenge');
          onClose();
        },
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: lang === 'fr' ? 'Interactive Project Explorer & Sandboxes' : 'Interactive Project Explorer & Sandboxes',
        icon: <FolderKanban className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onNavigate('projects');
          onClose();
        },
      },
      {
        id: 'nav-skills',
        group: 'Navigation',
        label: lang === 'fr' ? 'Interactive Skills Universe (Constellation)' : 'Interactive Skills Universe (Constellation)',
        icon: <Layers className="w-4 h-4 text-indigo-400" />,
        run: () => {
          onNavigate('skills');
          onClose();
        },
      },
      {
        id: 'nav-lab',
        group: 'Navigation',
        label: 'Financial Interactive Lab (Markowitz, VaR, VAN/TRI)',
        icon: <FlaskConical className="w-4 h-4 text-emerald-400" />,
        run: () => {
          onNavigate('lab');
          onClose();
        },
      },
    ];

    const v2Modes = [
      {
        id: 'v2-journey',
        group: 'Experience V2',
        label: lang === 'fr' ? 'Changer de profil visiteur (Visitor Journey)' : 'Switch Visitor Profile (Visitor Journey)',
        icon: <UserCheck className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onClose();
          onOpenJourney();
        },
      },
      {
        id: 'v2-passport',
        group: 'Experience V2',
        label: lang === 'fr' ? 'Ouvrir mon Portfolio Passport' : 'Open Portfolio Passport',
        icon: <Compass className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onClose();
          onOpenPassport();
        },
      },
      {
        id: 'v2-live',
        group: 'Experience V2',
        label: lang === 'fr' ? 'Lancer Live Presentation Mode (QR + Votes)' : 'Launch Live Presentation Mode (QR + Polls)',
        icon: <Radio className="w-4 h-4 text-indigo-400" />,
        run: () => {
          onClose();
          onOpenLive();
        },
      },
      {
        id: 'v2-terminal',
        group: 'Easter Egg',
        label: 'Analyst Terminal Mode (Ctrl+Shift+T)',
        icon: <Terminal className="w-4 h-4 text-emerald-400" />,
        run: () => {
          onClose();
          onOpenTerminal();
        },
      },
    ];

    const quick = [
      {
        id: 'act-mode',
        group: lang === 'fr' ? 'Actions rapides' : 'Quick Actions',
        label:
          viewMode === 'immersive'
            ? lang === 'fr'
              ? 'Activer le Recruiter Mode (synthèse 10s)'
              : 'Switch to Recruiter Mode (10s brief)'
            : lang === 'fr'
            ? 'Revenir à l’expérience Immersive'
            : 'Return to Immersive Experience',
        icon: viewMode === 'immersive' ? <Briefcase className="w-4 h-4 text-indigo-400" /> : <Sparkles className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onToggleViewMode();
          onClose();
        },
      },
      {
        id: 'act-theme-ballet',
        group: lang === 'fr' ? 'Ambiances visuelles' : 'Visual Themes',
        label: 'Thème · Ballet Rose (Ivory & Rose Gold)',
        icon: <Sun className="w-4 h-4 text-rosegold" />,
        run: () => {
          onSelectTheme('ballet');
          onClose();
        },
      },
      {
        id: 'act-theme-burgundy',
        group: lang === 'fr' ? 'Ambiances visuelles' : 'Visual Themes',
        label: 'Thème · Burgundy Elegance (Cream & Wine)',
        icon: <Sun className="w-4 h-4 text-burgundy" />,
        run: () => {
          onSelectTheme('burgundy');
          onClose();
        },
      },
      {
        id: 'act-theme-midnight',
        group: lang === 'fr' ? 'Ambiances visuelles' : 'Visual Themes',
        label: 'Thème · Midnight Muse (Plum & Rose Gold)',
        icon: <Moon className="w-4 h-4 text-dusty" />,
        run: () => {
          onSelectTheme('midnight');
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: lang === 'fr' ? 'Actions rapides' : 'Quick Actions',
        label: lang === 'fr' ? 'Switch language to English (EN)' : 'Passer la langue en Français (FR)',
        icon: <Languages className="w-4 h-4 text-cyan-400" />,
        run: () => {
          onToggleLang();
          onClose();
        },
      },
      {
        id: 'act-copy-email',
        group: lang === 'fr' ? 'Actions rapides' : 'Quick Actions',
        label: `${lang === 'fr' ? 'Copier l’email :' : 'Copy email:'} ${PROFILE.email}`,
        icon: <Copy className="w-4 h-4 text-emerald-400" />,
        run: () => {
          navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
          onClose();
        },
      },
      {
        id: 'act-cv',
        group: lang === 'fr' ? 'Actions rapides' : 'Quick Actions',
        label: lang === 'fr' ? 'Télécharger le CV PDF' : 'Download Resume PDF',
        icon: <Download className="w-4 h-4 text-cyan-400" />,
        run: () => {
          const a = document.createElement('a');
          a.href = `${baseUrl}CV_Douae_RAHMANI.pdf`;
          a.download = 'CV_Douae_RAHMANI.pdf';
          a.click();
          onClose();
        },
      },
    ];

    const projects = CASE_STUDIES.map((c) => ({
      id: `proj-${c.id}`,
      group: lang === 'fr' ? 'Études de cas' : 'Case Studies',
      label: c.title[lang],
      icon: <FolderKanban className="w-4 h-4 text-cyan-400" />,
      run: () => {
        onSelectProject(c.id);
        onClose();
      },
    }));

    return [...v2Modes, ...nav, ...quick, ...projects];
  }, [
    lang,
    theme,
    viewMode,
    baseUrl,
    onClose,
    onNavigate,
    onSelectProject,
    onToggleLang,
    onSelectTheme,
    onToggleViewMode,
    onOpenJourney,
    onOpenPassport,
    onOpenLive,
    onOpenTerminal,
  ]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (it) => it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const trapRef = useFocusTrap<HTMLDivElement>(open, onClose);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="bento-card w-full max-w-xl overflow-hidden shadow-2xl"
        ref={trapRef} role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'fr'
                ? 'Rechercher une commande, un projet, Analyst Terminal, Live Mode...'
                : 'Search a command, project, Analyst Terminal, Live Mode...'
            }
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              {lang === 'fr' ? 'Aucun résultat.' : 'No matching commands.'}
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  <span className="text-sm text-slate-800 dark:text-slate-100 truncate">
                    {item.label}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
