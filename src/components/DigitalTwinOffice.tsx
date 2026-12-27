import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Award,
  BookOpen,
  Compass,
  CreditCard,
  FileText,
  Gamepad2,
  Grid,
  Lock,
  Monitor,
  Newspaper,
  Phone,
  Presentation,
  RotateCcw,
  Shield,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { trackEvent } from '../services/analytics';

export type OfficeStationId =
  | 'computer'
  | 'financial-screen'
  | 'bookshelf'
  | 'diplomas'
  | 'phone'
  | 'meeting-table'
  | 'safe'
  | 'smartboard'
  | 'journal'
  | 'business-card';

interface StationMeta {
  id: OfficeStationId;
  label: { fr: string; en: string };
  role: { fr: string; en: string };
  camPos: [number, number, number];
  lookAt: [number, number, number];
  floorPos: { x: number; y: number }; // percentage on 2D architectural floorplan
}

const STATIONS: StationMeta[] = [
  {
    id: 'computer',
    label: { fr: 'Ordinateur', en: 'Workstation' },
    role: { fr: 'Projets & études de cas', en: 'Projects & case studies' },
    camPos: [0.4, 2.2, 2.8],
    lookAt: [-0.2, 1.15, 0.2],
    floorPos: { x: 46, y: 50 },
  },
  {
    id: 'financial-screen',
    label: { fr: 'Écran Financier', en: 'Financial Display' },
    role: { fr: 'Dashboards & KPIs live', en: 'Live dashboards & KPIs' },
    camPos: [-1.2, 2.4, 2.0],
    lookAt: [-3.9, 2.0, -0.5],
    floorPos: { x: 14, y: 42 },
  },
  {
    id: 'bookshelf',
    label: { fr: 'Bibliothèque', en: 'Library' },
    role: { fr: 'Parcours académique', en: 'Academic timeline' },
    camPos: [1.8, 2.2, -1.0],
    lookAt: [3.9, 1.6, -2.5],
    floorPos: { x: 85, y: 24 },
  },
  {
    id: 'diplomas',
    label: { fr: 'Mur des Diplômes', en: 'Certifications Wall' },
    role: { fr: 'Certifications synchronisées', en: 'Synced certifications' },
    camPos: [-1.6, 2.2, -1.2],
    lookAt: [-1.6, 2.0, -4.3],
    floorPos: { x: 34, y: 12 },
  },
  {
    id: 'phone',
    label: { fr: 'Téléphone', en: 'Desk Phone' },
    role: { fr: 'Coordonnées professionnelles', en: 'Professional contact' },
    camPos: [1.6, 2.0, 2.4],
    lookAt: [0.9, 1.0, 0.3],
    floorPos: { x: 58, y: 53 },
  },
  {
    id: 'meeting-table',
    label: { fr: 'Table de Réunion', en: 'Meeting Table' },
    role: { fr: 'Décision stratégique', en: 'Strategic boardroom' },
    camPos: [1.5, 2.5, 3.8],
    lookAt: [3.0, 0.9, 1.8],
    floorPos: { x: 78, y: 70 },
  },
  {
    id: 'safe',
    label: { fr: 'Coffre-fort', en: 'Risk Vault' },
    role: { fr: 'Mission gestion des risques', en: 'Risk management mission' },
    camPos: [-1.8, 2.0, 2.5],
    lookAt: [-3.7, 0.85, 2.4],
    floorPos: { x: 16, y: 76 },
  },
  {
    id: 'smartboard',
    label: { fr: 'Tableau Interactif', en: 'Smartboard' },
    role: { fr: 'Univers de compétences', en: 'Skills universe' },
    camPos: [1.2, 2.3, -1.1],
    lookAt: [1.5, 2.0, -4.3],
    floorPos: { x: 64, y: 12 },
  },
  {
    id: 'journal',
    label: { fr: 'Journal Pro', en: 'Executive Journal' },
    role: { fr: 'Distinctions & actualités', en: 'Honors & news' },
    camPos: [-0.8, 2.0, 2.5],
    lookAt: [-1.1, 1.0, 0.45],
    floorPos: { x: 35, y: 56 },
  },
  {
    id: 'business-card',
    label: { fr: 'Carte de Visite', en: 'Business Card' },
    role: { fr: 'CV Dynamique & PDF', en: 'Dynamic CV & PDF' },
    camPos: [0.3, 1.9, 2.2],
    lookAt: [0.35, 0.95, 0.65],
    floorPos: { x: 52, y: 60 },
  },
];

