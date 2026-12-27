import { BiText } from '../data/types';

export type ArcadeDifficulty = 'discovery' | 'analyst' | 'expert';

export type VaultFragmentId = 'SIGMA-01' | 'CAPM-02' | 'GLM-03' | 'FMA-04' | 'VAR-05';

export type GameId = 'escape-room' | 'fraud-detective' | 'trading-battle' | 'financial-genius';

export type BadgeId =
  | 'escape-survivor'
  | 'fraud-hunter'
  | 'risk-trader'
  | 'financial-genius'
  | 'vault-breaker'
  | 'portfolio-scout';

export interface XpLevel {
  rank: number;
  name: string;
  minXp: number;
  accent: string;
}

export const XP_LEVELS: XpLevel[] = [
  { rank: 1, name: 'Curious Explorer', minXp: 0, accent: '#38bdf8' },
  { rank: 2, name: 'Junior Analyst', minXp: 120, accent: '#34d399' },
  { rank: 3, name: 'Risk Investigator', minXp: 280, accent: '#818cf8' },
  { rank: 4, name: 'Financial Strategist', minXp: 480, accent: '#f59e0b' },
  { rank: 5, name: 'Financial Intelligence Master', minXp: 720, accent: '#ec4899' },
];

export interface VaultFragmentMeta {
  id: VaultFragmentId;
  code: string;
  sectionId: string;
  label: BiText;
  clue: BiText;
}

export const VAULT_FRAGMENTS: VaultFragmentMeta[] = [
  {
    id: 'SIGMA-01',
    code: 'Σ-01',
    sectionId: 'dashboard',
    label: { fr: 'Fragment Σ-01 · Tableau de bord', en: 'Fragment Σ-01 · Dashboard' },
    clue: {
      fr: 'Caché près des indicateurs clés du Professional Intelligence Dashboard.',
      en: 'Hidden near the key metrics of the Professional Intelligence Dashboard.',
    },
  },
  {
    id: 'CAPM-02',
    code: 'β-02',
    sectionId: 'projects',
    label: { fr: 'Fragment β-02 · IPO Cash Plus', en: 'Fragment β-02 · Cash Plus IPO' },
    clue: {
      fr: 'Discret à proximité des études de cas quantitatives (Project Explorer).',
      en: 'Discreetly placed near the quantitative case studies (Project Explorer).',
    },
  },
  {
    id: 'GLM-03',
    code: 'λ-03',
    sectionId: 'skills',
    label: { fr: 'Fragment λ-03 · Skills Universe', en: 'Fragment λ-03 · Skills Universe' },
    clue: {
      fr: 'Nichée dans la constellation des compétences actuarielles et data.',
      en: 'Tucked inside the actuarial & data skills constellation.',
    },
  },
  {
    id: 'FMA-04',
    code: '★-04',
    sectionId: 'timeline',
    label: { fr: 'Fragment ★-04 · Assur’Carrière', en: 'Fragment ★-04 · Assur’Carrière' },
    clue: {
      fr: 'Proche de la distinction 3e place des Olympiades Forum Assur’Carrière.',
      en: 'Near the 3rd place distinction at the Forum Assur’Carrière Olympiads.',
    },
  },
  {
    id: 'VAR-05',
    code: 'α-05',
    sectionId: 'arcade',
    label: { fr: 'Fragment α-05 · Financial Arcade', en: 'Fragment α-05 · Financial Arcade' },
    clue: {
      fr: 'Dissimulé dans le terminal de commande du hub DR — Financial Arcade.',
      en: 'Hidden in the command bar of the DR — Financial Arcade hub.',
    },
  },
];

export interface BadgeMeta {
  id: BadgeId;
  title: BiText;
  description: BiText;
  color: string;
}

