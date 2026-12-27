import React, { useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, PassportMilestoneId } from '../data/types';

interface AnalystTerminalProps {
  open: boolean;
  lang: Lang;
  unlockedPassport: PassportMilestoneId[];
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenLive: () => void;
  onSelectProject: (id: string) => void;
}

interface Line {
  kind: 'cmd' | 'out';
  text: string;
}

export const AnalystTerminal: React.FC<AnalystTerminalProps> = ({
  open,
  lang,
  unlockedPassport,
  onClose,
  onNavigate,
  onOpenLive,
  onSelectProject,
}) => {
  const { data, publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const PROFILE = data.profile;
  const SKILL_DOMAINS = data.domains;
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([
    {
      kind: 'out',
      text: 'DOUAE RAHMANI // ANALYST TERMINAL v2.0 — Type "help" for available commands.',
    },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const exec = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    const next: Line[] = [...lines, { kind: 'cmd', text: `> ${raw.trim()}` }];

    if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    }
    if (cmd === 'exit' || cmd === 'quit') {
      onClose();
      setInput('');
      return;
    }
    if (cmd === 'help') {
      next.push({
        kind: 'out',
        text: 'Commands: profile | projects | skills | assur | challenge | lab | passport | live | cv | contact | clear | exit',
      });
    } else if (cmd === 'profile') {
      next.push({
        kind: 'out',
        text: `${PROFILE.name} — ${PROFILE.role[lang]}\n${PROFILE.school[lang]}\n${PROFILE.availability[lang]}\nEmail: ${PROFILE.email}`,
      });
    } else if (cmd === 'projects') {
      next.push({
        kind: 'out',
        text: CASE_STUDIES.map((c, i) => `[${i + 1}] ${c.id} — ${c.title[lang]} (${c.year})`).join('\n') + '\nTip: type a project id (e.g. "tmsa" or "ipo-cash-plus") to open its case study.',
      });
    } else if (CASE_STUDIES.some((c) => c.id === cmd)) {
      onSelectProject(cmd);
      onClose();
      setInput('');
      return;
    } else if (cmd === 'skills') {
      next.push({
        kind: 'out',
        text:
          SKILL_DOMAINS.map((d) => `• ${d.label[lang]}`).join('\n') +
          '\nStack: ' +
          PROFILE.toolsOrdered.map((t) => t.name).join(', '),
      });
    } else if (cmd === 'assur') {
      next.push({
        kind: 'out',
        text: `${PROFILE.distinction.badge[lang]} (${PROFILE.distinction.date[lang]})\n${PROFILE.distinction.detail[lang]}`,
      });
    } else if (cmd === 'passport') {
      next.push({
        kind: 'out',
        text: `Portfolio Passport: ${unlockedPassport.length}/8 unlocked [${unlockedPassport.join(', ') || 'none'}]`,
      });
    } else if (cmd === 'challenge') {
      onNavigate('challenge');
      onClose();
      setInput('');
      return;
    } else if (cmd === 'lab') {
      onNavigate('lab');
      onClose();
      setInput('');
      return;
    } else if (cmd === 'contact') {
      onNavigate('contact');
      onClose();
      setInput('');
      return;
    } else if (cmd === 'live') {
      onClose();
      onOpenLive();
      setInput('');
      return;
    } else if (cmd === 'cv') {
      const a = document.createElement('a');
      a.href = `${base}CV_Douae_RAHMANI.pdf`;
      a.download = 'CV_Douae_RAHMANI.pdf';
      a.click();
      next.push({ kind: 'out', text: 'Downloading CV_Douae_RAHMANI.pdf...' });
    } else {
      next.push({ kind: 'out', text: `Unknown command "${cmd}". Type "help".` });
    }

    setLines(next);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Analyst Terminal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-[#040812] border border-cyan-500/40 shadow-2xl overflow-hidden font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
            <Terminal className="w-4 h-4" />
            <span>ANALYST TERMINAL // DOUAE RAHMANI (Ctrl+Shift+T)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white"
            aria-label="Close Terminal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 h-80 overflow-y-auto space-y-2 text-xs">
          {lines.map((l, i) => (
            <pre
              key={i}
              className={`whitespace-pre-wrap leading-relaxed ${
                l.kind === 'cmd' ? 'text-cyan-300 font-bold' : 'text-slate-300'
              }`}
            >
              {l.text}
            </pre>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            exec(input);
          }}
          className="px-4 py-3 border-t border-slate-800 flex items-center gap-2 bg-slate-950"
        >
          <span className="text-cyan-400 text-xs font-bold">douae@fin-intel:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="help, profile, projects, skills, assur, challenge, lab, cv..."
            className="flex-1 bg-transparent text-xs text-white focus:outline-none placeholder:text-slate-600"
          />
        </form>
      </div>
    </div>
  );
};

export default AnalystTerminal;
