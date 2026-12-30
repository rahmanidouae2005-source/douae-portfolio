import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang, Theme } from '../data/types';
import { computeIpoEventStudy } from '../utils/projectSandboxMath';
import {
  autocomplete,
  navigateHistory,
  parseCommand,
  resolveThemeArg,
  TERMINAL_COMMANDS,
} from '../utils/terminalCommands';

interface Props {
  open: boolean;
  lang: Lang;
  theme: Theme;
  onClose: () => void;
  onNavigate: (href: string) => void;
  onSelectProject: (id: string) => void;
  onOpenDynamicCv: () => void;
  onRecruiter: () => void;
  onSelectTheme: (t: Theme) => void;
}

interface Line {
  kind: 'in' | 'out';
  text: string;
}

const fmt = (v: number, lang: Lang) => {
  const s = `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)} %`;
  return lang === 'fr' ? s.replace('.', ',') : s;
};

/**
 * v14.0.0 — "Command terminal": a Bloomberg-like console fed only by validated portfolio data.
 */
export const CommandTerminal: React.FC<Props> = ({
  open,
  lang,
  theme,
  onClose,
  onNavigate,
  onSelectProject,
  onOpenDynamicCv,
  onRecruiter,
  onSelectTheme,
}) => {
  const fr = lang === 'fr';
  const { data, publishedProjects } = usePortfolioStore();
  const dialogRef = useFocusTrap<HTMLDivElement>(open, onClose);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const welcome = useMemo<Line[]>(
    () => [
      {
        kind: 'out',
        text: fr
          ? 'DR TERMINAL · Console de commande du portfolio de Douae Rahmani. Tapez « help » pour la liste des commandes. Échap pour fermer.'
          : 'DR TERMINAL · Command console of Douae Rahmani’s portfolio. Type “help” for the command list. Esc to close.',
      },
    ],
    [fr]
  );
  const [lines, setLines] = useState<Line[]>(welcome);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIndex, setHistIndex] = useState(-1);
  const [suggIndex, setSuggIndex] = useState(0);

  const suggestions = useMemo(() => (value.trim() ? autocomplete(value) : []), [value]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  if (!open) return null;

  const print = (out: string[]) => setLines((prev) => [...prev, ...out.map((text) => ({ kind: 'out' as const, text }))]);

  const go = (href: string) => {
    onClose();
    window.setTimeout(() => onNavigate(href), 80);
  };

  const run = (raw: string) => {
    const parsed = parseCommand(raw);
    setLines((prev) => [...prev, { kind: 'in', text: raw }]);
    if (!parsed.token) return;
    setHistory((h) => (h[h.length - 1] === raw ? h : [...h, raw]));
    setHistIndex(-1);
    if (!parsed.name) {
      print([fr ? `Commande inconnue : « ${parsed.token} ». Tapez « help ».` : `Unknown command: “${parsed.token}”. Type “help”.`]);
      return;
    }
    switch (parsed.name) {
      case 'help':
        print(TERMINAL_COMMANDS.map((c) => `${c.usage.padEnd(26, ' ')} ${c.description[lang]}`));
        break;
      case 'projets': {
        const q = parsed.args.join(' ');
        if (q) {
          const hit = publishedProjects.find(
            (p) => p.id.includes(q) || p.title.fr.toLowerCase().includes(q) || p.title.en.toLowerCase().includes(q)
          );
          if (hit) {
            print([`${hit.title[lang]} — ${hit.organization[lang]}`]);
            onClose();
            window.setTimeout(() => onSelectProject(hit.id), 80);
          } else {
            print([fr ? `Aucun projet ne correspond à « ${q} ».` : `No project matches “${q}”.`]);
          }
          break;
        }
        print([
          fr ? `${publishedProjects.length} réalisations publiées :` : `${publishedProjects.length} published work items:`,
          ...publishedProjects.map((p) => `  ${p.id.padEnd(20, ' ')} ${p.title[lang]} · ${p.organization[lang]}`),
          fr ? 'Astuce : « projets ipo » ouvre une étude de cas.' : 'Tip: “projets ipo” opens a case study.',
        ]);
        break;
      }
      case 'cv':
        print([fr ? 'Ouverture du CV dynamique…' : 'Opening the dynamic CV…']);
        onClose();
        window.setTimeout(() => onOpenDynamicCv(), 80);
        break;
      case 'ipo': {
        const res = computeIpoEventStudy({
          beta: 1.0,
          eventDayMarketReturnPct: 0.2,
          eventDayObservedReturnPct: 1.2,
          riskFreeDailyPct: 0.01,
        });
        const ipo = publishedProjects.find((p) => p.id === 'ipo-cash-plus');
        print([
          ipo ? `${ipo.title[lang]} — ${ipo.organization[lang]}` : 'IPO Cash Plus',
          ...(ipo ? [ipo.results[lang]] : []),
          fr
            ? 'Modèle illustratif (bac à sable testé unitairement), hors observations brutes Cash Plus :'
            : 'Illustrative model (unit-tested sandbox), not the raw Cash Plus observations:',
          ...res.days.map(
            (d) =>
              `  t=${d.day >= 0 ? '+' : '−'}${Math.abs(d.day)}  AR ${fmt(d.abnormalReturnPct, lang).padStart(9, ' ')}   CAR ${fmt(d.cumulativeAbnormalReturnPct, lang)}`
          ),
          `  CAR[-2,+2] = Σ AR_t = ${fmt(res.carPct, lang)}`,
          fr ? 'Tests utilisés dans l’étude : Patell, Kolari-Pynnönen.' : 'Tests used in the study: Patell, Kolari-Pynnönen.',
        ]);
        break;
      }
      case 'lab':
        print([fr ? 'Navigation vers le Financial Intelligence Lab…' : 'Going to the Financial Intelligence Lab…']);
        go('#lab');
        break;
      case 'skills':
        print([fr ? 'Navigation vers les compétences…' : 'Going to skills…']);
        go('#skills');
        break;
      case 'contact':
        print([
          `${fr ? 'E-mail' : 'Email'} : ${data.profile.email}`,
          `LinkedIn : ${data.profile.linkedin}`,
          data.profile.availability[lang],
        ]);
        go('#contact');
        break;
      case 'recruteur':
        print([fr ? 'Activation de la vue Recruteur…' : 'Switching to Recruiter view…']);
        onClose();
        window.setTimeout(() => onRecruiter(), 80);
        break;
      case 'theme': {
        const choice = resolveThemeArg(parsed.args[0]);
        if (choice === null) {
          print([fr ? 'Thème inconnu. Utilisez : theme clair | sombre | cloture' : 'Unknown theme. Use: theme light | dark | closing']);
          break;
        }
        let next: Theme;
        if (choice === 'cycle') {
          next = theme === 'ballet' || theme === 'burgundy' ? 'midnight' : theme === 'midnight' ? 'closing' : 'ballet';
        } else {
          next = choice;
        }
        onSelectTheme(next);
        const label =
          next === 'midnight'
            ? fr ? 'sombre (Midnight)' : 'dark (Midnight)'
            : next === 'closing'
              ? fr ? 'nuit de clôture' : 'closing night'
              : fr ? 'clair (Ballet Rose)' : 'light (Ballet Rose)';
        print([`${fr ? 'Thème' : 'Theme'} → ${label}`]);
        break;
      }
      case 'clear':
        setLines([]);
        break;
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = value;
      setValue('');
      run(v);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const n = navigateHistory(history, histIndex, 'up');
      setHistIndex(n.index);
      setValue(n.value);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const n = navigateHistory(history, histIndex, 'down');
      setHistIndex(n.index);
      setValue(n.value);
    } else if (e.key === 'Tab' && suggestions.length > 0) {
      e.preventDefault();
      if (e.shiftKey) {
        setSuggIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
      } else if (suggestions.length > 1 && value !== suggestions[suggIndex]) {
        setValue(suggestions[suggIndex]);
      } else {
        setValue(suggestions[suggIndex]);
      }
    }
  };

  return (
    <div className="dr-term-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dr-term-title"
        className="dr-term"
        data-testid="command-terminal"
      >
        <div className="dr-term-bar">
          <span id="dr-term-title" className="font-mono text-xs tracking-wider">
            DR TERMINAL · {fr ? 'CONSOLE DE COMMANDE' : 'COMMAND CONSOLE'}
          </span>
          <button type="button" onClick={onClose} className="dr-term-close" aria-label={fr ? 'Fermer le terminal' : 'Close terminal'}>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div ref={logRef} className="dr-term-log" role="log" aria-live="polite" aria-relevant="additions">
          {lines.map((l, i) => (
            <pre key={i} className={l.kind === 'in' ? 'dr-term-in' : 'dr-term-out'}>
              {l.kind === 'in' ? `DR> ${l.text}` : l.text}
            </pre>
          ))}
        </div>
        {
          <ul className="dr-term-sugg" data-empty={suggestions.length === 0 ? 'true' : undefined} aria-hidden={suggestions.length === 0 ? true : undefined} aria-label={fr ? 'Suggestions' : 'Suggestions'} id="dr-term-suggestions">
            {suggestions.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  className={`dr-term-sugg-btn${i === suggIndex ? ' is-active' : ''}`}
                  onClick={() => {
                    setValue(s);
                    inputRef.current?.focus();
                  }}
                  tabIndex={-1}
                >
                  {s}
                </button>
              </li>
            ))}
            <li className="dr-term-hint">{fr ? 'Tab pour compléter' : 'Tab to complete'}</li>
          </ul>
        }
        <div className="dr-term-inputrow">
          <label htmlFor="dr-term-input" className="dr-term-prompt" aria-hidden="true">
            DR&gt;
          </label>
          <input
            id="dr-term-input"
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setSuggIndex(0);
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
            aria-label={fr ? 'Commande du terminal' : 'Terminal command'}
            aria-autocomplete="list"
            aria-controls="dr-term-suggestions"
            placeholder={fr ? 'help, projets, ipo, theme cloture…' : 'help, projets, ipo, theme closing…'}
            className="dr-term-input"
            data-testid="terminal-input"
          />
        </div>
      </div>
    </div>
  );
};