export const ARCADE_BADGES: BadgeMeta[] = [
  {
    id: 'escape-survivor',
    title: { fr: 'CFO de Crise', en: 'Crisis CFO' },
    description: {
      fr: 'Mission: Survival — The Last 5 Minutes terminée avec redressement.',
      en: 'Completed Mission: Survival — The Last 5 Minutes with turnaround.',
    },
    color: '#06b6d4',
  },
  {
    id: 'fraud-hunter',
    title: { fr: 'Auditeur Forensic', en: 'Forensic Auditor' },
    description: {
      fr: 'Enquête The Fraud Detective résolue (anomalies & contrôles identifiés).',
      en: 'Solved The Fraud Detective dossier (anomalies & controls identified).',
    },
    color: '#f59e0b',
  },
  {
    id: 'risk-trader',
    title: { fr: 'Maître du Ratio de Sharpe', en: 'Sharpe Ratio Strategist' },
    description: {
      fr: 'Simulation Trading Battle complétée avec maîtrise du risque.',
      en: 'Completed Trading Battle with disciplined risk-adjusted performance.',
    },
    color: '#10b981',
  },
  {
    id: 'financial-genius',
    title: { fr: 'Esprit Quantitatif', en: 'Quantitative Mind' },
    description: {
      fr: 'Session Who Wants to Be a Financial Genius? réussie.',
      en: 'Completed Who Wants to Be a Financial Genius? arena.',
    },
    color: '#8b5cf6',
  },
  {
    id: 'vault-breaker',
    title: { fr: 'Clé du Coffre Numérique', en: 'Digital Vault Keyholder' },
    description: {
      fr: 'Les 5 fragments cachés d’Unlock My Portfolio ont été réunis.',
      en: 'Collected all 5 hidden fragments of Unlock My Portfolio.',
    },
    color: '#ec4899',
  },
  {
    id: 'portfolio-scout',
    title: { fr: 'Explorateur Analytique', en: 'Analytical Explorer' },
    description: {
      fr: 'A exploré plusieurs projets réels et compétences du portfolio.',
      en: 'Explored real projects and skills across the portfolio.',
    },
    color: '#3b82f6',
  },
];

export interface ArcadeSettings {
  difficulty: ArcadeDifficulty;
  noTimer: boolean;
  soundEnabled: boolean; // strictly false by default
  hapticEnabled: boolean;
}

export interface GamificationState {
  xp: number;
  awardedKeys: string[];
  badges: BadgeId[];
  vaultFragments: VaultFragmentId[];
  bestScores: Partial<Record<GameId, number>>;
  completedGames: GameId[];
  settings: ArcadeSettings;
}

const STORAGE_KEY = 'dr-v3-gamification-v1';

export const DEFAULT_GAMIFICATION_STATE: GamificationState = {
  xp: 0,
  awardedKeys: [],
  badges: [],
  vaultFragments: [],
  bestScores: {},
  completedGames: [],
  settings: {
    difficulty: 'analyst',
    noTimer: false,
    soundEnabled: false,
    hapticEnabled: false,
  },
};

export function loadGamificationState(): GamificationState {
  if (typeof window === 'undefined') return DEFAULT_GAMIFICATION_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GAMIFICATION_STATE;
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      awardedKeys: Array.isArray(parsed.awardedKeys) ? parsed.awardedKeys : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      vaultFragments: Array.isArray(parsed.vaultFragments) ? parsed.vaultFragments : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      completedGames: Array.isArray(parsed.completedGames) ? parsed.completedGames : [],
      settings: {
        difficulty: parsed.settings?.difficulty || 'analyst',
        noTimer: Boolean(parsed.settings?.noTimer),
        soundEnabled: Boolean(parsed.settings?.soundEnabled),
        hapticEnabled: Boolean(parsed.settings?.hapticEnabled),
      },
    };
  } catch {
    return DEFAULT_GAMIFICATION_STATE;
  }
}

export function saveGamificationState(state: GamificationState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetGamificationState(): GamificationState {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return { ...DEFAULT_GAMIFICATION_STATE, settings: { ...DEFAULT_GAMIFICATION_STATE.settings } };
}

export function getLevelInfo(xp: number): {
  current: XpLevel;
  next: XpLevel | null;
  progressPct: number;
  xpToNext: number;
} {
  let current = XP_LEVELS[0];
  let next: XpLevel | null = XP_LEVELS[1];
  for (let i = 0; i < XP_LEVELS.length; i++) {
    if (xp >= XP_LEVELS[i].minXp) {
      current = XP_LEVELS[i];
      next = XP_LEVELS[i + 1] || null;
    }
  }
  if (!next) {
    return { current, next: null, progressPct: 100, xpToNext: 0 };
  }
  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    current,
    next,
    progressPct: Math.min(100, Math.max(0, Math.round((gained / span) * 100))),
    xpToNext: Math.max(0, next.minXp - xp),
  };
}
