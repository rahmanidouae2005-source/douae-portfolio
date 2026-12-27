import { Lang } from '../data/types';
import {
  ManagedCertification,
  ManagedProfile,
  ManagedProject,
  ManagedSkill,
  TowerAmbiance,
  TowerSpaceId,
} from '../store/PortfolioStore';

export type CinematicSpaceId = 'exterior' | TowerSpaceId;
export type ExperienceMode = 'intro' | 'watch' | 'play' | 'quick';
export type RenderMode = 'high' | 'balanced' | '2d';

export interface CinematicSpaceMeta {
  id: CinematicSpaceId;
  floor: string;
  elevation: number;
  title: { fr: string; en: string };
  subtitle: { fr: string; en: string };
  description: { fr: string; en: string };
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
  panoramaGradient: string;
}

export const CINEMATIC_SPACES: CinematicSpaceMeta[] = [
  {
    id: 'exterior',
    floor: 'EXT',
    elevation: 0,
    title: { fr: 'Parvis — Tour DR', en: 'Plaza — DR Tower' },
    subtitle: {
      fr: 'Façade monumentale en marbre rose, verre & champagne doré',
      en: 'Monumental pink marble, glass & champagne-gold facade',
    },
    description: {
      fr: 'Approche cinématographique de la Tour DR : portes vitrées rose gold automatisées, monogramme lumineux et reflets panoramiques.',
      en: 'Cinematic approach to DR Tower: automated rose-gold glass entrance doors, illuminated DR crest, and panoramic reflections.',
    },
    cameraPos: [0, 5.2, 39],
    lookAt: [0, 5.5, 16],
    accent: '#D9B78C',
    panoramaGradient: 'linear-gradient(135deg, #291827 0%, #5A2240 42%, #A7436B 78%, #D9B78C 100%)',
  },
  {
    id: 'lobby',
    floor: 'RDC',
    elevation: 0,
    title: { fr: 'Grand Entrance Lobby', en: 'Grand Entrance Lobby' },
    subtitle: {
      fr: 'Hall monumental en marbre rose & ivoire',
      en: 'Double-height pink & ivory marble atrium',
    },
    description: {
      fr: 'Hall double hauteur avec monogramme DR en suspension, escalier sculptural champagne, ascenseur panoramique vitré et réception live.',
      en: 'Double-height atrium with suspended DR crest, sculptural champagne staircase, panoramic glass elevator, and live digital reception.',
    },
    cameraPos: [0, 3.2, 10.6],
    lookAt: [0, 2.6, -3.0],
    accent: '#E88DB2',
    panoramaGradient: 'linear-gradient(135deg, #3A1C32 0%, #702343 45%, #E88DB2 100%)',
  },
  {
    id: 'command',
    floor: 'F12',
    elevation: 18,
    title: { fr: 'Financial Command Center', en: 'Financial Command Center' },
    subtitle: {
      fr: 'Écran panoramique KPI & matrices de risques',
      en: 'Panoramic KPI wall & live risk matrices',
    },
    description: {
      fr: 'Centre de pilotage financier relié en direct au store central : indicateurs clés, valorisation et dossiers projets interactifs.',
      en: 'Financial command wall connected live to the central store: key metrics, valuation, and interactive project case dossiers.',
    },
    cameraPos: [0, 21.1, 9.8],
    lookAt: [0, 20.6, -3.5],
    accent: '#A7436B',
    panoramaGradient: 'linear-gradient(135deg, #291827 0%, #702343 52%, #A7436B 100%)',
  },
  {
    id: 'datalab',
    floor: 'F18',
    elevation: 36,
    title: { fr: 'Innovation & Data Laboratory', en: 'Innovation & Data Laboratory' },
    subtitle: {
      fr: 'Réseau neuronal 3D & laboratoire Monte-Carlo',
      en: '3D neural network & Monte-Carlo lab',
    },
    description: {
      fr: 'Laboratoire quantitatif avec sculpture de réseau de données 3D animée, consoles transparentes et simulation financière interactive.',
      en: 'Quantitative laboratory featuring an animated 3D neural data network, glass consoles, and interactive financial simulation.',
    },
    cameraPos: [0, 39.2, 9.8],
    lookAt: [0, 38.6, -2.5],
    accent: '#F5C2D7',
    panoramaGradient: 'linear-gradient(135deg, #1E1122 0%, #4E2244 48%, #E88DB2 100%)',
  },
  {
    id: 'gallery',
    floor: 'F24',
    elevation: 54,
    title: { fr: 'Achievement Gallery', en: 'Achievement Gallery' },
    subtitle: {
      fr: 'Galerie des distinctions, diplômes & projets',
      en: 'Gallery of distinctions, diplomas & projects',
    },
    description: {
      fr: 'Allée muséale mettant en lumière la 3e place au Forum Assur’Carrière 2026, les certifications vérifiées et les études de cas publiées.',
      en: 'Museum-grade gallery showcasing 3rd Place at Forum Assur’Carrière 2026, verified certifications, and published case studies.',
    },
    cameraPos: [0, 57.1, 10.2],
    lookAt: [0, 56.5, -3.5],
    accent: '#D9B78C',
    panoramaGradient: 'linear-gradient(135deg, #32182B 0%, #702343 45%, #D9B78C 100%)',
  },
  {
    id: 'boardroom',
    floor: 'F30',
    elevation: 72,
    title: { fr: 'The Strategy Boardroom', en: 'The Strategy Boardroom' },
    subtitle: {
      fr: 'Salle stratégique & présentations exécutives',
      en: 'Executive strategy & presentation suite',
    },
    description: {
      fr: 'Table ovale en marbre bordeaux et champagne, mur de présentation synchronisé et vue panoramique sur la skyline.',
      en: 'Oval burgundy-and-champagne marble table, live presentation wall, and sweeping skyline panorama.',
    },
    cameraPos: [0, 75.2, 10.0],
    lookAt: [0, 74.5, -3.2],
    accent: '#702343',
    panoramaGradient: 'linear-gradient(135deg, #291827 0%, #702343 60%, #C69C6D 100%)',
  },
  {
    id: 'vault',
    floor: 'F36',
    elevation: 90,
    title: { fr: 'The Secret Vault', en: 'The Secret Vault' },
    subtitle: {
      fr: 'Coffre-fort champagne & énigme visuelle DR',
      en: 'Champagne-gold vault & DR visual puzzle',
    },
    description: {
      fr: 'Chambre forte architecturale protégée par une serrure à anneaux rose gold. Aligne les anneaux ou utilise tes 3 clés pour l’ouvrir.',
      en: 'Architectural vault protected by a rose-gold ring lock. Align the rings or use your 3 keys to unlock the vault door.',
    },
    cameraPos: [0, 93.1, 9.8],
    lookAt: [0, 92.8, -3.2],
    accent: '#D9B78C',
    panoramaGradient: 'linear-gradient(135deg, #1F101E 0%, #5B213D 50%, #D9B78C 100%)',
  },
  {
    id: 'penthouse',
    floor: 'F42',
    elevation: 108,
    title: { fr: 'The Executive Penthouse', en: 'The Executive Penthouse' },
    subtitle: {
      fr: 'Bureau exécutif futuriste — Direction Financière',
      en: 'Futuristic executive headquarters office',
    },
    description: {
      fr: 'Bureau de direction sculpté en marbre rose, trois écrans panoramiques et pilier architectural siglé DR — 100 % professionnel.',
      en: 'Sculptural pink-marble executive desk, triple panoramic displays, and DR architectural pier — 100% corporate luxury.',
    },
    cameraPos: [0, 111.2, 9.8],
    lookAt: [0, 110.5, -3.5],
    accent: '#E88DB2',
    panoramaGradient: 'linear-gradient(135deg, #291827 0%, #8C3359 48%, #F5C2D7 100%)',
  },
  {
    id: 'rooftop',
    floor: 'F48',
    elevation: 126,
    title: { fr: 'The Vision Rooftop', en: 'The Vision Rooftop' },
    subtitle: {
      fr: 'Terrasse panoramique 360° & scène finale',
      en: '360° skyline rooftop & finale terrace',
    },
    description: {
      fr: 'Sommet vitré de la Tour DR avec arche champagne et balise lumineuse : vision, ambitions actuarielles et accès direct au CV & Contact.',
      en: 'Glass crown of DR Tower with champagne arch and horizon beacon: actuarial vision and direct access to CV, Projects & Contact.',
    },
    cameraPos: [0, 129.8, 10.6],
    lookAt: [0, 128.5, -4.0],
    accent: '#F5C2D7',
    panoramaGradient: 'linear-gradient(135deg, #291827 0%, #A7436B 44%, #F5C2D7 82%, #FFF0F5 100%)',
  },
];

