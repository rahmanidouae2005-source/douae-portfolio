/**
 * DR — THE FINANCIAL GALAXY ENGINE (v18.0.0)
 * Pure TypeScript orbital math, guided cinematic tour script, and
 * THE DR GALAXY QUEST progression/inventory engine (persisted in localStorage).
 */

export type GalaxyWorldId =
  | 'market'
  | 'quantitative'
  | 'risk'
  | 'actuarial'
  | 'achievement'
  | 'future';

export type GalaxyMode = 'watch' | 'play' | 'explore';

export interface GalaxyWorldSpec {
  id: GalaxyWorldId;
  order: number;
  nameFr: string;
  nameEn: string;
  taglineFr: string;
  taglineEn: string;
  tourCaptionFr: string;
  tourCaptionEn: string;
  tourDurationSec: number;
  orbitRadius: number;
  baseAngleRad: number;
  orbitSpeed: number;
  elevationY: number;
  colorHex: string;
  accentHex: string;
  artifactId: string;
  artifactNameFr: string;
  artifactNameEn: string;
  missionPromptFr: string;
  missionPromptEn: string;
}

export const GALAXY_WORLDS: GalaxyWorldSpec[] = [
  {
    id: 'market',
    order: 0,
    nameFr: 'Market World',
    nameEn: 'Market World',
    taglineFr: 'Bourse simulée · Chandeliers · Heatmap · Carnet',
    taglineEn: 'Simulated Exchange · Candlesticks · Heatmap · Book',
    tourCaptionFr:
      'Market World : une salle de marché pédagogique avec chandeliers OHLC, heatmap sectorielle et exécution simulée en MAD virtuels.',
    tourCaptionEn:
      'Market World: a pedagogical trading floor with OHLC candlesticks, sector heatmap, and simulated virtual-MAD execution.',
    tourDurationSec: 12,
    orbitRadius: 4.4,
    baseAngleRad: 0,
    orbitSpeed: 0.16,
    elevationY: 0.35,
    colorHex: '#B76E91',
    accentHex: '#C9A87C',
    artifactId: 'art-bell-crystal',
    artifactNameFr: 'Cristal de la Cloche',
    artifactNameEn: 'Opening Bell Crystal',
    missionPromptFr: 'Exécutez une opération simulée équilibrée sur un actif fictif pour allumer le parquet.',
    missionPromptEn: 'Execute one balanced simulated trade on a fictitious asset to ignite the floor.',
  },
  {
    id: 'quantitative',
    order: 1,
    nameFr: 'Quantitative World',
    nameEn: 'Quantitative World',
    taglineFr: 'Monte-Carlo · Frontière efficiente · VaR & ES',
    taglineEn: 'Monte Carlo · Efficient Frontier · VaR & ES',
    tourCaptionFr:
      'Quantitative World : optimisation moyenne-variance, corrélations, Value at Risk et Expected Shortfall calculés en direct.',
    tourCaptionEn:
      'Quantitative World: mean-variance optimization, correlations, Value at Risk, and Expected Shortfall computed live.',
    tourDurationSec: 12,
    orbitRadius: 5.1,
    baseAngleRad: Math.PI / 3,
    orbitSpeed: 0.14,
    elevationY: -0.25,
    colorHex: '#702D4B',
    accentHex: '#E6B3C5',
    artifactId: 'art-frontier-prism',
    artifactNameFr: 'Prisme de Frontière',
    artifactNameEn: 'Frontier Prism',
    missionPromptFr: 'Réduisez la corrélation sous 0,05 pour abaisser la volatilité du portefeuille équilibré.',
    missionPromptEn: 'Lower the correlation below 0.05 to bring balanced portfolio volatility down.',
  },
  {
    id: 'risk',
    order: 2,
    nameFr: 'Risk World',
    nameEn: 'Risk World',
    taglineFr: 'Stress tests · Scénarios · Contrôle interne',
    taglineEn: 'Stress Tests · Scenarios · Internal Control',
    tourCaptionFr:
      'Risk World : cartographie des chocs macroéconomiques et mission d’investigation en contrôle interne.',
    tourCaptionEn:
      'Risk World: macroeconomic shock mapping and a playable internal-control investigation mission.',
    tourDurationSec: 12,
    orbitRadius: 5.7,
    baseAngleRad: (2 * Math.PI) / 3,
    orbitSpeed: 0.12,
    elevationY: 0.45,
    colorHex: '#C9A87C',
    accentHex: '#702D4B',
    artifactId: 'art-control-seal',
    artifactNameFr: 'Sceau de Contrôle',
    artifactNameEn: 'Internal Control Seal',
    missionPromptFr: 'Repérez l’engagement dépassant le seuil de double signature (250 kMAD) et activez le bouclier préventif.',
    missionPromptEn: 'Spot the commitment exceeding the 250k MAD dual-sign threshold and lock the preventive shield.',
  },
  {
    id: 'actuarial',
    order: 3,
    nameFr: 'Actuarial World',
    nameEn: 'Actuarial World',
    taglineFr: 'Mutualisation · Primes · Pertes agrégées',
    taglineEn: 'Risk Pooling · Premiums · Aggregate Losses',
    tourCaptionFr:
      'Actuarial World : loi des grands nombres, mutualisation, provisions Chain-Ladder et simulation Poisson–LogNormale.',
    tourCaptionEn:
      'Actuarial World: law of large numbers, risk pooling, Chain-Ladder reserves, and compound Poisson–LogNormal losses.',
    tourDurationSec: 12,
    orbitRadius: 4.8,
    baseAngleRad: Math.PI,
    orbitSpeed: 0.15,
    elevationY: -0.35,
    colorHex: '#E6B3C5',
    accentHex: '#702D4B',
    artifactId: 'art-pooling-orb',
    artifactNameFr: 'Orbe de Mutualisation',
    artifactNameEn: 'Pooling Orb',
    missionPromptFr: 'Augmentez la taille du portefeuille assuré (N ≥ 1 000) pour stabiliser le coefficient de variation.',
    missionPromptEn: 'Expand the insured pool (N ≥ 1,000) to bring the coefficient of variation into the stability zone.',
  },
  {
    id: 'achievement',
    order: 4,
    nameFr: 'Achievement World',
    nameEn: 'Achievement World',
    taglineFr: 'Projets · 3e place Assur’Carrière · Compétences',
    taglineEn: 'Projects · 3rd Place Assur’Carrière · Skills',
    tourCaptionFr:
      'Achievement World : projets authentiques, 3e place au Forum Assur’Carrière 2026 (FMA) et compétences synchronisées en direct.',
    tourCaptionEn:
      'Achievement World: authentic projects, 3rd place at Forum Assur’Carrière 2026 (FMA), and live-synced skills.',
    tourDurationSec: 13,
    orbitRadius: 5.4,
    baseAngleRad: (4 * Math.PI) / 3,
    orbitSpeed: 0.13,
    elevationY: 0.28,
    colorHex: '#D89CB4',
    accentHex: '#C9A87C',
    artifactId: 'art-assur-star',
    artifactNameFr: 'Étoile Assur’Carrière',
    artifactNameEn: 'Assur’Carrière Star',
    missionPromptFr: 'Inspectez une réalisation authentique ou la distinction 3e place Forum Assur’Carrière 2026.',
    missionPromptEn: 'Inspect an authentic project or the 3rd Place Forum Assur’Carrière 2026 distinction.',
  },
  {
    id: 'future',
    order: 5,
    nameFr: 'Future World',
    nameEn: 'Future World',
    taglineFr: 'Vision · Stage PFE Fév. 2027 · CV & Contact',
    taglineEn: 'Vision · Feb 2027 PFE · Digital CV & Contact',
    tourCaptionFr:
      'Future World : objectif stage PFE de 4 mois dès le 1er février 2027, CV digital et prise de contact directe.',
    tourCaptionEn:
      'Future World: 4-month PFE internship goal from February 1, 2027, digital CV, and direct contact.',
    tourDurationSec: 12,
    orbitRadius: 6.0,
    baseAngleRad: (5 * Math.PI) / 3,
    orbitSpeed: 0.11,
    elevationY: -0.2,
    colorHex: '#9D4B71',
    accentHex: '#F6E1E8',
    artifactId: 'art-horizon-compass',
    artifactNameFr: 'Boussole 2027',
    artifactNameEn: '2027 Horizon Compass',
    missionPromptFr: 'Explorez l’horizon PFE 2027 et validez votre passeport de visiteur.',
    missionPromptEn: 'Explore the 2027 PFE horizon and validate your visitor passport.',
  },
];

