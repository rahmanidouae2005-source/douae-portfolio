import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Copy,
  Download,
  FlaskConical,
  FolderKanban,
  Languages,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CASE_STUDIES, PROFILE, SKILL_NODES } from '../data/portfolioData';
import { Lang, Theme, ViewMode } from '../data/types';

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  theme: Theme;
  viewMode: ViewMode;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onToggleViewMode: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  lang,
  theme,
  viewMode,
  onClose,
  onNavigate,
  onSelectProject,
  onToggleTheme,
  onToggleLang,
  onToggleViewMode,
}) => {
  const [query, setQuery] = useState('');
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo(() => {
    const actions = [
      {
        id: 'act-recruiter',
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
        id: 'act-theme',
        group: lang === 'fr' ? 'Actions rapides' : 'Quick Actions',
        label:
          theme === 'dark'
            ? lang === 'fr'
              ? 'Passer en mode clair'
              : 'Switch to Light Mode'
            : lang === 'fr'
            ? 'Passer en mode sombre'
            : 'Switch to Dark Mode',
        icon: theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />,
        run: () => {
          onToggleTheme();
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

    const sections = [
      { id: 'dashboard', label: 'Professional Intelligence Dashboard' },
      { id: 'skills', label: 'Skills Intelligence Map' },
      { id: 'projects', label: 'Project Intelligence Center' },
      { id: 'lab', label: 'Financial Interactive Lab (Markowitz, VaR, VAN/TRI, Risques 5×5)' },
      { id: 'timeline', label: lang === 'fr' ? 'Parcours, 3e place Assur’Carrière & Certifications' : 'Timeline, 3rd Place Assur’Carrière & Certifications' },
      { id: 'contact', label: 'Contact & CV' },
    ].map((s) => ({
      id: `sec-${s.id}`,
      group: lang === 'fr' ? 'Sections' : 'Sections',
      label: s.label,
      icon: <FlaskConical className="w-4 h-4 text-cyan-400" />,
      run: () => {
        onNavigate(s.id);
        onClose();
      },
    }));

    const projects = CASE_STUDIES.map((p) => ({
      id: `proj-${p.id}`,
      group: lang === 'fr' ? 'Études de cas & Stages' : 'Case Studies & Internships',
      label: `${p.title[lang]} — ${p.organization[lang]}`,
      icon: <FolderKanban className="w-4 h-4 text-indigo-400" />,
      run: () => {
        onSelectProject(p.id);
        onClose();
      },
    }));

    const skills = SKILL_NODES.map((sk) => ({
      id: `sk-${sk.id}`,
      group: lang === 'fr' ? 'Compétences' : 'Skills',
      label: `${sk.name[lang]} (${sk.tools.join(', ')})`,
      icon: <Sparkles className="w-4 h-4 text-sky-400" />,
      run: () => {
        onNavigate('skills');
        onClose();
      },
    }));

    const all = [...actions, ...sections, ...projects, ...skills];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 12);
    return all.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [query, lang, theme, viewMode, baseUrl, onClose, onNavigate, onSelectProject, onToggleLang, onToggleTheme, onToggleViewMode]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-midnight-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-cyan-500 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'fr'
                ? 'Rechercher une section, un projet, une compétence ou une action...'
                : 'Search a section, project, skill, or quick action...'
            }
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {lang === 'fr' ? 'Aucun résultat trouvé.' : 'No matching commands.'}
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