export const INTERIOR_SPACES = CINEMATIC_SPACES.filter((s) => s.id !== 'exterior');

export const AMBIANCE_CONFIG: Record<
  TowerAmbiance,
  {
    label: { fr: string; en: string };
    bg: number;
    fog: number;
    hemiSky: number;
    hemiGround: number;
    hemiInt: number;
    sunColor: number;
    sunInt: number;
    sunPos: [number, number, number];
    accentLight: number;
    accentInt: number;
    cityGlow: number;
    cityGlowInt: number;
  }
> = {
  morning: {
    label: { fr: 'Morning Elegance', en: 'Morning Elegance' },
    bg: 0x3b2236,
    fog: 0x45283f,
    hemiSky: 0xfff0f5,
    hemiGround: 0x5c3048,
    hemiInt: 1.25,
    sunColor: 0xfff3e6,
    sunInt: 1.4,
    sunPos: [16, 40, 22],
    accentLight: 0xe88db2,
    accentInt: 1.15,
    cityGlow: 0xf5c2d7,
    cityGlowInt: 0.35,
  },
  golden: {
    label: { fr: 'Golden Hour', en: 'Golden Hour' },
    bg: 0x3c1d2e,
    fog: 0x4b2236,
    hemiSky: 0xffd7c2,
    hemiGround: 0x4f1e35,
    hemiInt: 1.05,
    sunColor: 0xffb88c,
    sunInt: 1.65,
    sunPos: [-22, 26, 18],
    accentLight: 0xd9b78c,
    accentInt: 1.45,
    cityGlow: 0xd9b78c,
    cityGlowInt: 0.55,
  },
  midnight: {
    label: { fr: 'Midnight Executive', en: 'Midnight Executive' },
    bg: 0x180d19,
    fog: 0x1e1020,
    hemiSky: 0xd496b5,
    hemiGround: 0x1a0e1b,
    hemiInt: 0.78,
    sunColor: 0xe88db2,
    sunInt: 0.9,
    sunPos: [12, 34, -18],
    accentLight: 0xe88db2,
    accentInt: 1.75,
    cityGlow: 0xe88db2,
    cityGlowInt: 0.9,
  },
};

