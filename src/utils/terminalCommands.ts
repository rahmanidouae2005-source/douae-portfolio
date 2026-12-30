/**
 * v14.0.0 — Command terminal parser (pure logic, unit-tested).
 */

export type TerminalCommandName =
  | 'help'
  | 'projets'
  | 'cv'
  | 'ipo'
  | 'lab'
  | 'skills'
  | 'contact'
  | 'recruteur'
  | 'theme'
  | 'clear';

export interface TerminalCommandDef {
  name: TerminalCommandName;
  aliases: string[];
  usage: string;
  description: { fr: string; en: string };
  args?: string[];
}

export const TERMINAL_COMMANDS: TerminalCommandDef[] = [
  { name: 'help', aliases: ['aide', '?'], usage: 'help', description: { fr: 'Liste des commandes', en: 'List commands' } },
  {
    name: 'projets',
    aliases: ['projects', 'projet', 'project'],
    usage: 'projets [nom]',
    description: { fr: 'Liste les projets, ou ouvre un projet (ex. projets ipo)', en: 'List projects, or open one (e.g. projets ipo)' },
  },
  { name: 'cv', aliases: ['resume'], usage: 'cv', description: { fr: 'Ouvre le CV dynamique', en: 'Open the dynamic CV' } },
  {
    name: 'ipo',
    aliases: ['cashplus', 'cash-plus'],
    usage: 'ipo',
    description: { fr: 'Affiche l’étude d’événement IPO Cash Plus', en: 'Show the Cash Plus IPO event study' },
  },
  { name: 'lab', aliases: ['laboratoire'], usage: 'lab', description: { fr: 'Va au Financial Intelligence Lab', en: 'Go to the Financial Intelligence Lab' } },
  {
    name: 'skills',
    aliases: ['competences', 'compétences'],
    usage: 'skills',
    description: { fr: 'Va aux 10 univers de compétences', en: 'Go to the 10 skill universes' },
  },
  { name: 'contact', aliases: ['email', 'mail'], usage: 'contact', description: { fr: 'Va à l’enveloppe de contact', en: 'Go to the contact envelope' } },
  {
    name: 'recruteur',
    aliases: ['recruiter'],
    usage: 'recruteur',
    description: { fr: 'Active la vue Recruteur', en: 'Switch to Recruiter view' },
  },
  {
    name: 'theme',
    aliases: ['thème', 'theme'],
    usage: 'theme [clair|sombre|cloture]',
    description: { fr: 'Change le thème : clair, sombre ou clôture', en: 'Change theme: light, dark or closing' },
    args: ['clair', 'sombre', 'cloture', 'light', 'dark', 'closing'],
  },
  { name: 'clear', aliases: ['cls', 'effacer'], usage: 'clear', description: { fr: 'Efface la console', en: 'Clear the console' } },
];

export interface ParsedCommand {
  raw: string;
  name: TerminalCommandName | null;
  token: string;
  args: string[];
}

const strip = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function resolveCommand(token: string): TerminalCommandName | null {
  const t = strip(token.trim());
  if (!t) return null;
  for (const c of TERMINAL_COMMANDS) {
    if (c.name === t || c.aliases.map(strip).includes(t)) return c.name;
  }
  return null;
}

export function parseCommand(input: string): ParsedCommand {
  const raw = input.trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  const token = parts[0] ?? '';
  return { raw, name: resolveCommand(token), token, args: parts.slice(1).map((a) => strip(a)) };
}

export type ThemeChoice = 'ballet' | 'midnight' | 'closing';

export function resolveThemeArg(arg: string | undefined): ThemeChoice | 'cycle' | null {
  if (!arg) return 'cycle';
  const a = strip(arg);
  if (['clair', 'light', 'jour', 'ballet'].includes(a)) return 'ballet';
  if (['sombre', 'dark', 'midnight', 'nuit'].includes(a)) return 'midnight';
  if (['cloture', 'closing', 'closing-night', 'gold'].includes(a)) return 'closing';
  return null;
}

/** Autocomplete suggestions for the current input (commands, then theme args). */
export function autocomplete(input: string): string[] {
  const trimmedStart = input.replace(/^\s+/, '');
  const parts = trimmedStart.split(/\s+/);
  if (parts.length <= 1) {
    const prefix = strip(parts[0] ?? '');
    return TERMINAL_COMMANDS.filter((c) => !prefix || strip(c.name).startsWith(prefix)).map((c) => c.name);
  }
  const cmd = resolveCommand(parts[0]);
  const def = TERMINAL_COMMANDS.find((c) => c.name === cmd);
  if (!def?.args) return [];
  const prefix = strip(parts[parts.length - 1] ?? '');
  return def.args.filter((a) => strip(a).startsWith(prefix)).map((a) => `${def.name} ${a}`);
}

/** History navigation helper: returns the next index and value. */
export function navigateHistory(
  history: string[],
  index: number,
  direction: 'up' | 'down'
): { index: number; value: string } {
  if (history.length === 0) return { index: -1, value: '' };
  if (direction === 'up') {
    const next = index < 0 ? history.length - 1 : Math.max(0, index - 1);
    return { index: next, value: history[next] };
  }
  if (index < 0) return { index: -1, value: '' };
  const next = index + 1;
  if (next >= history.length) return { index: -1, value: '' };
  return { index: next, value: history[next] };
}
