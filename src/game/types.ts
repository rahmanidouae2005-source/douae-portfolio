import { BiText } from '../data/types';

export type PowerId = 'finance' | 'data' | 'risk' | 'audit' | 'quant' | 'strategy';
export type WorldId = 1 | 2 | 3 | 4 | 5 | 6;

export interface PowerDef {
  id: PowerId;
  key: '1' | '2' | '3' | '4' | '5' | '6';
  worldId: WorldId;
  name: BiText;
  skillTitle: BiText;
  shortLabel: BiText;
  description: BiText;
  color: string;
  duration: number;
  cooldown: number;
  projectIds: string[];
  cvProof: BiText;
}

export type PlatformKind =
  | 'solid'
  | 'oneway'
  | 'moving'
  | 'finance'
  | 'hidden'
  | 'bounce'
  | 'wave';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phase?: number;
  label?: string;
}

export type HazardKind = 'spike' | 'laser' | 'hidden_trap' | 'barrier';

export interface HazardDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: HazardKind;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  phase?: number;
}

export type EnemyKind = 'drone' | 'crash_orb' | 'glitch' | 'risk_pulse' | 'uncertainty';

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: EnemyKind;
  minX: number;
  maxX: number;
  speed: number;
  amplitudeY?: number;
}

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  label: BiText;
}

export interface SwitchNodeDef {
  id: string;
  x: number;
  y: number;
  kind: 'gate' | 'boss_node' | 'data_node';
  label: string;
  unlocksBarrierId?: string;
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  kind: 'coin' | 'crystal' | 'relic';
  label: BiText;
  sublabel?: BiText;
  powerId?: PowerId;
  projectId?: string;
  hiddenUntilDataVision?: boolean;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
  label: BiText;
}

export interface NpcDef {
  id: string;
  x: number;
  y: number;
  name: string;
  role: BiText;
  accent: string;
  lines: BiText[];
}

export type BossKind = 'maze' | 'crash' | 'chaos' | 'storm' | 'gauntlet' | 'uncertainty';

export interface BossDef {
  id: string;
  name: BiText;
  subtitle: BiText;
  x: number;
  y: number;
  w: number;
  h: number;
  arenaMinX: number;
  arenaMaxX: number;
  kind: BossKind;
  nodesRequired: number;
  color: string;
}

export interface WorldTheme {
  skyTop: string;
  skyBottom: string;
  accent: string;
  secondary: string;
  groundFill: string;
  groundTop: string;
  gridColor: string;
  backdropKind: 'campus' | 'city' | 'data' | 'vault' | 'quantum' | 'tower';
}

export interface WorldDef {
  id: WorldId;
  code: string;
  title: BiText;
  subtitle: BiText;
  locationTag: BiText;
  difficulty: BiText;
  theme: WorldTheme;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number };
  platforms: PlatformDef[];
  hazards: HazardDef[];
  enemies: EnemyDef[];
  portals: PortalDef[];
  switches: SwitchNodeDef[];
  collectibles: CollectibleDef[];
  checkpoints: CheckpointDef[];
  npcs: NpcDef[];
  boss: BossDef;
  crystalPowerId: PowerId;
  relicTitle: BiText;
  relicProjectId: string;
  linkedProjectIds: string[];
  introLine: BiText;
}

export type PlayerAnimState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'collect'
  | 'power'
  | 'dialogue'
  | 'hurt'
  | 'victory';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
}

export interface BossProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}

export interface QuestSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotion: boolean;
  showTimer: boolean;
  unlockAllWorlds: boolean;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  timeSec: number;
  worldsCleared: number;
  dateIso: string;
}

export interface QuestSaveData {
  unlockedWorlds: WorldId[];
  completedWorlds: WorldId[];
  crystals: PowerId[];
  relics: string[];
  highScore: number;
  bestTimes: Partial<Record<WorldId, number>>;
  totalXp: number;
  leaderboard: LeaderboardEntry[];
  settings: QuestSettings;
}

export interface ActiveDialogue {
  speaker: string;
  role: BiText;
  lines: BiText[];
  index: number;
}

