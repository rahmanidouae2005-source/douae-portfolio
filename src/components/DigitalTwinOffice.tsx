import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Building2,
  Compass,
  Crown,
  Eye,
  FileText,
  FolderKanban,
  Gamepad2,
  KeyRound,
  Lock,
  Mail,
  Map,
  Moon,
  Pause,
  Play,
  Presentation,
  Sparkles,
  Sun,
  Sunset,
  Unlock,
  X,
} from 'lucide-react';
import { Lang } from '../data/types';
import {
  TowerAmbiance,
  TowerSpaceId,
  usePortfolioStore,
} from '../store/PortfolioStore';
import { trackEvent } from '../services/analytics';

interface DigitalTwinOfficeProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onOpenDynamicCv: () => void;
  onOpenGame: (missionIndex?: number) => void;
  onOpenLive?: () => void;
}

type NavMode = 'free' | 'tour' | 'quick';
type GraphicsQuality = 'high' | 'balanced' | '2d';

interface TowerSpaceMeta {
  id: TowerSpaceId;
  floor: string;
  elevation: number;
  title: { fr: string; en: string };
  subtitle: { fr: string; en: string };
  description: { fr: string; en: string };
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  accent: string;
  fragmentId?: 'frag-lobby' | 'frag-command' | 'frag-datalab' | 'frag-gallery';
  fragmentLabel?: { fr: string; en: string };
}

const TOWER_SPACES: TowerSpaceMeta[] = [
  {
    id: 'lobby',
    floor: 'RDC',
    elevation: 0,
    title: { fr: 'Grand Entrance Lobby', en: 'Grand Entrance Lobby' },
    subtitle: { fr: 'Hall monumental en marbre rose & ivoire', en: 'Double-height pink & ivory marble atrium' },
    description: {
      fr: 'Hall d’entrée double hauteur avec monogramme DR lumineux, escalier architectural champagne, ascenseur panoramique vitré et réception digitale synchronisée.',
      en: 'Double-height atrium with illuminated DR crest, champagne architectural staircase, panoramic glass elevator, and live digital reception.',
    },
    cameraPos: [0, 3.2, 10.5],
    lookAt: [0, 2.5, -3],
    accent: '#E88DB2',
    fragmentId: 'frag-lobby',
    fragmentLabel: { fr: 'Fragment DR #1 — Réception Lobby', en: 'DR Fragment #1 — Lobby Reception' },
  },
  {
    id: 'command',
    floor: 'F12',
    elevation: 18,
    title: { fr: 'Financial Command Center', en: 'Financial Command Center' },
    subtitle: { fr: 'Salle de contrôle financier & matrices de risques', en: 'Panoramic KPI wall & risk matrices' },
    description: {
      fr: 'Écran panoramique incurvé connecté en direct au store central (projets, KPI, matrices de risques) et postes tactiques pour explorer mes études de cas.',
      en: 'Curved panoramic command wall fed directly by the central store (projects, KPIs, risk matrices) and tactical workstations.',
    },
    cameraPos: [0, 21.1, 9.8],
    lookAt: [0, 20.6, -3.5],
    accent: '#A7436B',
    fragmentId: 'frag-command',
    fragmentLabel: { fr: 'Fragment DR #2 — Console Risques', en: 'DR Fragment #2 — Risk Console' },
  },
  {
    id: 'datalab',
    floor: 'F18',
    elevation: 36,
    title: { fr: 'Innovation & Data Laboratory', en: 'Innovation & Data Laboratory' },
    subtitle: { fr: 'Réseaux neuronaux 3D & Monte-Carlo', en: '3D neural data network & Monte-Carlo lab' },
    description: {
      fr: 'Laboratoire quantitatif doté d’un réseau de données 3D animé, d’écrans transparents et d’un simulateur interactif relié au Financial Lab.',
      en: 'Quantitative lab featuring an animated 3D neural data network, glass screens, and an interactive simulator linked to Financial Lab.',
    },
    cameraPos: [0, 39.2, 9.6],
    lookAt: [0, 38.6, -2.5],
    accent: '#D9B78C',
    fragmentId: 'frag-datalab',
    fragmentLabel: { fr: 'Fragment DR #3 — Noyau Quantitatif', en: 'DR Fragment #3 — Quant Core' },
  },
  {
    id: 'gallery',
    floor: 'F24',
    elevation: 54,
    title: { fr: 'Achievement Gallery', en: 'Achievement Gallery' },
    subtitle: { fr: 'Exposition 3D des projets & certifications live', en: 'Live 3D projects & certifications exhibition' },
    description: {
      fr: 'Piédestaux lumineux et cadres numériques affichant en temps réel mes projets publiés et mes certifications (y compris toute nouveauté ajoutée depuis DR Admin Studio).',
      en: 'Luminous pedestals and digital frames displaying my live published projects and certifications directly from DR Admin Studio.',
    },
    cameraPos: [0, 57.1, 10.2],
    lookAt: [0, 56.5, -3.2],
    accent: '#E88DB2',
    fragmentId: 'frag-gallery',
    fragmentLabel: { fr: 'Fragment DR #4 — Vitrine Lauréate', en: 'DR Fragment #4 — Laureate Showcase' },
  },
  {
    id: 'boardroom',
    floor: 'F30',
    elevation: 72,
    title: { fr: 'The Strategy Boardroom', en: 'The Strategy Boardroom' },
    subtitle: { fr: 'Table ovale exécutive & soutenance live', en: 'Oval marble boardroom & live jury presentation' },
    description: {
      fr: 'Salle de réunion exécutive avec table ovale en marbre rose-ivoire, écran mural géant relié au Mode Présentation Live Jury et scénarios stratégiques.',
      en: 'Executive boardroom with oval pink-ivory marble table, giant wall screen linked to Live Jury Presentation Mode and strategic scenarios.',
    },
    cameraPos: [0, 75.3, 10.2],
    lookAt: [0, 74.4, -3.0],
    accent: '#702343',
  },
  {
    id: 'vault',
    floor: 'F36',
    elevation: 90,
    title: { fr: 'The Secret Vault', en: 'The Secret Vault' },
    subtitle: { fr: 'Coffre champagne doré · The DR Experience', en: 'Champagne-gold vault · The DR Experience' },
    description: {
      fr: 'Porte blindée circulaire champagne doré à mécanisme rotatif. Collecte les 4 fragments DR dans la Tour (ou active le déverrouillage rapide) pour révéler la surface actuarielle 3D exclusive.',
      en: 'Animated circular champagne-gold vault door. Collect all 4 DR fragments across the Tower (or use instant unlock) to reveal the exclusive 3D actuarial surface.',
    },
    cameraPos: [0, 93.1, 9.6],
    lookAt: [0, 92.5, -3.5],
    accent: '#D9B78C',
  },
  {
    id: 'penthouse',
    floor: 'F42',
    elevation: 108,
    title: { fr: 'The Executive Penthouse', en: 'The Executive Penthouse' },
    subtitle: { fr: 'Bureau de direction panoramique en marbre & verre', en: 'Panoramic skyline executive office' },
    description: {
      fr: 'Baies vitrées panoramiques sur la skyline, bureau architectural courbe en marbre rose & champagne, triple écrans financiers incurvés et monogramme DR mural.',
      en: 'Floor-to-ceiling panoramic city skyline glass, bespoke curved pink-marble & champagne desk, triple curved financial screens, and wall DR crest.',
    },
    cameraPos: [0, 111.1, 9.6],
    lookAt: [0, 110.4, -3.2],
    accent: '#E88DB2',
  },
  {
    id: 'rooftop',
    floor: 'F48',
    elevation: 126,
    title: { fr: 'The Vision Rooftop', en: 'The Vision Rooftop' },
    subtitle: { fr: 'Terrasse panoramique · Ambitions 2027+', en: 'Panoramic sky terrace · Authentic 2027+ goals' },
    description: {
      fr: 'Terrasse sommitale ouverte sur la ville illustrant mes objectifs authentiques : Stage PFE de 4 mois dès le 1er février 2027, Actuariat & Finance Quantitative, poursuite en M2.',
      en: 'Open-air sky terrace showcasing my authentic goals: 4-month PFE internship from Feb 1, 2027, Actuarial Science & Quantitative Finance, and M2 specialization.',
    },
    cameraPos: [0, 129.3, 10.4],
    lookAt: [0, 128.4, -4.0],
    accent: '#F5C2D7',
  },
];