export const TOTAL_TOUR_DURATION_SEC = GALAXY_WORLDS.reduce(
  (acc, w) => acc + w.tourDurationSec,
  0
); // 73 seconds (within 60-90s target)

export interface OrbitPosition3D {
  x: number;
  y: number;
  z: number;
}

/**
 * Computes deterministic 3D orbital coordinates for a world at time t (seconds).
 */
export function computeWorldOrbitPosition(
  world: GalaxyWorldSpec,
  timeSec: number
): OrbitPosition3D {
  const angle = world.baseAngleRad + timeSec * world.orbitSpeed;
  return {
    x: Math.round(Math.cos(angle) * world.orbitRadius * 1000) / 1000,
    y: Math.round((world.elevationY + Math.sin(angle * 1.5) * 0.22) * 1000) / 1000,
    z: Math.round(Math.sin(angle) * world.orbitRadius * 1000) / 1000,
  };
}

// ============================================================================
// THE DR GALAXY QUEST — Progression, Inventory & Unlockable Finale
// ============================================================================

export const QUEST_STORAGE_KEY = 'dr-galaxy-quest-v18';

export interface GalaxyQuestState {
  visitedWorlds: GalaxyWorldId[];
  completedWorlds: GalaxyWorldId[];
  inventory: string[]; // artifactIds
  finaleUnlocked: boolean;
  updatedAt: number;
}