interface DigitalTwinOfficeProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (projectId: string) => void;
  onOpenDynamicCv: () => void;
  onOpenGame: (missionIndex?: number) => void;
}

function createCanvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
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
}) => {
  const {
    data,
    publishedProjects,
    publishedCertifications,
    publishedSkills,
    publishedTimeline,
    publishedAchievements,
  } = usePortfolioStore();

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 720) return '2d';
    return '3d';
  });
  const [webglError, setWebglError] = useState<string | null>(null);
  const [activeStation, setActiveStation] = useState<OfficeStationId | null>('diplomas');
  const [hoveredStation, setHoveredStation] = useState<OfficeStationId | null>(null);
  const [tourIndex, setTourIndex] = useState<number>(0);

  const targetCamPosRef = useRef(new THREE.Vector3(0, 3.1, 5.8));
  const targetLookAtRef = useRef(new THREE.Vector3(0, 1.35, -0.5));
  const currentLookAtRef = useRef(new THREE.Vector3(0, 1.35, -0.5));
  const certCountRef = useRef(publishedCertifications.length);
  const certWallMeshRef = useRef<THREE.Mesh | null>(null);

  const focusStation = useCallback((id: OfficeStationId) => {
    setActiveStation(id);
    trackEvent('office_interaction', id);
    const meta = STATIONS.find((s) => s.id === id);
    if (meta) {
      targetCamPosRef.current.set(...meta.camPos);
      targetLookAtRef.current.set(...meta.lookAt);
    }
  }, []);

  const resetCamera = useCallback(() => {
    targetCamPosRef.current.set(0, 3.1, 5.8);
    targetLookAtRef.current.set(0, 1.35, -0.5);
  }, []);

  // Update 3D Certification Wall canvas texture live whenever publishedCertifications changes!
  useEffect(() => {
    certCountRef.current = publishedCertifications.length;
    const mesh = certWallMeshRef.current;
    if (!mesh) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    const nextTex = createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#FFF8F5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#C9A87C';
      ctx.lineWidth = 7;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#B76E79';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.fillStyle = '#79394D';
      ctx.font = 'bold 23px Georgia, serif';
      ctx.fillText('CERTIFICATIONS WALL (' + publishedCertifications.length + ')', 34, 58);
      ctx.fillStyle = '#30222B';
      ctx.font = '16px monospace';
      publishedCertifications.slice(0, 5).forEach((c, idx) => {
        ctx.fillText('✦ ' + c.title.fr.slice(0, 40), 34, 98 + idx * 30);
      });
    });
    if (mat.map) mat.map.dispose();
    mat.map = nextTex;
    mat.needsUpdate = true;
  }, [publishedCertifications]);

  // Build Three.js Executive Office Scene
  useEffect(() => {
    if (!open || viewMode !== '3d') return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError('WebGL indisponible — bascule automatique sur le plan architectural 2D.');
      setViewMode('2d');
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F7ECE8');
    scene.fog = new THREE.Fog('#F7ECE8', 13, 28);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 50);
    camera.position.copy(targetCamPosRef.current);
    camera.lookAt(currentLookAtRef.current);

    // Architectural Daylight Lighting (Soft Feminine Luxury FinTech Studio)
    const ambient = new THREE.AmbientLight('#FFF5F2', 0.92);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight('#FFF7EE', 1.45);
    sunLight.position.set(6, 7.5, 4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 20;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#F4DCE3', 0.55);
    rimLight.position.set(-5, 4, -3);
    scene.add(rimLight);

    const deskLamp = new THREE.PointLight('#FDE8D0', 1.0, 6);
    deskLamp.position.set(-0.9, 1.75, 0.2);
    scene.add(deskLamp);

    // Quiet Luxury Materials (Light Oak, Ivory Travertine, Champagne Gold, Dusty Rose Velvet)
    const floorMat = new THREE.MeshStandardMaterial({ color: '#E8D9CB', roughness: 0.52, metalness: 0.05 });
    const wallMat = new THREE.MeshStandardMaterial({ color: '#FAF2EE', roughness: 0.88, metalness: 0.02 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#EFE7DF', roughness: 0.42, metalness: 0.06 }); // Ivory travertine / light oak
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#C9A87C', roughness: 0.28, metalness: 0.78 }); // Champagne gold metal trims
    const brassMat = new THREE.MeshStandardMaterial({ color: '#B76E79', roughness: 0.26, metalness: 0.75 }); // Brushed rose-gold accents
    const velvetRoseMat = new THREE.MeshStandardMaterial({ color: '#D7A4B3', roughness: 0.82, metalness: 0.04 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFF8F5',
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      metalness: 0.08,
    });

    // Room Shell (Floor + Walls + Panoramic Skyline Window)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Woven ballet-cream luxury rug
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 3.4),
      new THREE.MeshStandardMaterial({ color: '#F3DFE5', roughness: 0.94 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.008, 0.4);
    rug.receiveShadow = true;
    scene.add(rug);

    // Back wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 0.2), wallMat);
    backWall.position.set(0, 2.1, -4.6);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 9.5), wallMat);
    leftWall.position.set(-5.1, 2.1, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Right panoramic window frame + subtle skyline silhouette outside
    const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.5), glassMat);
    windowGlass.rotation.y = -Math.PI / 2;
    windowGlass.position.set(5.0, 2.0, 0);
    scene.add(windowGlass);

    for (let i = -3; i <= 3; i++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.8, 0.08), darkMetalMat);
      mullion.position.set(5.0, 2.0, i * 1.3);
      scene.add(mullion);
    }

    // Soft sunlit architectural skyline silhouettes
    const skylineMat = new THREE.MeshBasicMaterial({ color: '#E8D5DB' });
    [
      { z: -3.2, h: 3.4, w: 1.0 },
      { z: -1.4, h: 4.8, w: 1.2 },
      { z: 0.6, h: 3.9, w: 0.9 },
      { z: 2.3, h: 5.2, w: 1.1 },
    ].forEach((b) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.8, b.h, b.w), skylineMat);
      tower.position.set(8.8, b.h / 2 - 0.3, b.z);
      scene.add(tower);
    });

    // Helper to register raycastable interactive stations
    const interactables: THREE.Object3D[] = [];
    const registerInteractive = (obj: THREE.Object3D, stationId: OfficeStationId) => {
      obj.userData.stationId = stationId;
      obj.traverse((child) => {
        child.userData.stationId = stationId;
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      interactables.push(obj);
      scene.add(obj);
    };

    // Executive Desk (Centerpiece)
    const deskGroup = new THREE.Group();
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 1.25), woodMat);
    deskTop.position.set(0, 0.82, 0.3);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);
    [-1.25, 1.25].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 1.1), darkMetalMat);
      leg.position.set(x, 0.41, 0.3);
      leg.castShadow = true;
      deskGroup.add(leg);
    });
    scene.add(deskGroup);

    // Dusty-rose velvet executive chair
    const chairGroup = new THREE.Group();
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.58), velvetRoseMat);
    chairSeat.position.set(0, 0.48, -0.52);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.68, 0.09), velvetRoseMat);
    chairBack.position.set(0, 0.84, -0.78);
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 12), darkMetalMat);
    chairStem.position.set(0, 0.24, -0.52);
    const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 16), darkMetalMat);
    chairBase.position.set(0, 0.03, -0.52);
    chairGroup.add(chairSeat, chairBack, chairStem, chairBase);
    scene.add(chairGroup);

    // Rose-gold & cream professional notebooks on desk
    const nb1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.36), velvetRoseMat);
    nb1.position.set(0.68, 0.885, 0.52);
    nb1.rotation.y = 0.14;
    const nb2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.34), new THREE.MeshStandardMaterial({ color: '#FFF8F5', roughness: 0.7 }));
    nb2.position.set(0.69, 0.918, 0.52);
    nb2.rotation.y = -0.08;
    scene.add(nb1, nb2);

    // Minimalist ivory ceramic vase with delicate blush & cream botanical stems
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 0.26, 16),
      new THREE.MeshStandardMaterial({ color: '#FFF8F5', roughness: 0.35 })
    );
    vase.position.set(-1.12, 1.0, 0.05);
    scene.add(vase);
    [
      { x: -1.14, y: 1.24, z: 0.04, c: '#F4DCE3' },
      { x: -1.09, y: 1.27, z: 0.08, c: '#FFF8F5' },
      { x: -1.12, y: 1.22, z: 0.01, c: '#DCA5B5' },
    ].forEach((b) => {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.65 })
      );
      bloom.position.set(b.x, b.y, b.z);
      scene.add(bloom);
    });

    // 1. Computer / Dual Monitors (station: computer)
    const compGroup = new THREE.Group();
    const monitorTex = createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#21161E';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#D8BA90';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('DOUAE RAHMANI · ANALYTICS', 24, 42);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, 185);
      [155, 162, 125, 134, 92, 104, 68].forEach((y, i) => ctx.lineTo(24 + (i + 1) * 65, y));
      ctx.stroke();
    });
    const monitorScreen = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.6, 0.04),
      new THREE.MeshStandardMaterial({ map: monitorTex, emissive: '#0c4a6e', emissiveIntensity: 0.35 })
    );
    monitorScreen.position.set(-0.15, 1.26, 0.12);
    const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.25, 0.12), darkMetalMat);
    monitorStand.position.set(-0.15, 0.94, 0.12);
    compGroup.add(monitorScreen, monitorStand);
    registerInteractive(compGroup, 'computer');

    // 2. Wall Financial Display (station: financial-screen)
    const finTex = createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#21161E';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#C9A87C';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#FFF8F5';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.fillText('FINANCIAL INTELLIGENCE DASHBOARD', 28, 46);
      const bars = [120, 155, 138, 182, 198, 175];
      bars.forEach((bh, i) => {
        ctx.fillStyle = i === 4 ? '#34D399' : i % 2 === 0 ? '#D9939E' : '#C9A87C';
        ctx.fillRect(42 + i * 72, 225 - bh * 0.72, 42, bh * 0.72);
      });
    });
    const finScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.35, 2.3),
      new THREE.MeshStandardMaterial({ map: finTex, emissive: '#0f2942', emissiveIntensity: 0.3 })
    );
    finScreen.position.set(-4.95, 2.05, -0.5);
    registerInteractive(finScreen, 'financial-screen');

    // 3. Bookshelf (station: bookshelf)
    const shelfGroup = new THREE.Group();
    const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.4, 1.6), woodMat);
    shelfFrame.position.set(4.55, 1.2, -2.5);
    shelfGroup.add(shelfFrame);
    const bookColors = ['#79394D', '#B76E79', '#C9A87C', '#30222B', '#DCA5B5'];
    for (let row = 0; row < 4; row++) {
      for (let b = 0; b < 5; b++) {
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.32, 0.14),
          new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length], roughness: 0.7 })
        );
        book.position.set(4.32, 0.45 + row * 0.52, -3.0 + b * 0.24);
        shelfGroup.add(book);
      }
    }
    registerInteractive(shelfGroup, 'bookshelf');

    // 4. Certifications Wall (station: diplomas) — dynamically updated from store!
    const certTex = createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#FFF8F5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#C9A87C';
      ctx.lineWidth = 7;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = '#B76E79';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.fillStyle = '#79394D';
      ctx.font = 'bold 23px Georgia, serif';
      ctx.fillText('CERTIFICATIONS WALL (' + certCountRef.current + ')', 34, 58);
      ctx.fillStyle = '#30222B';
      ctx.font = '16px monospace';
      publishedCertifications.slice(0, 5).forEach((c, idx) => {
        ctx.fillText('✦ ' + c.title.fr.slice(0, 40), 34, 98 + idx * 30);
      });
    });
    const certWall = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.35, 0.08),
      new THREE.MeshStandardMaterial({ map: certTex, roughness: 0.35 })
    );
    certWall.position.set(-1.6, 2.05, -4.45);
    certWallMeshRef.current = certWall;
    registerInteractive(certWall, 'diplomas');

    // 5. Desk Phone (station: phone)
    const phoneGroup = new THREE.Group();
    const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.22), darkMetalMat);
    phoneBase.position.set(0.95, 0.9, 0.35);
    const phoneHandset = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.24), brassMat);
    phoneHandset.position.set(0.95, 0.95, 0.35);
    phoneGroup.add(phoneBase, phoneHandset);
    registerInteractive(phoneGroup, 'phone');

    // 6. Meeting Table (station: meeting-table)
    const meetGroup = new THREE.Group();
    const meetTop = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.08, 32), woodMat);
    meetTop.position.set(3.0, 0.78, 1.8);
    const meetLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.76, 16), darkMetalMat);
    meetLeg.position.set(3.0, 0.38, 1.8);
    meetGroup.add(meetTop, meetLeg);
    registerInteractive(meetGroup, 'meeting-table');

    // 7. Steel Risk Vault (station: safe)
    const safeGroup = new THREE.Group();
    const safeBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.85), darkMetalMat);
    safeBody.position.set(-4.1, 0.58, 2.4);
    const safeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 20), brassMat);
    safeDial.rotation.z = Math.PI / 2;
    safeDial.position.set(-3.6, 0.65, 2.4);
    safeGroup.add(safeBody, safeDial);
    registerInteractive(safeGroup, 'safe');

    // 8. Interactive Smartboard (station: smartboard)
    const boardTex = createCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('SKILLS & ACTUARIAL MATRIX', 32, 52);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px monospace';
      ctx.fillText('Python · R · Excel · SPSS · Sage · SIMPL', 32, 102);
      ctx.fillText('Actuariat · Risk · Corporate · Quant', 32, 138);
    });
    const smartboard = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.35, 0.08),
      new THREE.MeshStandardMaterial({ map: boardTex, emissive: '#1e1b4b', emissiveIntensity: 0.25 })
    );
    smartboard.position.set(1.5, 2.05, -4.45);
    registerInteractive(smartboard, 'smartboard');

    // 9. Professional Journal (station: journal)
    const journal = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 0.42),
      new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.5 })
    );
    journal.position.set(-1.05, 0.89, 0.48);
    registerInteractive(journal, 'journal');

    // 10. Business Card Holder (station: business-card)
    const cardHolder = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.12), brassMat);
    cardHolder.position.set(0.38, 0.9, 0.65);
    registerInteractive(cardHolder, 'business-card');

    // Refined Stylized Executive Avatar Figure (Douae Rahmani silhouette in ivory blazer)
    const avatarGroup = new THREE.Group();
    const blazerMat = new THREE.MeshStandardMaterial({ color: '#e2dfd7', roughness: 0.65 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#d8a484', roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#171312', roughness: 0.55 });

    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.88, 16), trouserMat);
    legs.position.y = 0.44;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.56, 16), blazerMat);
    torso.position.y = 1.15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), skinMat);
    head.position.y = 1.58;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), hairMat);
    hair.position.set(0, 1.61, -0.02);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.46, 12), blazerMat);
    rightArm.position.set(0.23, 1.14, 0.06);
    rightArm.rotation.z = -0.25;
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.46, 12), blazerMat);
    leftArm.position.set(-0.23, 1.12, 0.02);
    leftArm.rotation.z = 0.18;
    avatarGroup.add(legs, torso, head, hair, rightArm, leftArm);
    avatarGroup.position.set(-1.65, 0, -1.1);
    avatarGroup.rotation.y = 0.45;
    scene.add(avatarGroup);

    // Raycaster + Pointer & Orbit Drag Controls
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let movedDuringDrag = false;
    const keysPressed = new Set<string>();

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      isDragging = true;
      movedDuringDrag = false;
      dragStart = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerMove = (ev: PointerEvent) => {
      updatePointer(ev);
      if (isDragging) {
        const dx = ev.clientX - dragStart.x;
        const dy = ev.clientY - dragStart.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movedDuringDrag = true;
        dragStart = { x: ev.clientX, y: ev.clientY };
        const offset = targetCamPosRef.current.clone().sub(targetLookAtRef.current);
        const angleY = -dx * 0.005;
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angleY);
        offset.y = THREE.MathUtils.clamp(offset.y + dy * 0.008, 0.7, 3.8);
        targetCamPosRef.current.copy(targetLookAtRef.current).add(offset);
        targetCamPosRef.current.x = THREE.MathUtils.clamp(targetCamPosRef.current.x, -4.4, 4.4);
        targetCamPosRef.current.z = THREE.MathUtils.clamp(targetCamPosRef.current.z, -3.9, 6.2);
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      const hitStation = hits.length > 0 ? (hits[0].object.userData.stationId as OfficeStationId | undefined) : undefined;
      setHoveredStation(hitStation || null);
      renderer.domElement.style.cursor = hitStation ? 'pointer' : 'grab';
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!movedDuringDrag) {
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, true);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.stationId as OfficeStationId | undefined;
          if (hitId) focusStation(hitId);
        }
      }
      isDragging = false;
    };

    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const dir = targetCamPosRef.current.clone().sub(targetLookAtRef.current);
      const nextLen = THREE.MathUtils.clamp(dir.length() + ev.deltaY * 0.003, 1.8, 7.5);
      dir.setLength(nextLen);
      targetCamPosRef.current.copy(targetLookAtRef.current).add(dir);
    };

    const onKeyDown = (ev: KeyboardEvent) => keysPressed.add(ev.key.toLowerCase());
    const onKeyUp = (ev: KeyboardEvent) => keysPressed.delete(ev.key.toLowerCase());

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth WASD room movement with wall collision bounds
      const moveSpeed = 0.06;
      if (keysPressed.has('w') || keysPressed.has('z') || keysPressed.has('arrowup')) targetCamPosRef.current.z -= moveSpeed;
      if (keysPressed.has('s') || keysPressed.has('arrowdown')) targetCamPosRef.current.z += moveSpeed;
      if (keysPressed.has('a') || keysPressed.has('q') || keysPressed.has('arrowleft')) targetCamPosRef.current.x -= moveSpeed;
      if (keysPressed.has('d') || keysPressed.has('arrowright')) targetCamPosRef.current.x += moveSpeed;
      targetCamPosRef.current.x = THREE.MathUtils.clamp(targetCamPosRef.current.x, -4.4, 4.4);
      targetCamPosRef.current.z = THREE.MathUtils.clamp(targetCamPosRef.current.z, -3.9, 6.2);

      camera.position.lerp(targetCamPosRef.current, 0.08);
      currentLookAtRef.current.lerp(targetLookAtRef.current, 0.08);
      camera.lookAt(currentLookAtRef.current);

      // Natural subtle idle & welcome gesture animation on executive avatar
      avatarGroup.position.y = Math.sin(t * 1.6) * 0.015;
      rightArm.rotation.x = Math.sin(t * 1.3) * 0.14 - 0.18;
      avatarGroup.rotation.y = 0.45 + Math.sin(t * 0.5) * 0.12;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      certWallMeshRef.current = null;
      renderer.dispose();
    };
  }, [open, viewMode, focusStation, publishedCertifications]);

  const activeMeta = useMemo(() => STATIONS.find((s) => s.id === activeStation) || STATIONS[0], [activeStation]);

  if (!open) return null;

  const handleNextTour = () => {
    const nextIdx = (tourIndex + 1) % STATIONS.length;
    setTourIndex(nextIdx);
    focusStation(STATIONS[nextIdx].id);
  };

  return (
    <div
      className="fixed inset-0 z-[94] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="DOUAE DIGITAL TWIN — Virtual Professional Office"
      data-testid="digital-twin-office-modal"
    >
      <div className="w-full max-w-7xl h-[92vh] rounded-2xl border border-slate-700/70 bg-slate-950 text-slate-100 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-4 sm:px-6 py-3 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                DOUAE DIGITAL TWIN
              </span>
              <h2 className="font-display font-bold text-sm sm:text-base text-white">
                Virtual Professional Office — Inside My World
              </h2>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'fr'
                ? 'Cliquez sur les 10 objets interactifs · Glisser pour tourner · Molette pour zoomer · WASD pour marcher'
                : 'Click any of the 10 interactive stations · Drag to orbit · Scroll to zoom · WASD to walk'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleNextTour}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
            >
              <Compass className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Visite guidée' : 'Guided Tour'}
            </button>
            <button
              type="button"
              data-testid="office-toggle-view-btn"
              onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:border-cyan-400/50 text-xs text-slate-200 transition"
            >
              <Grid className="w-3.5 h-3.5 text-cyan-300" />
              {viewMode === '3d' ? 'Plan 2D' : 'Scène 3D'}
            </button>
            <button
              type="button"
              onClick={resetCamera}
              className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
              title="Réinitialiser la caméra"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le bureau virtuel"
              className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace: 3D Scene or 2D Floorplan + Live Data Inspector */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Viewport */}
          <div className="relative flex-1 min-h-[300px] bg-slate-950 overflow-hidden">
            {viewMode === '3d' ? (
              <div ref={mountRef} className="w-full h-full" data-testid="office-3d-viewport" />
            ) : (
              <div
                className="w-full h-full p-4 sm:p-6 flex flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-auto"
                data-testid="office-2d-floorplan"
              >
                {webglError && (
                  <p className="text-xs text-amber-300 mb-2">{webglError}</p>
                )}
                <div className="relative w-full max-w-2xl mx-auto aspect-[16/10] rounded-2xl border border-slate-700/80 bg-slate-900/90 shadow-inner">
                  {/* Architectural grid lines */}
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                      backgroundSize: '40px 40px',
                    }}
                  />
                  <span className="absolute top-2 left-3 text-[10px] font-mono uppercase text-slate-500">
                    Plan Architectural 2D — Bureau Virtuel DR
                  </span>
                  {STATIONS.map((st) => {
                    const isActive = activeStation === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => focusStation(st.id)}
                        style={{ left: st.floorPos.x + '%', top: st.floorPos.y + '%' }}
                        className={
                          'absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition shadow-lg ' +
                          (isActive
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300 scale-105 z-10 font-semibold'
                            : 'bg-slate-950/90 text-slate-200 border-slate-700 hover:border-cyan-400/60')
                        }
                      >
                        {st.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Hover Tooltip */}
            {hoveredStation && viewMode === '3d' && (
              <div className="pointer-events-none absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-xs text-cyan-200 shadow-lg">
                {STATIONS.find((s) => s.id === hoveredStation)?.label[lang]} —{' '}
                <span className="text-slate-400">
                  {STATIONS.find((s) => s.id === hoveredStation)?.role[lang]}
                </span>
              </div>
            )}

            {/* Quick Station Bar */}
            <div className="absolute bottom-3 left-3 right-3 flex gap-1.5 overflow-x-auto pb-1">
              {STATIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  data-testid={'office-station-btn-' + st.id}
                  onClick={() => focusStation(st.id)}
                  className={
                    'px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap border backdrop-blur-md transition ' +
                    (activeStation === st.id
                      ? 'bg-cyan-500/90 text-slate-950 border-cyan-300 font-semibold'
                      : 'bg-slate-950/80 text-slate-300 border-slate-700/80 hover:border-cyan-400/50')
                  }
                >
                  {st.label[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Right Live Inspector Panel (100% driven by usePortfolioStore) */}
          <aside className="lg:w-96 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900/85 p-4 sm:p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                  {lang === 'fr' ? 'Station active · Temps réel' : 'Active Station · Live Sync'}
                </p>
                <h3 className="font-display font-bold text-lg text-white">{activeMeta.label[lang]}</h3>
                <p className="text-xs text-slate-400">{activeMeta.role[lang]}</p>
              </div>
            </div>

            {activeStation === 'computer' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  {publishedProjects.length} {lang === 'fr' ? 'projets publiés synchronisés' : 'synced published projects'}
                </p>
                {publishedProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProject(p.id);
                    }}
                    className="w-full text-left rounded-xl border border-slate-800 bg-slate-950/70 hover:border-cyan-400/50 p-3 transition"
                  >
                    <p className="text-xs font-semibold text-white">{p.title[lang]}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{p.organization[lang]} · {p.period[lang]}</p>
                  </button>
                ))}
              </div>
            )}

            {activeStation === 'financial-screen' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <p className="text-[11px] text-slate-400">Projets</p>
                    <p className="font-display text-xl font-bold text-cyan-300">{publishedProjects.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <p className="text-[11px] text-slate-400">Certifications</p>
                    <p className="font-display text-xl font-bold text-emerald-300">{publishedCertifications.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <p className="text-[11px] text-slate-400">Compétences</p>
                    <p className="font-display text-xl font-bold text-indigo-300">{publishedSkills.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <p className="text-[11px] text-slate-400">Domaines</p>
                    <p className="font-display text-xl font-bold text-amber-300">{data.domains.length}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('dashboard');
                  }}
                  className="w-full py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <TrendingUp className="w-4 h-4" />
                  Ouvrir le Dashboard complet
                </button>
              </div>
            )}

            {activeStation === 'bookshelf' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  {lang === 'fr' ? 'Parcours académique & étapes clés' : 'Academic milestones'}
                </p>
                {publishedTimeline.slice(0, 6).map((step) => (
                  <div key={step.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-[10px] font-mono text-cyan-300">{step.period[lang]}</p>
                    <p className="text-xs font-semibold text-white mt-0.5">{step.title[lang]}</p>
                    <p className="text-[11px] text-slate-400">{step.organization[lang]}</p>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'diplomas' && (
              <div className="space-y-2.5" data-testid="office-diplomas-list">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  {publishedCertifications.length}{' '}
                  {lang === 'fr' ? 'certifications affichées sur le mur' : 'certifications displayed on wall'}
                </p>
                {publishedCertifications.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-xs font-semibold text-white">{c.title[lang]}</p>
                    <p className="text-[11px] text-cyan-300 mt-0.5">
                      {c.issuer} {c.date ? '· ' + c.date : ''}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">{c.summary[lang]}</p>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'phone' && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1.5">
                  <p className="text-slate-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-cyan-400" /> Coordonnées vérifiées
                  </p>
                  <p className="text-white font-medium">{data.profile.email}</p>
                  <p className="text-slate-300">{data.profile.location[lang]}</p>
                  <p className="text-emerald-300">{data.profile.availability[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('contact');
                  }}
                  className="w-full py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs"
                >
                  Ouvrir l’espace Contact
                </button>
              </div>
            )}

            {activeStation === 'meeting-table' && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed flex items-start gap-2">
                  <Users className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  Accédez à la salle de réunion virtuelle pour préparer une décision stratégique sous choc de marché (Mission 4 de « A Day With Douae »).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGame(3);
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Lancer Mission 4 — Strategic Decision
                </button>
              </div>
            )}

            {activeStation === 'safe' && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed flex items-start gap-2">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  Ouvrez le coffre-fort de contrôle interne pour lancer la mission « The Risk Investigator » (Mission 2).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGame(1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-4 h-4" />
                  Lancer Mission 2 — Risk Investigator
                </button>
              </div>
            )}

            {activeStation === 'smartboard' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Presentation className="w-4 h-4 text-indigo-400" />
                  {publishedSkills.length} compétences & {data.domains.length} domaines
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {publishedSkills.map((sk) => (
                    <span
                      key={sk.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200"
                    >
                      {sk.name[lang]}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeStation === 'journal' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4 text-cyan-400" />
                  Distinctions & actualités
                </p>
                {publishedAchievements.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <p className="text-[10px] font-mono text-amber-300">{a.date}</p>
                    <p className="text-xs font-semibold text-white mt-0.5">{a.title[lang]}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{a.summary[lang]}</p>
                  </div>
                ))}
              </div>
            )}

            {activeStation === 'business-card' && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-amber-500/30 bg-slate-950 p-4 space-y-1">
                  <p className="text-[10px] font-mono uppercase text-amber-300 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" /> Carte de Visite Exécutive
                  </p>
                  <p className="text-sm font-bold text-white">{data.profile.name}</p>
                  <p className="text-slate-300">{data.profile.role[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDynamicCv();
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  Ouvrir le CV Dynamique ATS
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwinOffice;