const VAULT_STORAGE_KEY = 'dr-pink-tower-fragments-v7';
const ALL_FRAGMENT_IDS = ['frag-lobby', 'frag-command', 'frag-datalab', 'frag-gallery'] as const;

const AMBIANCE_CONFIG: Record<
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
    bg: 0xfce7f0,
    fog: 0xf9dce8,
    hemiSky: 0xfff5f9,
    hemiGround: 0xd9b78c,
    hemiInt: 1.15,
    sunColor: 0xfff2e8,
    sunInt: 1.55,
    sunPos: [18, 34, 16],
    accentLight: 0xe88db2,
    accentInt: 1.1,
    cityGlow: 0xf5c2d7,
    cityGlowInt: 0.25,
  },
  golden: {
    label: { fr: 'Golden Hour', en: 'Golden Hour' },
    bg: 0x4b233a,
    fog: 0x5c2c44,
    hemiSky: 0xffd1b3,
    hemiGround: 0x702343,
    hemiInt: 0.95,
    sunColor: 0xffb36b,
    sunInt: 1.85,
    sunPos: [-24, 14, -18],
    accentLight: 0xd9b78c,
    accentInt: 1.5,
    cityGlow: 0xffcfa3,
    cityGlowInt: 0.72,
  },
  midnight: {
    label: { fr: 'Midnight Executive', en: 'Midnight Executive' },
    bg: 0x160a15,
    fog: 0x1d0e1c,
    hemiSky: 0x6b2f52,
    hemiGround: 0x180d17,
    hemiInt: 0.75,
    sunColor: 0xe88db2,
    sunInt: 0.95,
    sunPos: [12, 24, -22],
    accentLight: 0xe88db2,
    accentInt: 2.1,
    cityGlow: 0xf5c2d7,
    cityGlowInt: 1.15,
  },
};

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createMarbleTexture(baseColor: string, veinColor: string, goldColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Soft pearlescent clouding
  for (let i = 0; i < 24; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 140);
    g.addColorStop(0, veinColor + '22');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Organic marble veining
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    let x = (v * 43) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 16; step++) {
      x += Math.sin(step * 0.7 + v) * 28 + (v % 2 === 0 ? 8 : -8);
      y += 34;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 3 === 0 ? goldColor + '55' : veinColor + '44';
    ctx.lineWidth = v % 3 === 0 ? 1.4 : 2.2;
    ctx.stroke();
  }

  // Subtle architectural tile seams
  ctx.strokeStyle = goldColor + '25';
  ctx.lineWidth = 1;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(256, 1, 255, 254);
  ctx.strokeRect(1, 256, 254, 255);
  ctx.strokeRect(256, 256, 255, 255);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createScreenTexture(
  header: string,
  subtitle: string,
  metrics: { label: string; value: string; accent?: string }[],
  ticker: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 420;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 768, 420);
  grad.addColorStop(0, '#241222');
  grad.addColorStop(0.5, '#38172E');
  grad.addColorStop(1, '#1A0C18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 420);

  // Champagne border
  ctx.strokeStyle = '#D9B78C';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 748, 400);

  // Header
  ctx.fillStyle = '#E88DB2';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('DR HEADQUARTERS · LIVE SYNC', 34, 52);

  ctx.fillStyle = '#FFFAF7';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(header, 34, 96);

  ctx.fillStyle = '#F5C2D7';
  ctx.font = '18px sans-serif';
  ctx.fillText(subtitle, 34, 128);

  // Metric cards
  const cardW = 218;
  metrics.slice(0, 3).forEach((m, idx) => {
    const x = 34 + idx * (cardW + 22);
    const y = 156;
    ctx.fillStyle = 'rgba(255, 240, 245, 0.08)';
    ctx.fillRect(x, y, cardW, 120);
    ctx.strokeStyle = 'rgba(232, 141, 178, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cardW, 120);

    ctx.fillStyle = m.accent || '#D9B78C';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(m.value, x + 18, y + 66);

    ctx.fillStyle = '#F5C2D7';
    ctx.font = '15px monospace';
    ctx.fillText(m.label.slice(0, 20), x + 18, y + 100);
  });

  // Mini financial curve
  ctx.beginPath();
  ctx.moveTo(34, 345);
  const pts = [345, 332, 338, 318, 322, 305, 312, 296, 302, 288];
  pts.forEach((py, i) => {
    ctx.lineTo(34 + i * 76, py);
  });
  ctx.strokeStyle = '#E88DB2';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Ticker bar
  ctx.fillStyle = 'rgba(112, 35, 67, 0.88)';
  ctx.fillRect(14, 366, 740, 40);
  ctx.fillStyle = '#FFFAF7';
  ctx.font = '15px monospace';
  ctx.fillText(ticker.slice(0, 74), 28, 391);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const DigitalTwinOffice: React.FC<DigitalTwinOfficeProps> = ({
  open,
  lang,
  onClose,
  onNavigate,
  onSelectProject,
  onOpenDynamicCv,
  onOpenGame,
  onOpenLive,
}) => {
  const {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
  } = usePortfolioStore();

  const defaultAmbiance: TowerAmbiance = data.siteSettings.towerAmbiance || 'morning';
  const defaultSpace: TowerSpaceId = data.siteSettings.towerDefaultSpace || 'lobby';

  const [activeSpace, setActiveSpace] = useState<TowerSpaceId>(defaultSpace);
  const [ambiance, setAmbiance] = useState<TowerAmbiance>(defaultAmbiance);
  const [navMode, setNavMode] = useState<NavMode>('free');
  const [quality, setQuality] = useState<GraphicsQuality>(() => {
    if (typeof window === 'undefined') return '2d';
    if (!detectWebGL()) return '2d';
    return window.innerWidth < 768 ? 'balanced' : 'high';
  });
  const [webglFailed, setWebglFailed] = useState(false);

  // The DR Experience — 4 Monogram Fragments & Secret Vault state
  const [fragments, setFragments] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(VAULT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [vaultUnlocked, setVaultUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(VAULT_STORAGE_KEY + '-unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Interactive Data Lab mini-slider (live visual response)
  const [labVol, setLabVol] = useState<number>(22);

  // Refs for Three.js live loop
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeSpaceRef = useRef<TowerSpaceId>(activeSpace);
  const ambianceRef = useRef<TowerAmbiance>(ambiance);
  const navModeRef = useRef<NavMode>(navMode);
  const vaultUnlockedRef = useRef<boolean>(vaultUnlocked);
  const keysRef = useRef<Record<string, boolean>>({});
  const dragOffsetRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });
  const userMoveRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });

  useEffect(() => {
    activeSpaceRef.current = activeSpace;
    userMoveRef.current = { x: 0, z: 0 };
    dragOffsetRef.current = { yaw: 0, pitch: 0 };
  }, [activeSpace]);

  useEffect(() => {
    ambianceRef.current = ambiance;
  }, [ambiance]);

  useEffect(() => {
    navModeRef.current = navMode;
  }, [navMode]);

  useEffect(() => {
    vaultUnlockedRef.current = vaultUnlocked;
  }, [vaultUnlocked]);

  // Live sync when Admin Studio updates Tower ambiance or default space
  useEffect(() => {
    if (data.siteSettings.towerAmbiance) {
      setAmbiance(data.siteSettings.towerAmbiance);
    }
  }, [data.siteSettings.towerAmbiance]);

  useEffect(() => {
    if (open) {
      trackEvent('office_interaction', 'pink-financial-tower-3d');
      setActiveSpace(data.siteSettings.towerDefaultSpace || 'lobby');
    }
  }, [open, data.siteSettings.towerDefaultSpace]);

  const showBanner = useCallback((msg: string) => {
    setBannerMsg(msg);
    window.setTimeout(() => {
      setBannerMsg((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const collectFragment = useCallback(
    (fragId: string, label: string) => {
      setFragments((prev) => {
        if (prev.includes(fragId)) return prev;
        const next = [...prev, fragId];
        try {
          localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        showBanner(
          lang === 'fr'
            ? `✦ ${label} collecté (${next.length}/4) !`
            : `✦ ${label} collected (${next.length}/4)!`
        );
        return next;
      });
    },
    [lang, showBanner]
  );

  const handleUnlockVault = useCallback(() => {
    setVaultUnlocked(true);
    try {
      localStorage.setItem(VAULT_STORAGE_KEY + '-unlocked', '1');
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify([...ALL_FRAGMENT_IDS]));
    } catch {
      // ignore
    }
    setFragments([...ALL_FRAGMENT_IDS]);
    showBanner(
      lang === 'fr'
        ? '🔓 The Secret Vault déverrouillé — Surface Actuarielle 3D & Récompense DR révélées !'
        : '🔓 The Secret Vault unlocked — 3D Actuarial Surface & DR Reward revealed!'
    );
  }, [lang, showBanner]);

  const currentMeta = useMemo(
    () => TOWER_SPACES.find((s) => s.id === activeSpace) || TOWER_SPACES[0],
    [activeSpace]
  );

  // Cinematic Tour auto-advance
  useEffect(() => {
    if (!open || navMode !== 'tour') return;
    const id = window.setInterval(() => {
      setActiveSpace((cur) => {
        const idx = TOWER_SPACES.findIndex((s) => s.id === cur);
        return TOWER_SPACES[(idx + 1) % TOWER_SPACES.length].id;
      });
    }, 5500);
    return () => window.clearInterval(id);
  }, [open, navMode]);

  // Keyboard listeners for Free Exploration
  useEffect(() => {
    if (!open) return;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current[k] = true;
        if (navModeRef.current === 'tour') setNavMode('free');
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      keysRef.current = {};
    };
  }, [open, onClose]);

  const tickerText =
    data.siteSettings.towerTicker?.[lang] ||
    'DR HEADQUARTERS · ACTUARIAT & FINANCE QUANTITATIVE · STAGE PFE FÉV. 2027';

  // Three.js 8-Space Futuristic Pink Financial Tower Scene
  useEffect(() => {
    if (!open || quality === '2d' || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality === 'high',
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.25));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = quality === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const ambCfg = AMBIANCE_CONFIG[ambianceRef.current];
    scene.background = new THREE.Color(ambCfg.bg);
    scene.fog = new THREE.FogExp2(ambCfg.fog, 0.011);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 320);
    const startSpace = TOWER_SPACES.find((s) => s.id === activeSpaceRef.current) || TOWER_SPACES[0];
    camera.position.set(...startSpace.cameraPos);

    // Lighting rig (dynamically updated by ambiance)
    const hemiLight = new THREE.HemisphereLight(ambCfg.hemiSky, ambCfg.hemiGround, ambCfg.hemiInt);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(ambCfg.sunColor, ambCfg.sunInt);
    sunLight.position.set(...ambCfg.sunPos);
    if (quality === 'high') {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
    }
    scene.add(sunLight);

    const accentPoint = new THREE.PointLight(ambCfg.accentLight, ambCfg.accentInt, 45);
    accentPoint.position.set(0, startSpace.elevation + 5.5, 2);
    scene.add(accentPoint);

    // Procedural PBR Materials
    const ivoryMarbleTex = createMarbleTexture('#FFFAF7', '#E88DB2', '#D9B78C');
    const pinkMarbleTex = createMarbleTexture('#FFF0F5', '#A7436B', '#D9B78C');

    const floorMat = new THREE.MeshStandardMaterial({
      map: ivoryMarbleTex,
      roughness: 0.18,
      metalness: 0.08,
    });
    const pinkMarbleMat = new THREE.MeshStandardMaterial({
      map: pinkMarbleTex,
      roughness: 0.22,
      metalness: 0.1,
    });
    const champagneMat = new THREE.MeshStandardMaterial({
      color: 0xd9b78c,
      roughness: 0.25,
      metalness: 0.88,
    });
    const burgundyMat = new THREE.MeshStandardMaterial({
      color: 0x702343,
      roughness: 0.35,
      metalness: 0.32,
    });
    const roseGlowMat = new THREE.MeshStandardMaterial({
      color: 0xe88db2,
      emissive: 0xe88db2,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.4,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff0f5,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.1,
    });

    // Dynamic Screens driven from PortfolioStore
    const commandScreenTex = createScreenTexture(
      'FINANCIAL COMMAND CENTER',
      'Live KPIs · Risk Matrices · Portfolio Analytics',
      [
        { label: 'PUBLISHED PROJECTS', value: String(publishedProjects.length), accent: '#E88DB2' },
        { label: 'CERTIFICATIONS', value: String(publishedCertifications.length), accent: '#D9B78C' },
        { label: 'SKILLS MAPPED', value: String(publishedSkills.length), accent: '#F5C2D7' },
      ],
      tickerText
    );
    const galleryScreenTex = createScreenTexture(
      'ACHIEVEMENT GALLERY',
      publishedProjects[0]?.title[lang] || 'TMSA Tanger Med · Financial & Actuarial Analysis',
      [
        { label: 'ASSUR’CARRIÈRE', value: '3e', accent: '#D9B78C' },
        { label: 'CASE STUDIES', value: String(publishedProjects.length), accent: '#E88DB2' },
        { label: 'VERIFIED CERTS', value: String(publishedCertifications.length), accent: '#F5C2D7' },
      ],
      tickerText
    );
    const lobbyScreenTex = createScreenTexture(
      'DR HEADQUARTERS',
      'The Pink Financial Tower · 8 Interconnected Spaces',
      [
        { label: 'STAGE PFE 2027', value: '4 MOIS', accent: '#D9B78C' },
        { label: 'SPACES 3D', value: '8', accent: '#E88DB2' },
        { label: 'EMSI TANGER', value: '5AF', accent: '#F5C2D7' },
      ],
      tickerText
    );

    // Panoramic Modern City Skyline surrounding the Tower
    const cityGroup = new THREE.Group();
    const cityMat = new THREE.MeshStandardMaterial({
      color: 0x3b2038,
      roughness: 0.4,
      metalness: 0.5,
      emissive: new THREE.Color(ambCfg.cityGlow),
      emissiveIntensity: ambCfg.cityGlowInt,
    });
    const buildingCount = quality === 'high' ? 36 : 20;
    for (let i = 0; i < buildingCount; i++) {
      const angle = (i / buildingCount) * Math.PI * 2;
      const radius = 34 + (i % 4) * 9;
      const h = 55 + ((i * 37) % 105);
      const w = 3.5 + (i % 3) * 1.8;
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), cityMat);
      bMesh.position.set(Math.cos(angle) * radius, h / 2 - 15, Math.sin(angle) * radius);
      cityGroup.add(bMesh);
    }
    scene.add(cityGroup);

    // Panoramic Glass Elevator Shaft running vertically through all 8 spaces
    const elevatorShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 140, 20, 1, true), glassMat);
    elevatorShaft.position.set(-8.8, 66, -6.2);
    scene.add(elevatorShaft);

    const elevatorCar = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 3.2, 20), champagneMat);
    elevatorCar.position.set(-8.8, startSpace.elevation + 1.8, -6.2);
    scene.add(elevatorCar);

    // Animated references
    let neuralGroup: THREE.Group | null = null;
    let vaultDoorGroup: THREE.Group | null = null;
    let vaultSurfaceMesh: THREE.Mesh | null = null;
    let drCrestGroup: THREE.Group | null = null;

    // Build all 8 Architectural Spaces
    TOWER_SPACES.forEach((sp) => {
      const y = sp.elevation;
      const g = new THREE.Group();
      g.position.set(0, y, 0);

      // Floorplate (Monumental marble slab with champagne edge)
      const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.45, 18), floorMat);
      floor.position.set(0, -0.22, 0);
      floor.receiveShadow = true;
      g.add(floor);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.14, 18.2), champagneMat);
      trim.position.set(0, -0.02, 0);
      g.add(trim);

      // Panoramic glass perimeter mullions (except rooftop which has low balustrade)
      if (sp.id !== 'rooftop') {
        const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(20, 7.5), glassMat);
        backGlass.position.set(0, 3.75, -8.9);
        g.add(backGlass);

        // Champagne structural columns
        [-9.4, -4.5, 4.5, 9.4].forEach((cx) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 7.8, 16), champagneMat);
          col.position.set(cx, 3.9, -8.6);
          g.add(col);
        });
      } else {
        // Rooftop glass balustrade + reflective infinity strip
        const rail = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.15, 0.12), glassMat);
        rail.position.set(0, 0.6, -8.6);
        g.add(rail);
        const railTop = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.08, 0.18), champagneMat);
        railTop.position.set(0, 1.2, -8.6);
        g.add(railTop);
      }

      // Space-specific architectural hero installations
      if (sp.id === 'lobby') {
        // Monumental glowing DR architectural crest wall
        const featureWall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 6.2, 0.5), pinkMarbleMat);
        featureWall.position.set(0, 3.1, -6.2);
        g.add(featureWall);

        drCrestGroup = new THREE.Group();
        drCrestGroup.position.set(0, 4.0, -5.85);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.09, 16, 48), champagneMat);
        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.05, 16, 48), roseGlowMat);
        const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), roseGlowMat);
        drCrestGroup.add(ring, innerRing, diamond);
        g.add(drCrestGroup);

        // Sculptural Elliptical Pink-Marble & Champagne Reception Island
        const desk = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 1.05, 36), pinkMarbleMat);
        desk.scale.set(1.55, 1, 0.52);
        desk.position.set(0, 0.52, 1.2);
        g.add(desk);
        const deskTop = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.08, 36), champagneMat);
        deskTop.scale.set(1.55, 1, 0.52);
        deskTop.position.set(0, 1.08, 1.2);
        g.add(deskTop);

        // Lobby Directory Screen
        const dirScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(5.2, 2.8),
          new THREE.MeshBasicMaterial({ map: lobbyScreenTex })
        );
        dirScreen.position.set(6.2, 2.4, -3.5);
        dirScreen.rotation.y = -0.45;
        g.add(dirScreen);

        // Architectural steps on right
        for (let st = 0; st < 6; st++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 0.7), ivoryMarbleTex ? floorMat : champagneMat);
          step.position.set(7.4, 0.25 * st + 0.15, 2 - st * 0.75);
          g.add(step);
        }
      }

      if (sp.id === 'command') {
        // Curved Panoramic Command Wall
        const wall = new THREE.Mesh(
          new THREE.CylinderGeometry(7.2, 7.2, 3.8, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56),
          new THREE.MeshBasicMaterial({ map: commandScreenTex, side: THREE.DoubleSide })
        );
        wall.position.set(0, 3.1, 1.2);
        g.add(wall);

        // 3 Tactical Glass & Champagne Workstations
        [-4.2, 0, 4.2].forEach((wx) => {
          const ws = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 1.2), pinkMarbleMat);
          ws.position.set(wx, 0.45, 1.6);
          g.add(ws);
          const holo = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.8), roseGlowMat);
          holo.position.set(wx, 0.95, 1.6);
          g.add(holo);
        });
      }

      if (sp.id === 'datalab') {
        // Animated 3D Neural Data Network
        neuralGroup = new THREE.Group();
        neuralGroup.position.set(0, 3.2, -1.8);
        const nodeGeo = new THREE.SphereGeometry(0.18, 12, 12);
        for (let n = 0; n < 18; n++) {
          const phi = Math.acos(-1 + (2 * n) / 18);
          const theta = Math.sqrt(18 * Math.PI) * phi;
          const r = 2.2;
          const node = new THREE.Mesh(nodeGeo, n % 2 === 0 ? roseGlowMat : champagneMat);
          node.position.set(
            r * Math.cos(theta) * Math.sin(phi),
            r * Math.sin(theta) * Math.sin(phi) * 0.75,
            r * Math.cos(phi)
          );
          neuralGroup.add(node);
        }
        const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.03, 12, 48), champagneMat);
        const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.03, 12, 48), roseGlowMat);
        orbit2.rotation.x = Math.PI / 3;
        neuralGroup.add(orbit1, orbit2);
        g.add(neuralGroup);

        // Lab pedestal
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 0.4, 32), burgundyMat);
        ped.position.set(0, 0.2, -1.8);
        g.add(ped);
      }

      if (sp.id === 'gallery') {
        // Luminous Exhibition Pedestals + Digital Glass Frames
        [-5.2, -1.8, 1.8, 5.2].forEach((px, idx) => {
          const ped = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 1.6), pinkMarbleMat);
          ped.position.set(px, 0.62, -2.5 + (idx % 2) * 1.4);
          g.add(ped);
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), idx % 2 === 0 ? champagneMat : roseGlowMat);
          gem.position.set(px, 1.85, -2.5 + (idx % 2) * 1.4);
          g.add(gem);
        });
        const galScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(7.2, 3.6),
          new THREE.MeshBasicMaterial({ map: galleryScreenTex })
        );
        galScreen.position.set(0, 3.5, -6.2);
        g.add(galScreen);
      }

      if (sp.id === 'boardroom') {
        // Monumental Oval Marble Boardroom Table
        const table = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.22, 36), pinkMarbleMat);
        table.scale.set(1.4, 1, 0.72);
        table.position.set(0, 1.0, 0.2);
        g.add(table);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.3, 0.9, 24), champagneMat);
        base.position.set(0, 0.45, 0.2);
        g.add(base);

        // Executive Burgundy Chairs around oval table
        for (let c = 0; c < 8; c++) {
          const a = (c / 8) * Math.PI * 2;
          const chair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.85), burgundyMat);
          chair.position.set(Math.cos(a) * 6.8, 0.6, 0.2 + Math.sin(a) * 3.8);
          g.add(chair);
        }

        // Giant Presentation Screen
        const presScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(8.5, 4.2),
          new THREE.MeshBasicMaterial({ map: commandScreenTex })
        );
        presScreen.position.set(0, 3.5, -6.4);
        g.add(presScreen);
      }

      if (sp.id === 'vault') {
        // Vault Bulkhead Wall
        const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 6.8, 0.8), burgundyMat);
        wall.position.set(0, 3.4, -4.8);
        g.add(wall);

        // Animated Circular Champagne-Gold Vault Door
        vaultDoorGroup = new THREE.Group();
        vaultDoorGroup.position.set(0, 3.2, -4.2);
        const doorDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.45, 36), champagneMat);
        doorDisc.rotation.x = Math.PI / 2;
        const lockRing = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.14, 16, 36), roseGlowMat);
        lockRing.position.z = 0.28;
        const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 0.14), burgundyMat);
        spoke1.position.z = 0.34;
        const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), burgundyMat);
        spoke2.position.z = 0.34;
        vaultDoorGroup.add(doorDisc, lockRing, spoke1, spoke2);
        g.add(vaultDoorGroup);

        // 3D Actuarial Risk Surface revealed behind/in front when unlocked
        const surfGeo = new THREE.TorusKnotGeometry(1.1, 0.32, 80, 14);
        vaultSurfaceMesh = new THREE.Mesh(surfGeo, roseGlowMat);
        vaultSurfaceMesh.position.set(0, 2.6, 0.5);
        vaultSurfaceMesh.visible = vaultUnlockedRef.current;
        g.add(vaultSurfaceMesh);
      }

      if (sp.id === 'penthouse') {
        // Bespoke Curved Pink-Marble & Champagne Executive Desk (ZERO domestic items)
        const execDesk = new THREE.Mesh(
          new THREE.CylinderGeometry(3.2, 3.4, 0.95, 32, 1, false, Math.PI * 0.15, Math.PI * 0.7),
          pinkMarbleMat
        );
        execDesk.position.set(0, 0.48, 0.6);
        execDesk.rotation.y = Math.PI;
        g.add(execDesk);

        // Executive Chair
        const execChair = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.95), burgundyMat);
        execChair.position.set(0, 0.85, -2.6);
        g.add(execChair);

        // Triple Curved Financial Screens on Executive Desk
        [-1.9, 0, 1.9].forEach((mx, i) => {
          const mon = new THREE.Mesh(
            new THREE.PlaneGeometry(1.75, 1.05),
            new THREE.MeshBasicMaterial({ map: i === 1 ? commandScreenTex : lobbyScreenTex })
          );
          mon.position.set(mx, 1.65, -0.8 + Math.abs(mx) * 0.15);
          mon.rotation.y = mx * -0.22;
          g.add(mon);
        });

        // Integrated DR Architectural Crest on back marble pier
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.5, 0.4), pinkMarbleMat);
        pier.position.set(0, 3.25, -6.5);
        g.add(pier);
        const crest = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 16, 40), champagneMat);
        crest.position.set(0, 4.3, -6.2);
        g.add(crest);
      }

      if (sp.id === 'rooftop') {
        // Sculptural Champagne Vision Arch + Illuminated Horizon Podium
        const arch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.18, 16, 48, Math.PI), champagneMat);
        arch.position.set(0, 0.2, -5.2);
        g.add(arch);

        const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.35, 32), pinkMarbleMat);
        podium.position.set(0, 0.18, -1.5);
        g.add(podium);

        const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), roseGlowMat);
        beacon.position.set(0, 2.3, -1.5);
        g.add(beacon);
      }

      scene.add(g);
    });

    // Mouse drag look
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragOffsetRef.current.yaw = Math.max(-0.85, Math.min(0.85, dragOffsetRef.current.yaw - dx * 0.004));
      dragOffsetRef.current.pitch = Math.max(-0.35, Math.min(0.35, dragOffsetRef.current.pitch - dy * 0.003));
    };
    const onPointerUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const targetCamPos = new THREE.Vector3(...startSpace.cameraPos);
    const targetLookAt = new THREE.Vector3(...startSpace.lookAt);
    const currentLookAt = new THREE.Vector3(...startSpace.lookAt);
    let lastAmbiance: TowerAmbiance = ambianceRef.current;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Dynamic Ambiance Updates
      if (lastAmbiance !== ambianceRef.current) {
        lastAmbiance = ambianceRef.current;
        const cfg = AMBIANCE_CONFIG[lastAmbiance];
        scene.background = new THREE.Color(cfg.bg);
        scene.fog = new THREE.FogExp2(cfg.fog, 0.011);
        hemiLight.color.setHex(cfg.hemiSky);
        hemiLight.groundColor.setHex(cfg.hemiGround);
        hemiLight.intensity = cfg.hemiInt;
        sunLight.color.setHex(cfg.sunColor);
        sunLight.intensity = cfg.sunInt;
        sunLight.position.set(...cfg.sunPos);
        accentPoint.color.setHex(cfg.accentLight);
        accentPoint.intensity = cfg.accentInt;
        cityMat.emissive.setHex(cfg.cityGlow);
        cityMat.emissiveIntensity = cfg.cityGlowInt;
      }

      // Free Exploration WASD/Arrow movement with collision bounds
      const moveSpeed = 0.14;
      const keys = keysRef.current;
      if (keys['w'] || keys['arrowup']) userMoveRef.current.z -= moveSpeed;
      if (keys['s'] || keys['arrowdown']) userMoveRef.current.z += moveSpeed;
      if (keys['a'] || keys['arrowleft']) userMoveRef.current.x -= moveSpeed;
      if (keys['d'] || keys['arrowright']) userMoveRef.current.x += moveSpeed;
      userMoveRef.current.x = Math.max(-6.5, Math.min(6.5, userMoveRef.current.x));
      userMoveRef.current.z = Math.max(-5.5, Math.min(3.5, userMoveRef.current.z));

      const sp = TOWER_SPACES.find((s) => s.id === activeSpaceRef.current) || TOWER_SPACES[0];
      const tourSway = navModeRef.current === 'tour' ? Math.sin(t * 0.55) * 2.8 : 0;

      targetCamPos.set(
        sp.cameraPos[0] + userMoveRef.current.x + tourSway,
        sp.cameraPos[1],
        sp.cameraPos[2] + userMoveRef.current.z
      );
      targetLookAt.set(
        sp.lookAt[0] + userMoveRef.current.x * 0.65 + Math.sin(dragOffsetRef.current.yaw) * 6,
        sp.lookAt[1] + dragOffsetRef.current.pitch * 4,
        sp.lookAt[2] + userMoveRef.current.z * 0.5
      );

      camera.position.lerp(targetCamPos, 0.08);
      currentLookAt.lerp(targetLookAt, 0.08);
      camera.lookAt(currentLookAt);

      // Elevator car smoothly tracks active floor
      elevatorCar.position.y += (sp.elevation + 1.8 - elevatorCar.position.y) * 0.08;
      accentPoint.position.y = sp.elevation + 5.5;

      // Ambient kinetic sculptures
      if (drCrestGroup) drCrestGroup.rotation.y = Math.sin(t * 0.6) * 0.35;
      if (neuralGroup) {
        neuralGroup.rotation.y = t * 0.35;
        neuralGroup.rotation.x = Math.sin(t * 0.4) * 0.15;
      }
      if (vaultDoorGroup) {
        const targetX = vaultUnlockedRef.current ? 4.4 : 0;
        vaultDoorGroup.position.x += (targetX - vaultDoorGroup.position.x) * 0.06;
        vaultDoorGroup.rotation.z = vaultUnlockedRef.current ? t * 0.9 : Math.sin(t * 0.5) * 0.15;
      }
      if (vaultSurfaceMesh) {
        vaultSurfaceMesh.visible = vaultUnlockedRef.current;
        vaultSurfaceMesh.rotation.y = t * 0.65;
        vaultSurfaceMesh.rotation.x = t * 0.35;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [open, quality, webglFailed, publishedProjects, publishedCertifications, publishedSkills, lang, tickerText]);

  if (!open) return null;

  const is2D = quality === '2d' || webglFailed;
  const nudgeMove = (dx: number, dz: number) => {
    userMoveRef.current.x = Math.max(-6.5, Math.min(6.5, userMoveRef.current.x + dx));
    userMoveRef.current.z = Math.max(-5.5, Math.min(3.5, userMoveRef.current.z + dz));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DR HEADQUARTERS — THE PINK FINANCIAL TOWER"
      data-testid="digital-twin-tower-modal"
      className="fixed inset-0 z-[75] flex flex-col bg-midnight-950 text-ivory overflow-hidden"
    >
      {/* Top Executive HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-sigpink/25 bg-midnight-900/95 backdrop-blur-xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-burgundy via-deeprose to-champagne flex items-center justify-center font-display font-bold text-sm text-ivory shadow-luxury-glow shrink-0">
            DR
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold leading-tight text-ivory truncate">
              DR HEADQUARTERS — <span className="italic text-sigpink">The Pink Financial Tower</span>
            </h2>
            <p className="text-[11px] font-mono text-ballet/80 truncate">
              {currentMeta.floor} · {currentMeta.title[lang]} · {fragments.length}/4 DR Vault Keys
            </p>
          </div>
        </div>

        {/* Center Controls: 3 Ambiances + 3 Nav Modes + Quality */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* 3 Time-of-Day Ambiances */}
          <div className="inline-flex items-center rounded-full border border-sigpink/30 bg-midnight-950/80 p-0.5">
            {(
              [
                { id: 'morning', icon: Sun, label: 'Morning' },
                { id: 'golden', icon: Sunset, label: 'Golden' },
                { id: 'midnight', icon: Moon, label: 'Midnight' },
              ] as const
            ).map((amb) => {
              const Icon = amb.icon;
              const active = ambiance === amb.id;
              return (
                <button
                  key={amb.id}
                  type="button"
                  data-testid={`tower-ambiance-${amb.id}`}
                  onClick={() => setAmbiance(amb.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                    active
                      ? 'bg-gradient-to-r from-burgundy to-deeprose text-ivory'
                      : 'text-ballet/80 hover:text-ivory'
                  }`}
                >
                  <Icon className="w-3 h-3 text-champagne" />
                  <span className="hidden sm:inline">{amb.label}</span>
                </button>
              );
            })}
          </div>

          {/* 3 Navigation Modes */}
          <div className="inline-flex items-center rounded-full border border-sigpink/30 bg-midnight-950/80 p-0.5">
            <button
              type="button"
              data-testid="tower-mode-free"
              onClick={() => setNavMode('free')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                navMode === 'free' ? 'bg-deeprose text-ivory' : 'text-ballet/80 hover:text-ivory'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span className="hidden md:inline">{lang === 'fr' ? 'Libre' : 'Free'}</span>
            </button>
            <button
              type="button"
              data-testid="tower-mode-tour"
              onClick={() => setNavMode((m) => (m === 'tour' ? 'free' : 'tour'))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                navMode === 'tour' ? 'bg-champagne text-midnight-950 font-semibold' : 'text-ballet/80 hover:text-ivory'
              }`}
            >
              {navMode === 'tour' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden md:inline">Cinematic Tour</span>
            </button>
            <button
              type="button"
              data-testid="tower-mode-quick"
              onClick={() => setNavMode('quick')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                navMode === 'quick' ? 'bg-deeprose text-ivory' : 'text-ballet/80 hover:text-ivory'
              }`}
            >
              <Map className="w-3 h-3" />
              <span className="hidden md:inline">{lang === 'fr' ? 'Accès Rapide' : 'Quick Nav'}</span>
            </button>
          </div>

          {/* Graphics Quality Selector */}
          <div className="inline-flex items-center rounded-full border border-champagne/35 bg-midnight-950/80 p-0.5">
            {(['high', 'balanced', '2d'] as const).map((q) => (
              <button
                key={q}
                type="button"
                data-testid={`tower-quality-${q}`}
                onClick={() => {
                  setWebglFailed(false);
                  setQuality(q);
                }}
                className={`px-2 py-1 rounded-full text-[10px] font-mono uppercase transition ${
                  (is2D && q === '2d') || (!is2D && quality === q)
                    ? 'bg-champagne text-midnight-950 font-bold'
                    : 'text-ballet/75 hover:text-ivory'
                }`}
              >
                {q === '2d' ? '2D Blueprint' : q}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="close-tower-btn"
            aria-label="Close Pink Financial Tower"
            className="p-2 rounded-full border border-sigpink/35 bg-midnight-950/80 text-ballet hover:text-ivory hover:border-sigpink transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Viewport + Interactive Side Directory */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
        {/* Left / Center 3D Tower Canvas or 2D Interactive Blueprint */}
        <div className="relative lg:col-span-8 xl:col-span-9 min-h-[300px] h-full bg-midnight-950 overflow-hidden">
          {!is2D ? (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          ) : (
            /* Accessible 2D Interactive Pink Financial Tower Blueprint */
            <div
              data-testid="tower-2d-blueprint"
              className="w-full h-full overflow-y-auto p-5 sm:p-8 bg-gradient-to-br from-midnight-950 via-[#31162C] to-midnight-950"
            >
              <div className="max-w-3xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-champagne">
                      2D INTERACTIVE TOWER BLUEPRINT · ACCESSIBLE MODE
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ivory">
                      DR HEADQUARTERS — 8 Interconnected Floors
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono border border-sigpink/40 bg-burgundy/40 text-ballet">
                    {AMBIANCE_CONFIG[ambiance].label[lang]}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {[...TOWER_SPACES].reverse().map((sp) => {
                    const isActive = sp.id === activeSpace;
                    const hasFrag = sp.fragmentId && !fragments.includes(sp.fragmentId);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setActiveSpace(sp.id)}
                        className={`p-4 rounded-2xl border text-left transition ${
                          isActive
                            ? 'border-champagne bg-burgundy/50 shadow-luxury-glow'
                            : 'border-sigpink/25 bg-midnight-900/80 hover:border-sigpink/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-bold text-champagne">{sp.floor}</span>
                          {hasFrag && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-champagne/20 text-champagne">
                              ✦ Fragment DR
                            </span>
                          )}
                        </div>
                        <div className="font-display text-lg font-semibold text-ivory mt-1">
                          {sp.title[lang]}
                        </div>
                        <div className="text-xs text-ballet/80 mt-0.5">{sp.subtitle[lang]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Floating Banner Toast */}
          {bannerMsg && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full border border-champagne/60 bg-midnight-950/90 text-ivory text-xs font-mono shadow-xl backdrop-blur-md">
              {bannerMsg}
            </div>
          )}

          {/* Bottom-Left Controls Hint & Mobile Touch Pad (3D mode) */}
          {!is2D && (
            <div className="absolute bottom-4 left-4 z-10 flex items-end gap-3">
              <div className="hidden sm:block px-3.5 py-2 rounded-xl border border-sigpink/30 bg-midnight-950/80 backdrop-blur-md text-[11px] font-mono text-ballet">
                WASD / Arrows : {lang === 'fr' ? 'Déplacer' : 'Move'} · Drag :{' '}
                {lang === 'fr' ? 'Caméra' : 'Look'} · ESC : {lang === 'fr' ? 'Quitter' : 'Exit'}
              </div>

              {/* Touch / On-screen D-Pad */}
              <div className="grid grid-cols-3 gap-1 p-1.5 rounded-xl border border-sigpink/30 bg-midnight-950/80 backdrop-blur-md">
                <div />
                <button
                  type="button"
                  aria-label="Forward"
                  onClick={() => nudgeMove(0, -1.2)}
                  className="p-1.5 rounded-lg bg-burgundy/60 hover:bg-deeprose text-ivory"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Left"
                  onClick={() => nudgeMove(-1.2, 0)}
                  className="p-1.5 rounded-lg bg-burgundy/60 hover:bg-deeprose text-ivory"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Back"
                  onClick={() => nudgeMove(0, 1.2)}
                  className="p-1.5 rounded-lg bg-burgundy/60 hover:bg-deeprose text-ivory"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Right"
                  onClick={() => nudgeMove(1.2, 0)}
                  className="p-1.5 rounded-lg bg-burgundy/60 hover:bg-deeprose text-ivory"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Quick Navigation Overlay for Recruiters */}
          {navMode === 'quick' && (
            <div className="absolute inset-x-4 top-4 z-20 max-w-xl mx-auto rounded-2xl border border-champagne/45 bg-midnight-950/92 backdrop-blur-xl p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-champagne">
                  {lang === 'fr' ? 'Navigation Rapide Recruteur' : 'Recruiter Quick Navigation'}
                </span>
                <button
                  type="button"
                  onClick={() => setNavMode('free')}
                  className="text-xs text-ballet hover:text-ivory"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TOWER_SPACES.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setActiveSpace(sp.id);
                      setNavMode('free');
                    }}
                    className="px-2.5 py-2 rounded-xl border border-sigpink/30 bg-midnight-900 hover:border-champagne text-left"
                  >
                    <div className="text-[10px] font-mono text-champagne">{sp.floor}</div>
                    <div className="text-[11px] font-semibold text-ivory truncate">{sp.title[lang]}</div>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1 border-t border-sigpink/20">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDynamicCv();
                  }}
                  className="px-3 py-1.5 rounded-full bg-champagne text-midnight-950 text-xs font-semibold"
                >
                  {lang === 'fr' ? 'Ouvrir CV Dynamique' : 'Open Dynamic CV'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('projects');
                  }}
                  className="px-3 py-1.5 rounded-full bg-deeprose text-ivory text-xs font-semibold"
                >
                  {lang === 'fr' ? 'Voir les Projets' : 'View Projects'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('contact');
                  }}
                  className="px-3 py-1.5 rounded-full border border-sigpink/40 text-ivory text-xs font-semibold"
                >
                  Contact
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Inspector & Panoramic Elevator Panel */}
        <div className="lg:col-span-4 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-sigpink/25 bg-midnight-900/95 overflow-y-auto p-4 space-y-4">
          {/* Panoramic Elevator Floor Selector (Tower Mini-Map) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-champagne">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Ascenseur Panoramique (8 Espaces)' : 'Panoramic Elevator (8 Spaces)'}
              </span>
              <span>{currentMeta.floor}</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {TOWER_SPACES.map((sp) => {
                const active = sp.id === activeSpace;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    data-testid={`tower-space-${sp.id}`}
                    onClick={() => {
                      setActiveSpace(sp.id);
                      if (navMode === 'tour') setNavMode('free');
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left transition ${
                      active
                        ? 'border-champagne bg-gradient-to-r from-burgundy/80 to-deeprose/70 text-ivory shadow-md'
                        : 'border-sigpink/20 bg-midnight-950/70 text-ballet/85 hover:border-sigpink/55'
                    }`}
                  >
                    <span className="text-[10px] font-mono font-bold text-champagne shrink-0">
                      {sp.floor}
                    </span>
                    <span className="text-[11px] font-medium truncate">{sp.title[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Space Detail Card */}
          <div className="rounded-2xl border border-sigpink/30 bg-midnight-950/80 p-4 space-y-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-champagne">
                {currentMeta.floor} · {currentMeta.subtitle[lang]}
              </span>
              <h3 className="font-display text-2xl font-semibold text-ivory mt-0.5">
                {currentMeta.title[lang]}
              </h3>
              <p className="text-xs text-ballet/85 leading-relaxed mt-1.5">
                {currentMeta.description[lang]}
              </p>
            </div>

            {/* Fragment Collection Trigger (The DR Experience) */}
            {currentMeta.fragmentId && currentMeta.fragmentLabel && (
              <div className="pt-2 border-t border-sigpink/20">
                {fragments.includes(currentMeta.fragmentId) ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Fragment DR collecté dans cette salle' : 'DR Fragment collected here'}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid={`collect-${currentMeta.fragmentId}`}
                    onClick={() =>
                      collectFragment(currentMeta.fragmentId!, currentMeta.fragmentLabel![lang])
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-champagne to-sigpink text-midnight-950 text-xs font-bold hover:brightness-105 transition"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    {lang === 'fr'
                      ? `Collecter ${currentMeta.fragmentLabel.fr}`
                      : `Collect ${currentMeta.fragmentLabel.en}`}
                  </button>
                )}
              </div>
            )}

            {/* Space-Specific Interactive Actions driven from PortfolioStore */}
            {activeSpace === 'command' && (
              <div className="space-y-2 pt-2 border-t border-sigpink/20">
                <p className="text-[11px] font-mono text-champagne">
                  {lang === 'fr' ? 'KPI Synchronisés · Projets Live' : 'Live Synced KPIs · Projects'}
                </p>
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="p-2 rounded-lg bg-midnight-900 border border-sigpink/20">
                    <div className="text-sm font-bold text-sigpink">{publishedProjects.length}</div>
                    <div className="text-[9px] text-ballet/75">Projets</div>
                  </div>
                  <div className="p-2 rounded-lg bg-midnight-900 border border-sigpink/20">
                    <div className="text-sm font-bold text-champagne">{publishedCertifications.length}</div>
                    <div className="text-[9px] text-ballet/75">Certifs</div>
                  </div>
                  <div className="p-2 rounded-lg bg-midnight-900 border border-sigpink/20">
                    <div className="text-sm font-bold text-ivory">{publishedSkills.length}</div>
                    <div className="text-[9px] text-ballet/75">Skills</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('lab');
                  }}
                  className="w-full py-2 rounded-xl bg-deeprose hover:bg-burgundy text-ivory text-xs font-semibold transition"
                >
                  {lang === 'fr' ? 'Ouvrir le Financial Lab' : 'Open Financial Lab'}
                </button>
              </div>
            )}

            {activeSpace === 'datalab' && (
              <div className="space-y-2.5 pt-2 border-t border-sigpink/20">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-champagne">Volatilité simulée (σ)</span>
                  <span className="text-ivory">{labVol}%</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={45}
                  value={labVol}
                  onChange={(e) => setLabVol(Number(e.target.value))}
                  className="w-full accent-sigpink"
                />
                <div className="text-[11px] font-mono text-ballet/85">
                  VaR 95% (simulée) : <span className="text-sigpink font-bold">-{(labVol * 1.645 * 0.28).toFixed(1)}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('lab');
                  }}
                  className="w-full py-2 rounded-xl border border-champagne/50 text-champagne hover:bg-champagne/10 text-xs font-semibold transition"
                >
                  {lang === 'fr' ? 'Lancer Monte-Carlo complet' : 'Launch Full Monte-Carlo'}
                </button>
              </div>
            )}

            {activeSpace === 'gallery' && (
              <div className="space-y-2 pt-2 border-t border-sigpink/20">
                <p className="text-[11px] font-mono text-champagne flex items-center gap-1.5">
                  <FolderKanban className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Projets publiés (clic = étude de cas)' : 'Published Projects (click to open)'}
                </p>
                <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                  {publishedProjects.slice(0, 5).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProject(p.id);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg bg-midnight-900 border border-sigpink/20 hover:border-champagne text-xs text-ivory truncate"
                    >
                      ✦ {p.title[lang]}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] font-mono text-ballet flex items-center gap-1.5 pt-1">
                  <Award className="w-3.5 h-3.5 text-champagne" />
                  {publishedCertifications.length}{' '}
                  {lang === 'fr' ? 'certifications synchronisées' : 'synced certifications'}
                </p>
              </div>
            )}

            {activeSpace === 'boardroom' && (
              <div className="space-y-2 pt-2 border-t border-sigpink/20">
                {onOpenLive && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLive();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-r from-burgundy to-deeprose text-ivory text-xs font-semibold"
                  >
                    <Presentation className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Lancer Mode Soutenance Live Jury' : 'Launch Live Jury Presentation'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGame(3);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl border border-sigpink/35 text-ballet hover:text-ivory text-xs font-semibold"
                >
                  <Gamepad2 className="w-3.5 h-3.5 text-champagne" />
                  {lang === 'fr' ? 'Défi Décision Stratégique' : 'Strategic Decision Challenge'}
                </button>
              </div>
            )}

            {activeSpace === 'vault' && (
              <div className="space-y-2.5 pt-2 border-t border-sigpink/20">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-ballet">Fragments DR</span>
                  <span className="text-champagne font-bold">{fragments.length} / 4</span>
                </div>
                {vaultUnlocked ? (
                  <div
                    data-testid="vault-unlocked-badge"
                    className="p-3 rounded-xl border border-champagne/60 bg-burgundy/40 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-champagne">
                      <Unlock className="w-3.5 h-3.5" />
                      {lang === 'fr' ? 'Coffre Secret Déverrouillé !' : 'Secret Vault Unlocked!'}
                    </div>
                    <p className="text-ivory/90 text-[11px]">
                      {lang === 'fr'
                        ? 'Surface Actuarielle 3D activée dans la scène. Badge digital exclusif DR Pink Empire acquis.'
                        : '3D Actuarial Risk Surface activated in scene. Exclusive DR Pink Empire digital badge earned.'}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="tower-unlock-vault-btn"
                    onClick={handleUnlockVault}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-champagne to-sigpink text-midnight-950 text-xs font-bold"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {fragments.length >= 4
                      ? lang === 'fr'
                        ? 'Ouvrir le Coffre Champagne'
                        : 'Open Champagne Vault'
                      : lang === 'fr'
                      ? 'Déverrouiller le Coffre (Mode Jury)'
                      : 'Unlock Vault (Jury Override)'}
                  </button>
                )}
              </div>
            )}

            {activeSpace === 'rooftop' && (
              <div className="space-y-2 pt-2 border-t border-sigpink/20 text-xs">
                <div className="p-2.5 rounded-xl bg-midnight-900 border border-champagne/30 space-y-1">
                  <div className="font-semibold text-champagne flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Ambitions Authentiques' : 'Authentic Goals'}
                  </div>
                  <ul className="text-[11px] text-ivory/90 space-y-1 list-disc list-inside">
                    <li>Stage PFE 4 mois dès le 1er février 2027</li>
                    <li>Actuariat, Finance Quantitative &amp; Gestion des Risques</li>
                    <li>Poursuite en Master 2 (France) — Actuariat / Quant</li>
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDynamicCv();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-champagne text-midnight-950 font-semibold text-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    CV ATS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('contact');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-deeprose text-ivory font-semibold text-xs"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Contact
                  </button>
                </div>
              </div>
            )}

            {(activeSpace === 'lobby' || activeSpace === 'penthouse') && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-sigpink/20">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDynamicCv();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'CV Dynamique' : 'Dynamic CV'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGame(0);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-deeprose text-ivory text-xs font-semibold"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  5 Missions
                </button>
              </div>
            )}
          </div>

          {/* Transparent Architecture & License Note */}
          <div className="text-[10px] leading-relaxed text-ballet/70 border-t border-sigpink/15 pt-2.5 flex items-start gap-1.5">
            <Eye className="w-3.5 h-3.5 text-champagne shrink-0 mt-0.5" />
            <span>
              {lang === 'fr'
                ? 'Architecture PBR procédurale Three.js (marbre rose/ivoire & champagne générés en Canvas, 0 modèle externe sous licence tierce). Tour symbolisant les ambitions professionnelles de Douae Rahmani.'
                : 'Custom procedural PBR Three.js architecture (Canvas-generated marble & champagne textures, zero third-party copyrighted models). Symbolic representation of Douae Rahmani’s career ambitions.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwinOffice;