export interface StoryboardScene {
  id: string;
  index: number;
  spaceId: CinematicSpaceId;
  durationSec: number;
  title: { fr: string; en: string };
  subtitle: { fr: string; en: string };
  cameraStart: [number, number, number];
  cameraEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  openEntranceDoors?: boolean;
  openElevatorDoors?: boolean;
  elevatorTargetY?: number;
  isFinale?: boolean;
}

export interface StoryboardDataContext {
  profile: ManagedProfile;
  projects: ManagedProject[];
  certifications: ManagedCertification[];
  skills: ManagedSkill[];
  lang: Lang;
}

export function buildStoryboard(ctx: StoryboardDataContext): StoryboardScene[] {
  const { profile, projects, certifications, skills } = ctx;
  const topProjectFr = projects[0]?.title.fr || 'Analyse financière & actuarielle TMSA';
  const topProjectEn = projects[0]?.title.en || 'TMSA Financial & Actuarial Analysis';

  return [
    {
      id: 'scene-1-exterior',
      index: 0,
      spaceId: 'exterior',
      durationSec: 7,
      title: { fr: '01 · Approche de la Tour DR', en: '01 · Approaching DR Tower' },
      subtitle: {
        fr: `Bienvenue dans l’univers de ${profile.name} — ${profile.role.fr}.`,
        en: `Welcome to ${profile.name}’s world — ${profile.role.en}.`,
      },
      cameraStart: [5.5, 8.2, 42],
      cameraEnd: [0, 4.2, 26.5],
      lookStart: [0, 8.0, 15],
      lookEnd: [0, 3.8, 15],
    },
    {
      id: 'scene-2-doors',
      index: 1,
      spaceId: 'exterior',
      durationSec: 6,
      title: { fr: '02 · Ouverture des portes', en: '02 · Grand Doors Opening' },
      subtitle: {
        fr: 'Les portes rose gold s’ouvrent automatiquement sur le siège virtuel DR Headquarters.',
        en: 'Rose-gold glass doors glide open into DR Headquarters.',
      },
      cameraStart: [0, 3.8, 25.5],
      cameraEnd: [0, 3.2, 11.4],
      lookStart: [0, 3.2, 12],
      lookEnd: [0, 2.8, -2],
      openEntranceDoors: true,
    },
    {
      id: 'scene-3-lobby',
      index: 2,
      spaceId: 'lobby',
      durationSec: 7,
      title: { fr: '03 · Grand Entrance Lobby', en: '03 · Grand Entrance Lobby' },
      subtitle: {
        fr: `${profile.school.fr} · ${profile.availabilityShort.fr} — Marbre rose, champagne et données synchronisées.`,
        en: `${profile.school.en} · ${profile.availabilityShort.en} — Pink marble, champagne gold & live data.`,
      },
      cameraStart: [-4.5, 3.6, 10.2],
      cameraEnd: [4.2, 3.3, 8.6],
      lookStart: [0, 2.9, -4.5],
      lookEnd: [-1.5, 2.6, -5.0],
    },
    {
      id: 'scene-4-elevator',
      index: 3,
      spaceId: 'lobby',
      durationSec: 7,
      title: { fr: '04 · Ascenseur panoramique', en: '04 · Panoramic Glass Elevator' },
      subtitle: {
        fr: 'Montée fluide dans l’ascenseur vitré vers les étages exécutifs et quantitatifs.',
        en: 'Gliding upward in the panoramic glass elevator toward executive & quant floors.',
      },
      cameraStart: [-3.8, 3.0, 2.5],
      cameraEnd: [-5.5, 20.8, 2.8],
      lookStart: [-8.4, 2.6, -5.8],
      lookEnd: [-8.4, 20.4, -5.8],
      openElevatorDoors: true,
      elevatorTargetY: 19.8,
    },
    {
      id: 'scene-5-penthouse',
      index: 4,
      spaceId: 'penthouse',
      durationSec: 7,
      title: { fr: '05 · Executive Penthouse', en: '05 · Executive Penthouse' },
      subtitle: {
        fr: 'Bureau de direction futuriste : vision stratégique, gouvernance et pilotage financier.',
        en: 'Futuristic executive headquarters: strategic vision, governance & financial leadership.',
      },
      cameraStart: [-4.5, 111.5, 9.5],
      cameraEnd: [3.6, 110.9, 6.2],
      lookStart: [0, 110.2, -3.0],
      lookEnd: [0, 110.0, -2.5],
    },
    {
      id: 'scene-6-command',
      index: 5,
      spaceId: 'command',
      durationSec: 8,
      title: { fr: '06 · Financial Command Center', en: '06 · Financial Command Center' },
      subtitle: {
        fr: `${projects.length} études de cas publiées, dont « ${topProjectFr} », alimentées en direct.`,
        en: `${projects.length} published case studies, including "${topProjectEn}", synced live.`,
      },
      cameraStart: [3.8, 21.4, 9.6],
      cameraEnd: [0, 20.8, 4.2],
      lookStart: [0, 20.6, -5.2],
      lookEnd: [0, 20.9, -6.5],
    },
    {
      id: 'scene-7-datalab',
      index: 6,
      spaceId: 'datalab',
      durationSec: 7,
      title: { fr: '07 · Innovation & Data Lab', en: '07 · Innovation & Data Lab' },
      subtitle: {
        fr: `${skills.length} compétences cartographiées : actuariat, data analytics, Monte-Carlo, R & Python.`,
        en: `${skills.length} mapped skills: actuarial science, data analytics, Monte-Carlo, R & Python.`,
      },
      cameraStart: [-4.8, 39.4, 8.8],
      cameraEnd: [4.2, 39.0, 7.6],
      lookStart: [0, 38.6, -1.5],
      lookEnd: [0, 38.6, -1.5],
    },
    {
      id: 'scene-8-gallery',
      index: 7,
      spaceId: 'gallery',
      durationSec: 8,
      title: { fr: '08 · Achievement Gallery', en: '08 · Achievement Gallery' },
      subtitle: {
        fr: `${profile.distinction.badge.fr} & ${certifications.length} certifications vérifiées exposées.`,
        en: `${profile.distinction.badge.en} & ${certifications.length} verified certifications on display.`,
      },
      cameraStart: [-4.2, 57.0, 9.6],
      cameraEnd: [4.2, 56.8, 6.4],
      lookStart: [0, 56.3, -2.6],
      lookEnd: [0, 56.3, -4.0],
    },
    {
      id: 'scene-9-vault',
      index: 8,
      spaceId: 'vault',
      durationSec: 7,
      title: { fr: '09 · The Secret Vault', en: '09 · The Secret Vault' },
      subtitle: {
        fr: 'Le coffre-fort champagne : un défi ludique de 2 minutes accessible à tous en mode Play My World.',
        en: 'The champagne-gold vault: a 2-minute visual puzzle anyone can unlock in Play My World.',
      },
      cameraStart: [0, 93.4, 9.8],
      cameraEnd: [0, 93.0, 4.6],
      lookStart: [0, 92.8, -4.5],
      lookEnd: [0, 92.9, -4.8],
    },
    {
      id: 'scene-10-rooftop',
      index: 9,
      spaceId: 'rooftop',
      durationSec: 9,
      title: { fr: '10 · Vision Rooftop & Finale', en: '10 · Vision Rooftop & Finale' },
      subtitle: {
        fr: `${profile.name} — Prête pour un ${profile.availabilityShort.fr}. Explore le CV, les projets ou prends le contrôle !`,
        en: `${profile.name} — Ready for ${profile.availabilityShort.en}. Explore CV, projects, or take control!`,
      },
      cameraStart: [-4.8, 130.4, 10.6],
      cameraEnd: [0, 129.6, 8.8],
      lookStart: [0, 128.5, -4.0],
      lookEnd: [0, 128.6, -4.5],
      isFinale: true,
    },
  ];
}