export function createInitialQuestState(): GalaxyQuestState {
  return {
    visitedWorlds: [],
    completedWorlds: [],
    inventory: [],
    finaleUnlocked: false,
    updatedAt: Date.now(),
  };
}

export function recordWorldVisit(
  state: GalaxyQuestState,
  worldId: GalaxyWorldId
): GalaxyQuestState {
  if (state.visitedWorlds.includes(worldId)) return state;
  return {
    ...state,
    visitedWorlds: [...state.visitedWorlds, worldId],
    updatedAt: Date.now(),
  };
}

export function completeWorldMission(
  state: GalaxyQuestState,
  worldId: GalaxyWorldId
): GalaxyQuestState {
  const world = GALAXY_WORLDS.find((w) => w.id === worldId);
  if (!world) return state;

  const visited = state.visitedWorlds.includes(worldId)
    ? state.visitedWorlds
    : [...state.visitedWorlds, worldId];
  const completed = state.completedWorlds.includes(worldId)
    ? state.completedWorlds
    : [...state.completedWorlds, worldId];
  const inventory = state.inventory.includes(world.artifactId)
    ? state.inventory
    : [...state.inventory, world.artifactId];

  const finaleUnlocked = completed.length >= GALAXY_WORLDS.length;

  return {
    visitedWorlds: visited,
    completedWorlds: completed,
    inventory,
    finaleUnlocked,
    updatedAt: Date.now(),
  };
}

export function computeQuestProgress(state: GalaxyQuestState): {
  completedCount: number;
  totalCount: number;
  progressPct: number;
  finaleUnlocked: boolean;
} {
  const totalCount = GALAXY_WORLDS.length;
  const completedCount = state.completedWorlds.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  return {
    completedCount,
    totalCount,
    progressPct,
    finaleUnlocked: state.finaleUnlocked || completedCount >= totalCount,
  };
}

export function loadQuestState(): GalaxyQuestState {
  if (typeof window === 'undefined') return createInitialQuestState();
  try {
    const raw = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return createInitialQuestState();
    const parsed = JSON.parse(raw) as Partial<GalaxyQuestState>;
    const validIds = new Set<string>(GALAXY_WORLDS.map((w) => w.id));
    const visited = Array.isArray(parsed.visitedWorlds)
      ? parsed.visitedWorlds.filter((id): id is GalaxyWorldId => validIds.has(id))
      : [];
    const completed = Array.isArray(parsed.completedWorlds)
      ? parsed.completedWorlds.filter((id): id is GalaxyWorldId => validIds.has(id))
      : [];
    const inventory = Array.isArray(parsed.inventory)
      ? parsed.inventory.filter((x): x is string => typeof x === 'string')
      : [];
    return {
      visitedWorlds: visited,
      completedWorlds: completed,
      inventory,
      finaleUnlocked: Boolean(parsed.finaleUnlocked) || completed.length >= GALAXY_WORLDS.length,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return createInitialQuestState();
  }
}

export function saveQuestState(state: GalaxyQuestState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota or privacy-mode errors
  }
}

export function resetQuestState(): GalaxyQuestState {
  const fresh = createInitialQuestState();
  saveQuestState(fresh);
  return fresh;
}