export interface HudSnapshot {
  worldId: WorldId;
  lives: number;
  maxLives: number;
  score: number;
  xp: number;
  elapsedSec: number;
  coinsCollected: number;
  coinsTotal: number;
  crystalCollected: boolean;
  relicCollected: boolean;
  bossNodesActivated: number;
  bossNodesRequired: number;
  bossDefeated: boolean;
  goalOpen: boolean;
  playerX: number;
  playerY: number;
  powersUnlocked: PowerId[];
  activePowers: Partial<Record<PowerId, number>>;
  cooldowns: Partial<Record<PowerId, number>>;
  nearNpcName: string | null;
  dialogue: ActiveDialogue | null;
  status: 'playing' | 'paused' | 'world_clear' | 'game_over' | 'grand_victory';
  checkpointReached: boolean;
  hintText: BiText | null;
}

export const POWERS: PowerDef[] = [
  {
    id: 'finance',
    key: '1',
    worldId: 1,
    name: { fr: 'Finance Power', en: 'Finance Power' },
    skillTitle: { fr: 'Finance & Ingénierie Financière', en: 'Finance & Financial Engineering' },
    shortLabel: { fr: 'Plateformes Or', en: 'Gold Platforms' },
    description: {
      fr: 'Matérialise les plateformes financières dorées pendant 8 s.',
      en: 'Materializes golden financial platforms for 8s.',
    },
    color: '#f59e0b',
    duration: 8,
    cooldown: 10,
    projectIds: ['montage-financier', 'diagnostic-ocp'],
    cvProof: {
      fr: 'Montage financier (VAN/TRI/DSCR) & Diagnostic financier OCP à l’EMSI Tanger.',
      en: 'Financial structuring (NPV/IRR/DSCR) & OCP corporate financial diagnosis at EMSI Tangier.',
    },
  },
  {
    id: 'data',
    key: '2',
    worldId: 2,
    name: { fr: 'Data Vision', en: 'Data Vision' },
    skillTitle: { fr: 'Data Analytics & Automatisation', en: 'Data Analytics & Automation' },
    shortLabel: { fr: 'Passages Cachés', en: 'Hidden Paths' },
    description: {
      fr: 'Révèle les plateformes secrètes et les reliques CV cachées pendant 8 s.',
      en: 'Reveals secret platforms and hidden CV relics for 8s.',
    },
    color: '#06b6d4',
    duration: 8,
    cooldown: 10,
    projectIds: ['tmsa', 'ipo-cash-plus'],
    cvProof: {
      fr: 'Stage TMSA Tanger Med : automatisation Excel/Python & bases financières de 40+ filiales.',
      en: 'TMSA Tangier Med internship: Excel/Python automation & financial databases for 40+ subsidiaries.',
    },
  },
  {
    id: 'risk',
    key: '3',
    worldId: 3,
    name: { fr: 'Risk Shield', en: 'Risk Shield' },
    skillTitle: { fr: 'Actuariat & Gestion des Risques', en: 'Actuarial Science & Risk Management' },
    shortLabel: { fr: 'Bouclier Risque', en: 'Risk Shield' },
    description: {
      fr: 'Active un dôme protecteur bloquant les dégâts ennemis et obstacles pendant 5,5 s.',
      en: 'Activates a protective dome blocking enemy & hazard damage for 5.5s.',
    },
    color: '#10b981',
    duration: 5.5,
    cooldown: 9,
    projectIds: ['tmsa', 'analyse-akdital'],
    cvProof: {
      fr: '3e place Olympiades Forum Assur’Carrière 2026 & modélisation actuarielle des risques.',
      en: '3rd place at Forum Assur’Carrière 2026 Olympiads & actuarial risk modeling.',
    },
  },
  {
    id: 'audit',
    key: '4',
    worldId: 4,
    name: { fr: 'Audit Scanner', en: 'Audit Scanner' },
    skillTitle: { fr: 'Contrôle Interne & Audit', en: 'Internal Control & Audit' },
    shortLabel: { fr: 'Scan Anomalies', en: 'Scan Traps' },
    description: {
      fr: 'Détecte les pièges cachés et neutralise les barrières d’anomalies pendant 7 s.',
      en: 'Detects hidden traps and disables anomaly barriers for 7s.',
    },
    color: '#eab308',
    duration: 7,
    cooldown: 9,
    projectIds: ['dri', 'stm'],
    cvProof: {
      fr: 'Stages DRI Tanger (contrôle fiscal SIMPL) & STM (comptabilité Sage & contrôles pièces).',
      en: 'DRI Tangier (SIMPL tax control) & STM (Sage accounting & voucher verification) internships.',
    },
  },
  {
    id: 'quant',
    key: '5',
    worldId: 5,
    name: { fr: 'Quantitative Dash', en: 'Quantitative Dash' },
    skillTitle: { fr: 'Finance Quantitative & Marchés', en: 'Quantitative Finance & Markets' },
    shortLabel: { fr: 'Dash Quant', en: 'Quant Dash' },
    description: {
      fr: 'Propulsion éclair horizontale (sol ou air) avec images rémanentes pour franchir les gouffres.',
      en: 'High-speed horizontal burst (ground or mid-air) with afterimages to clear wide chasms.',
    },
    color: '#6366f1',
    duration: 0.24,
    cooldown: 2.2,
    projectIds: ['ipo-cash-plus', 'montage-financier'],
    cvProof: {
      fr: 'Étude d’événement IPO Cash Plus (CAPM, rendements anormaux, tests de Patell) & valorisation.',
      en: 'Cash Plus IPO event study (CAPM, abnormal returns, Patell tests) & asset valuation.',
    },
  },
  {
    id: 'strategy',
    key: '6',
    worldId: 6,
    name: { fr: 'Strategic Mind', en: 'Strategic Mind' },
    skillTitle: { fr: 'Intelligence Stratégique & Décision', en: 'Strategic Intelligence & Decision' },
    shortLabel: { fr: 'Ralentir Temps', en: 'Slow Time' },
    description: {
      fr: 'Ralentit tous les obstacles mobiles, ennemis et projectiles de boss à 35 % pendant 6 s.',
      en: 'Slows down all moving obstacles, enemies, and boss projectiles to 35% speed for 6s.',
    },
    color: '#a855f7',
    duration: 6,
    cooldown: 10,
    projectIds: ['montage-financier', 'entrepreneuriat', 'diagnostic-ocp'],
    cvProof: {
      fr: 'Vision globale ingénierie financière, business plan & pilotage de projets complexes.',
      en: 'Holistic financial engineering vision, business planning & complex project leadership.',
    },
  },
];