export type HotspotKind =
  | 'door'
  | 'elevator'
  | 'computer'
  | 'diploma'
  | 'dossier'
  | 'key'
  | 'fragment'
  | 'vault'
  | 'skill-card';

export interface TowerHotspot {
  id: string;
  spaceId: CinematicSpaceId;
  kind: HotspotKind;
  position: [number, number, number];
  zoomPos: [number, number, number];
  zoomLook: [number, number, number];
  label: { fr: string; en: string };
  hint: { fr: string; en: string };
  targetSpace?: CinematicSpaceId;
  itemId?: string;
  projectIndex?: number;
  certIndex?: number;
  skillIndex?: number;
}

export const TOWER_HOTSPOTS: TowerHotspot[] = [
  // EXTERIOR
  {
    id: 'hs-ext-doors',
    spaceId: 'exterior',
    kind: 'door',
    position: [0, 2.5, 16.2],
    zoomPos: [0, 3.2, 19.5],
    zoomLook: [0, 2.6, 12],
    label: { fr: 'Ouvrir les portes principales', en: 'Open Main Glass Doors' },
    hint: { fr: 'Entrer dans le Grand Lobby', en: 'Enter the Grand Lobby' },
    targetSpace: 'lobby',
  },

  // LOBBY
  {
    id: 'hs-lobby-elevator',
    spaceId: 'lobby',
    kind: 'elevator',
    position: [-8.2, 2.2, -5.4],
    zoomPos: [-4.2, 2.8, 1.5],
    zoomLook: [-8.6, 2.2, -5.8],
    label: { fr: 'Ascenseur panoramique', en: 'Panoramic Elevator' },
    hint: { fr: 'Choisir un étage de la tour', en: 'Pick any tower floor' },
  },
  {
    id: 'hs-lobby-key1',
    spaceId: 'lobby',
    kind: 'key',
    position: [4.2, 1.7, -1.2],
    zoomPos: [3.2, 2.5, 3.6],
    zoomLook: [4.2, 1.6, -1.2],
    label: { fr: 'Clé Rose Gold #1', en: 'Rose-Gold Key #1' },
    hint: { fr: 'Collecter pour ouvrir le Coffre Secret', en: 'Collect to unlock the Secret Vault' },
    itemId: 'key-1',
  },
  {
    id: 'hs-lobby-frag1',
    spaceId: 'lobby',
    kind: 'fragment',
    position: [0, 2.3, -1.5],
    zoomPos: [0, 2.8, 4.0],
    zoomLook: [0, 2.1, -1.5],
    label: { fr: 'Fragment Monogramme DR #1', en: 'DR Monogram Fragment #1' },
    hint: { fr: 'Réception digitale du Lobby', en: 'Lobby digital reception' },
    itemId: 'frag-lobby',
  },
  {
    id: 'hs-lobby-door-cmd',
    spaceId: 'lobby',
    kind: 'door',
    position: [6.5, 2.2, -5.2],
    zoomPos: [4.5, 2.6, 0.5],
    zoomLook: [6.5, 2.2, -5.2],
    label: { fr: 'Accès Command Center (F12)', en: 'To Command Center (F12)' },
    hint: { fr: 'Transition fluide vers l’étage F12', en: 'Smooth glide to floor F12' },
    targetSpace: 'command',
  },

  // COMMAND CENTER (y = 18)
  {
    id: 'hs-cmd-screen',
    spaceId: 'command',
    kind: 'computer',
    position: [0, 21.0, -5.6],
    zoomPos: [0, 20.8, 2.8],
    zoomLook: [0, 21.0, -6.4],
    label: { fr: 'Mur KPI & Dashboard Live', en: 'Live KPI & Dashboard Wall' },
    hint: { fr: 'Ouvrir les indicateurs financiers', en: 'Open live financial metrics' },
  },
  {
    id: 'hs-cmd-dossier',
    spaceId: 'command',
    kind: 'dossier',
    position: [-3.4, 19.6, 1.0],
    zoomPos: [-2.6, 20.6, 5.2],
    zoomLook: [-3.4, 19.5, 1.0],
    label: { fr: 'Dossier Projet Phare', en: 'Flagship Project Dossier' },
    hint: { fr: 'Consulter l’étude de cas réelle', en: 'Inspect live case study' },
    projectIndex: 0,
  },
  {
    id: 'hs-cmd-key2',
    spaceId: 'command',
    kind: 'key',
    position: [4.2, 19.6, 0.8],
    zoomPos: [3.2, 20.6, 5.2],
    zoomLook: [4.2, 19.5, 0.8],
    label: { fr: 'Clé Rose Gold #2', en: 'Rose-Gold Key #2' },
    hint: { fr: 'Cachée près de la console risques', en: 'Hidden by the risk console' },
    itemId: 'key-2',
  },
  {
    id: 'hs-cmd-frag2',
    spaceId: 'command',
    kind: 'fragment',
    position: [0, 19.6, 1.2],
    zoomPos: [0, 20.6, 5.6],
    zoomLook: [0, 19.5, 1.2],
    label: { fr: 'Fragment Monogramme DR #2', en: 'DR Monogram Fragment #2' },
    hint: { fr: 'Console financière centrale', en: 'Central financial console' },
    itemId: 'frag-command',
  },
  {
    id: 'hs-cmd-elevator',
    spaceId: 'command',
    kind: 'elevator',
    position: [-8.2, 20.2, -5.4],
    zoomPos: [-4.2, 20.8, 1.5],
    zoomLook: [-8.6, 20.2, -5.8],
    label: { fr: 'Ascenseur panoramique', en: 'Panoramic Elevator' },
    hint: { fr: 'Changer d’étage', en: 'Switch floors' },
  },

  // DATA LAB (y = 36)
  {
    id: 'hs-lab-neural',
    spaceId: 'datalab',
    kind: 'computer',
    position: [0, 38.6, -1.5],
    zoomPos: [0, 39.2, 4.4],
    zoomLook: [0, 38.6, -1.5],
    label: { fr: 'Console Monte-Carlo & IA', en: 'Monte-Carlo & Data Console' },
    hint: { fr: 'Tester le simulateur volatilité', en: 'Try the volatility simulator' },
  },
  {
    id: 'hs-lab-key3',
    spaceId: 'datalab',
    kind: 'key',
    position: [-4.6, 37.8, -1.8],
    zoomPos: [-3.2, 38.6, 3.6],
    zoomLook: [-4.6, 37.8, -1.8],
    label: { fr: 'Clé Rose Gold #3', en: 'Rose-Gold Key #3' },
    hint: { fr: 'Dernière clé du Coffre Secret', en: 'Final key for the Secret Vault' },
    itemId: 'key-3',
  },
  {
    id: 'hs-lab-frag3',
    spaceId: 'datalab',
    kind: 'fragment',
    position: [4.6, 37.8, -1.8],
    zoomPos: [3.2, 38.6, 3.6],
    zoomLook: [4.6, 37.8, -1.8],
    label: { fr: 'Fragment Monogramme DR #3', en: 'DR Monogram Fragment #3' },
    hint: { fr: 'Nœud de données quantitatif', en: 'Quantitative data node' },
    itemId: 'frag-datalab',
  },
  {
    id: 'hs-lab-skill',
    spaceId: 'datalab',
    kind: 'skill-card',
    position: [0, 37.5, 2.2],
    zoomPos: [0, 38.4, 6.5],
    zoomLook: [0, 37.4, 2.2],
    label: { fr: 'Carte Compétence — Data & Actuariat', en: 'Skill Card — Data & Actuarial' },
    hint: { fr: 'Ajouter à ton inventaire', en: 'Add to your inventory' },
    itemId: 'skill-actuarial',
    skillIndex: 0,
  },

  // GALLERY (y = 54)
  {
    id: 'hs-gal-diploma1',
    spaceId: 'gallery',
    kind: 'diploma',
    position: [-4.5, 56.2, -1.5],
    zoomPos: [-3.5, 56.8, 3.8],
    zoomLook: [-4.5, 56.1, -1.5],
    label: { fr: 'Diplôme & Certification #1', en: 'Diploma & Certification #1' },
    hint: { fr: 'Afficher la certification officielle', en: 'View verified certification' },
    certIndex: 0,
  },
  {
    id: 'hs-gal-dossier2',
    spaceId: 'gallery',
    kind: 'dossier',
    position: [0, 56.2, -1.5],
    zoomPos: [0, 56.8, 3.8],
    zoomLook: [0, 56.1, -1.5],
    label: { fr: 'Trophée Assur’Carrière & Projets', en: 'Assur’Carrière Trophy & Projects' },
    hint: { fr: 'Découvrir les réalisations phares', en: 'Explore flagship achievements' },
    projectIndex: 1,
  },
  {
    id: 'hs-gal-frag4',
    spaceId: 'gallery',
    kind: 'fragment',
    position: [4.5, 56.2, -1.5],
    zoomPos: [3.5, 56.8, 3.8],
    zoomLook: [4.5, 56.1, -1.5],
    label: { fr: 'Fragment Monogramme DR #4', en: 'DR Monogram Fragment #4' },
    hint: { fr: 'Piédestal d’honneur', en: 'Honor pedestal' },
    itemId: 'frag-gallery',
  },

  // BOARDROOM (y = 72)
  {
    id: 'hs-brd-dossier',
    spaceId: 'boardroom',
    kind: 'dossier',
    position: [0, 73.6, -0.5],
    zoomPos: [0, 74.8, 4.6],
    zoomLook: [0, 73.5, -0.5],
    label: { fr: 'Dossier Stratégique Conseil', en: 'Executive Strategy Dossier' },
    hint: { fr: 'Ouvrir l’étude de cas financière', en: 'Open financial case study' },
    projectIndex: 2,
  },
  {
    id: 'hs-brd-door-vault',
    spaceId: 'boardroom',
    kind: 'door',
    position: [6.0, 74.2, -4.5],
    zoomPos: [3.6, 74.6, 1.5],
    zoomLook: [6.0, 74.2, -4.5],
    label: { fr: 'Vers le Coffre Secret (F36)', en: 'To Secret Vault (F36)' },
    hint: { fr: 'Résoudre l’énigme rose gold', en: 'Solve the rose-gold vault puzzle' },
    targetSpace: 'vault',
  },

  // SECRET VAULT (y = 90)
  {
    id: 'hs-vault-lock',
    spaceId: 'vault',
    kind: 'vault',
    position: [0, 93.0, -4.2],
    zoomPos: [0, 93.1, 3.2],
    zoomLook: [0, 93.0, -4.8],
    label: { fr: 'Ouvrir le Coffre-Fort DR', en: 'Unlock the DR Secret Vault' },
    hint: { fr: 'Lancer le puzzle visuel rose gold', en: 'Launch the rose-gold visual puzzle' },
  },
  {
    id: 'hs-vault-elevator',
    spaceId: 'vault',
    kind: 'elevator',
    position: [-8.2, 92.2, -5.4],
    zoomPos: [-4.2, 92.8, 1.5],
    zoomLook: [-8.6, 92.2, -5.8],
    label: { fr: 'Ascenseur panoramique', en: 'Panoramic Elevator' },
    hint: { fr: 'Monter au Penthouse ou Rooftop', en: 'Ascend to Penthouse or Rooftop' },
  },

  // EXECUTIVE PENTHOUSE (y = 108)
  {
    id: 'hs-pent-desk',
    spaceId: 'penthouse',
    kind: 'computer',
    position: [0, 109.8, -0.8],
    zoomPos: [0, 110.6, 4.2],
    zoomLook: [0, 109.7, -1.2],
    label: { fr: 'Poste Exécutif DR', en: 'DR Executive Console' },
    hint: { fr: 'Afficher les métriques du portfolio', en: 'View live portfolio metrics' },
  },
  {
    id: 'hs-pent-skill',
    spaceId: 'penthouse',
    kind: 'skill-card',
    position: [3.6, 109.8, -1.0],
    zoomPos: [2.8, 110.6, 4.0],
    zoomLook: [3.6, 109.8, -1.0],
    label: { fr: 'Carte Compétence — Leadership & Stratégie', en: 'Skill Card — Leadership & Strategy' },
    hint: { fr: 'Collecter la carte', en: 'Collect skill card' },
    itemId: 'skill-strategy',
    skillIndex: 1,
  },
  {
    id: 'hs-pent-rooftop',
    spaceId: 'penthouse',
    kind: 'door',
    position: [-6.0, 110.4, -4.8],
    zoomPos: [-3.5, 110.8, 1.2],
    zoomLook: [-6.0, 110.4, -4.8],
    label: { fr: 'Monter au Vision Rooftop (F48)', en: 'Ascend to Vision Rooftop (F48)' },
    hint: { fr: 'Panorama 360° & scène finale', en: '360° skyline & finale' },
    targetSpace: 'rooftop',
  },

  // VISION ROOFTOP (y = 126)
  {
    id: 'hs-roof-beacon',
    spaceId: 'rooftop',
    kind: 'skill-card',
    position: [0, 128.4, -1.5],
    zoomPos: [0, 129.2, 4.8],
    zoomLook: [0, 128.4, -1.5],
    label: { fr: 'Balise Vision — Finance Quantitative', en: 'Vision Beacon — Quant Finance' },
    hint: { fr: 'Collecter la carte finale', en: 'Collect final skill card' },
    itemId: 'skill-quant',
    skillIndex: 2,
  },
  {
    id: 'hs-roof-elevator',
    spaceId: 'rooftop',
    kind: 'elevator',
    position: [-8.2, 128.0, -5.4],
    zoomPos: [-4.2, 128.8, 1.5],
    zoomLook: [-8.6, 128.0, -5.8],
    label: { fr: 'Ascenseur panoramique', en: 'Panoramic Elevator' },
    hint: { fr: 'Redescendre dans la tour', en: 'Return to any floor' },
  },
];

export const ALL_KEY_IDS = ['key-1', 'key-2', 'key-3'] as const;
export const ALL_FRAGMENT_IDS = ['frag-lobby', 'frag-command', 'frag-datalab', 'frag-gallery'] as const;
export const ALL_SKILL_CARD_IDS = ['skill-actuarial', 'skill-strategy', 'skill-quant'] as const;