export const POWER_MAP: Record<PowerId, PowerDef> = POWERS.reduce((acc, p) => {
  acc[p.id] = p;
  return acc;
}, {} as Record<PowerId, PowerDef>);

export const QUEST_STORAGE_KEY = 'dr-quest-save-v1';

export const DEFAULT_QUEST_SETTINGS: QuestSettings = {
  soundEnabled: false,
  musicEnabled: false,
  reducedMotion: false,
  showTimer: true,
  unlockAllWorlds: false,
};

export function loadQuestSave(): QuestSaveData {
  try {
    const raw = localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) {
      return {
        unlockedWorlds: [1],
        completedWorlds: [],
        crystals: [],
        relics: [],
        highScore: 0,
        bestTimes: {},
        totalXp: 0,
        leaderboard: [],
        settings: { ...DEFAULT_QUEST_SETTINGS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<QuestSaveData>;
    return {
      unlockedWorlds: Array.isArray(parsed.unlockedWorlds) && parsed.unlockedWorlds.length > 0
        ? (parsed.unlockedWorlds as WorldId[])
        : [1],
      completedWorlds: Array.isArray(parsed.completedWorlds) ? (parsed.completedWorlds as WorldId[]) : [],
      crystals: Array.isArray(parsed.crystals) ? (parsed.crystals as PowerId[]) : [],
      relics: Array.isArray(parsed.relics) ? parsed.relics : [],
      highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      settings: {
        ...DEFAULT_QUEST_SETTINGS,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return {
      unlockedWorlds: [1],
      completedWorlds: [],
      crystals: [],
      relics: [],
      highScore: 0,
      bestTimes: {},
      totalXp: 0,
      leaderboard: [],
      settings: { ...DEFAULT_QUEST_SETTINGS },
    };
  }
}

export function saveQuestSave(data: QuestSaveData): void {
  try {
    localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
