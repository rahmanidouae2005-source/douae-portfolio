import * as THREE from 'three';
import {
  AMBIANCE_CONFIG,
  CINEMATIC_SPACES,
  CinematicSpaceId,
  ExperienceMode,
  RenderMode,
  StoryboardScene,
  TOWER_HOTSPOTS,
} from './cinematicConfig';
import { TowerAmbiance } from '../store/PortfolioStore';

export interface ProjectedHotspot {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface TowerSceneLiveData {
  projectsCount: number;
  certsCount: number;
  skillsCount: number;
  topProjectTitle: string;
  tickerText: string;
}

export interface TowerSceneCallbacks {
  onProjectHotspots: (items: ProjectedHotspot[]) => void;
  onWebGLFailed: () => void;
}

export interface TowerSceneController {
  setAmbiance: (ambiance: TowerAmbiance) => void;
  setMode: (mode: ExperienceMode) => void;
  setActiveSpace: (spaceId: CinematicSpaceId, instant?: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setVaultUnlocked: (unlocked: boolean) => void;
  setEntranceDoorsOpen: (open: boolean) => void;
  setElevatorDoorsOpen: (open: boolean) => void;
  setKeyboardEnabled: (enabled: boolean) => void;
  flyTo: (
    toPos: [number, number, number],
    toLook: [number, number, number],
    durationMs?: number,
    viaArc?: boolean
  ) => void;
  playIntroSequence: (onComplete: () => void) => void;
  setWatchState: (scene: StoryboardScene | null, localProgress: number, paused: boolean) => void;
  resetView: () => void;
  dispose: () => void;
}

export function detectWebGL(): boolean {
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

  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.strokeStyle = i % 3 === 0 ? goldColor : veinColor;
    ctx.globalAlpha = i % 3 === 0 ? 0.22 : 0.16;
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.1;
    let x = (i * 41) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 12; step++) {
      x += Math.sin(step * 0.9 + i) * 34;
      y += 46;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 1;
  for (let p = 0; p <= 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createScreenTexture(
  title: string,
  subtitle: string,
  metrics: { label: string; value: string; accent: string }[],
  ticker: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 420;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 768, 420);
  grad.addColorStop(0, '#291827');
  grad.addColorStop(0.55, '#4A1D35');
  grad.addColorStop(1, '#702343');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 420);

  ctx.strokeStyle = 'rgba(217, 183, 140, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 740, 392);

  ctx.fillStyle = '#D9B78C';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('DR — MY WORLD, YOUR EXPERIENCE · LIVE TELEMETRY', 36, 48);

  ctx.fillStyle = '#FFFAF7';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(title.slice(0, 34), 36, 92);

  ctx.fillStyle = '#F5C2D7';
  ctx.font = '18px sans-serif';
  ctx.fillText(subtitle.slice(0, 56), 36, 124);

  const cardW = 218;
  metrics.slice(0, 3).forEach((m, idx) => {
    const x = 36 + idx * (cardW + 18);
    ctx.fillStyle = 'rgba(255, 240, 245, 0.1)';
    ctx.fillRect(x, 152, cardW, 112);
    ctx.strokeStyle = 'rgba(232, 141, 178, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 152, cardW, 112);

    ctx.fillStyle = m.accent;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(m.value, x + 16, 206);

    ctx.fillStyle = '#FFFAF7';
    ctx.font = '13px monospace';
    ctx.fillText(m.label.slice(0, 20), x + 16, 240);
  });

  ctx.strokeStyle = '#E88DB2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const pts = [345, 330, 336, 316, 322, 304, 310, 294, 300, 286];
  pts.forEach((py, i) => {
    const px = 36 + i * 76;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  ctx.fillStyle = 'rgba(217, 183, 140, 0.2)';
  ctx.fillRect(36, 360, 696, 30);
  ctx.fillStyle = '#FFF0F5';
  ctx.font = '13px monospace';
  ctx.fillText(ticker.slice(0, 74), 48, 380);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createDrCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const rad = ctx.createRadialGradient(256, 256, 20, 256, 256, 230);
  rad.addColorStop(0, 'rgba(232, 141, 178, 0.55)');
  rad.addColorStop(0.65, 'rgba(112, 35, 67, 0.85)');
  rad.addColorStop(1, 'rgba(41, 24, 39, 0.96)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#D9B78C';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 194, 215, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 192, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFFAF7';
  ctx.font = 'italic bold 168px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DR', 256, 252);

  ctx.fillStyle = '#D9B78C';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PINK INTELLIGENCE EMPIRE', 256, 360);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createTowerScene(
  container: HTMLDivElement,
  initialAmbiance: TowerAmbiance,
  initialSpace: CinematicSpaceId,
  initialMode: ExperienceMode,
  quality: RenderMode,
  liveData: TowerSceneLiveData,
  callbacks: TowerSceneCallbacks
): TowerSceneController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: quality === 'high',
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onWebGLFailed();
    return null;
  }

  const width = container.clientWidth || 960;
  const height = container.clientHeight || 540;
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = quality === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  let currentAmbiance: TowerAmbiance = initialAmbiance;
  let currentSpace: CinematicSpaceId = initialSpace;
  let currentMode: ExperienceMode = initialMode;
  let reducedMotion = false;
  let vaultUnlocked = false;
  let entranceDoorsOpen = false;
  let elevatorDoorsOpen = false;
  let keyboardEnabled = false;

  const ambCfg = AMBIANCE_CONFIG[currentAmbiance];
  scene.background = new THREE.Color(ambCfg.bg);
  scene.fog = new THREE.FogExp2(ambCfg.fog, 0.0095);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 360);
  const startMeta = CINEMATIC_SPACES.find((s) => s.id === initialSpace) || CINEMATIC_SPACES[0];
  camera.position.set(...startMeta.cameraPos);
  const currentLook = new THREE.Vector3(...startMeta.lookAt);
  camera.lookAt(currentLook);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(ambCfg.hemiSky, ambCfg.hemiGround, ambCfg.hemiInt);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(ambCfg.sunColor, ambCfg.sunInt);
  sunLight.position.set(...ambCfg.sunPos);
  if (quality === 'high') {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
  }
  scene.add(sunLight);

  const accentPoint = new THREE.PointLight(ambCfg.accentLight, ambCfg.accentInt, 52);
  accentPoint.position.set(0, startMeta.elevation + 6, 4);
  scene.add(accentPoint);

  // Procedural PBR Materials
  const ivoryMarbleTex = createMarbleTexture('#FFFAF7', '#E88DB2', '#D9B78C');
  const pinkMarbleTex = createMarbleTexture('#FFF0F5', '#A7436B', '#D9B78C');
  const drCrestTex = createDrCrestTexture();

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
    roughness: 0.24,
    metalness: 0.88,
  });
  const burgundyMat = new THREE.MeshStandardMaterial({
    color: 0x702343,
    roughness: 0.34,
    metalness: 0.32,
  });
  const roseGlowMat = new THREE.MeshStandardMaterial({
    color: 0xe88db2,
    emissive: 0xe88db2,
    emissiveIntensity: 0.72,
    roughness: 0.2,
    metalness: 0.4,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff0f5,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.15,
  });
  const roseGlassDoorMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c2d7,
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    metalness: 0.25,
  });

  // Dynamic Live Screens from PortfolioStore
  const commandScreenTex = createScreenTexture(
    'FINANCIAL COMMAND CENTER',
    'Live KPIs · Risk Matrices · Portfolio Analytics',
    [
      { label: 'PUBLISHED PROJECTS', value: String(liveData.projectsCount), accent: '#E88DB2' },
      { label: 'CERTIFICATIONS', value: String(liveData.certsCount), accent: '#D9B78C' },
      { label: 'SKILLS MAPPED', value: String(liveData.skillsCount), accent: '#F5C2D7' },
    ],
    liveData.tickerText
  );
  const galleryScreenTex = createScreenTexture(
    'ACHIEVEMENT GALLERY',
    liveData.topProjectTitle,
    [
      { label: 'ASSUR’CARRIÈRE', value: '3e', accent: '#D9B78C' },
      { label: 'CASE STUDIES', value: String(liveData.projectsCount), accent: '#E88DB2' },
      { label: 'VERIFIED CERTS', value: String(liveData.certsCount), accent: '#F5C2D7' },
    ],
    liveData.tickerText
  );
  const lobbyScreenTex = createScreenTexture(
    'DR HEADQUARTERS',
    'The Pink Financial Tower · 8 Architectural Spaces',
    [
      { label: 'STAGE PFE 2027', value: '4 MOIS', accent: '#D9B78C' },
      { label: 'SPACES 3D', value: '8', accent: '#E88DB2' },
      { label: 'EMSI TANGER', value: '5AF', accent: '#F5C2D7' },
    ],
    liveData.tickerText
  );

  // ==========================================================
  // 1. EXTERIOR TOWER APPROACH & MONUMENTAL FACADE (z = +10..+46)
  // ==========================================================
  const exteriorGroup = new THREE.Group();

  // Grand Marble Plaza
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.5, 42), floorMat);
  plaza.position.set(0, -0.25, 29);
  plaza.receiveShadow = true;
  exteriorGroup.add(plaza);

  // Illuminated Rose-Gold Carpet Walkway leading to Entrance
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 30), pinkMarbleMat);
  walkway.position.set(0, 0.04, 27);
  exteriorGroup.add(walkway);

  [-2.95, 2.95].forEach((wx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 30), roseGlowMat);
    strip.position.set(wx, 0.06, 27);
    exteriorGroup.add(strip);
  });

  // Reflective Water Mirror Pools flanking the Plaza
  const poolMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c2d7,
    roughness: 0.06,
    metalness: 0.55,
    transparent: true,
    opacity: 0.78,
  });
  [-9.5, 9.5].forEach((px) => {
    const pool = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 18), poolMat);
    pool.position.set(px, 0.05, 26);
    exteriorGroup.add(pool);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 18.4), champagneMat);
    curb.position.set(px, 0.01, 26);
    exteriorGroup.add(curb);
  });

  // Monumental Tower Facade framing the Grand Entrance (at z = 14.5)
  const leftFacade = new THREE.Mesh(new THREE.BoxGeometry(11.5, 68, 1.4), pinkMarbleMat);
  leftFacade.position.set(-9.2, 34, 14.5);
  exteriorGroup.add(leftFacade);

  const rightFacade = new THREE.Mesh(new THREE.BoxGeometry(11.5, 68, 1.4), pinkMarbleMat);
  rightFacade.position.set(9.2, 34, 14.5);
  exteriorGroup.add(rightFacade);

  const upperFacade = new THREE.Mesh(new THREE.BoxGeometry(30, 60, 1.4), glassMat);
  upperFacade.position.set(0, 38, 14.5);
  exteriorGroup.add(upperFacade);

  // Horizontal Champagne Gold Architectural Fins & Rose-Gold Reflections
  for (let fy = 9; fy <= 64; fy += 5.5) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(30.4, 0.24, 1.85), champagneMat);
    fin.position.set(0, fy, 14.5);
    exteriorGroup.add(fin);
  }
  [-14.8, -9.8, -3.7, 3.7, 9.8, 14.8].forEach((fx) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.35, 68, 1.9), champagneMat);
    pilaster.position.set(fx, 34, 14.5);
    exteriorGroup.add(pilaster);
  });

  // Grand Architectural Entrance Canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.45, 5.2), champagneMat);
  canopy.position.set(0, 7.6, 16.8);
  exteriorGroup.add(canopy);
  const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.12, 4.4), roseGlowMat);
  canopyGlow.position.set(0, 7.34, 16.8);
  exteriorGroup.add(canopyGlow);

  // Illuminated Rotating Exterior DR Monogram Crest above the Canopy
  const exteriorCrestGroup = new THREE.Group();
  exteriorCrestGroup.position.set(0, 11.4, 15.8);
  const crestDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 48),
    new THREE.MeshBasicMaterial({ map: drCrestTex, transparent: true, side: THREE.DoubleSide })
  );
  exteriorCrestGroup.add(crestDisc);
  const crestRing = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.12, 16, 64), champagneMat);
  exteriorCrestGroup.add(crestRing);
  const crestAura = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.04, 12, 64), roseGlowMat);
  exteriorCrestGroup.add(crestAura);
  exteriorGroup.add(exteriorCrestGroup);

  // Twin Animated Sliding Rose-Gold Glass Entrance Doors (opening at x = -3.4..+3.4, z = 14.8)
  const leftDoorGroup = new THREE.Group();
  leftDoorGroup.position.set(-1.7, 3.6, 14.8);
  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 7.1, 0.16), roseGlassDoorMat);
  leftDoorGroup.add(leftGlass);
  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.2, 0.08), champagneMat);
  leftFrame.position.z = -0.05;
  leftDoorGroup.add(leftFrame);
  const leftHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 12), champagneMat);
  leftHandle.position.set(1.3, 0, 0.18);
  leftDoorGroup.add(leftHandle);
  exteriorGroup.add(leftDoorGroup);

  const rightDoorGroup = new THREE.Group();
  rightDoorGroup.position.set(1.7, 3.6, 14.8);
  const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 7.1, 0.16), roseGlassDoorMat);
  rightDoorGroup.add(rightGlass);
  const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.2, 0.08), champagneMat);
  rightFrame.position.z = -0.05;
  rightDoorGroup.add(rightFrame);
  const rightHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 12), champagneMat);
  rightHandle.position.set(-1.3, 0, 0.18);
  rightDoorGroup.add(rightHandle);
  exteriorGroup.add(rightDoorGroup);

  // Exterior Uplights
  const extLight = new THREE.PointLight(0xf5c2d7, 2.2, 42);
  extLight.position.set(0, 10, 22);
  exteriorGroup.add(extLight);

  scene.add(exteriorGroup);

  // ==========================================================
  // 2. PANORAMIC CITY SKYLINE
  // ==========================================================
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
    const radius = 52 + (i % 4) * 11;
    const h = 55 + ((i * 37) % 110);
    const w = 4.0 + (i % 3) * 2.0;
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), cityMat);
    bMesh.position.set(Math.cos(angle) * radius, h / 2 - 15, Math.sin(angle) * radius);
    cityGroup.add(bMesh);
  }
  scene.add(cityGroup);

  // ==========================================================
  // 3. PANORAMIC GLASS ELEVATOR SHAFT & ANIMATED CAR/DOORS
  // ==========================================================
  const elevatorShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 142, 20, 1, true), glassMat);
  elevatorShaft.position.set(-8.8, 67, -6.2);
  scene.add(elevatorShaft);

  const elevatorCarGroup = new THREE.Group();
  elevatorCarGroup.position.set(-8.8, startMeta.elevation + 1.8, -6.2);
  const carFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.25, 20), champagneMat);
  carFloor.position.y = -1.5;
  elevatorCarGroup.add(carFloor);
  const carTop = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.25, 20), champagneMat);
  carTop.position.y = 1.5;
  elevatorCarGroup.add(carTop);
  const carGlowRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.06, 12, 32), roseGlowMat);
  carGlowRing.rotation.x = Math.PI / 2;
  carGlowRing.position.y = 1.35;
  elevatorCarGroup.add(carGlowRing);
  const elevDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.7, 0.1), roseGlassDoorMat);
  elevDoorL.position.set(-0.46, 0, 1.35);
  elevatorCarGroup.add(elevDoorL);
  const elevDoorR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.7, 0.1), roseGlassDoorMat);
  elevDoorR.position.set(0.46, 0, 1.35);
  elevatorCarGroup.add(elevDoorR);
  scene.add(elevatorCarGroup);

  // ==========================================================
  // 4. ALL 8 INTERIOR ARCHITECTURAL SPACES
  // ==========================================================
  let neuralGroup: THREE.Group | null = null;
  let vaultDoorGroup: THREE.Group | null = null;
  let vaultSurfaceMesh: THREE.Mesh | null = null;
  let lobbyCrestGroup: THREE.Group | null = null;

  CINEMATIC_SPACES.filter((s) => s.id !== 'exterior').forEach((sp) => {
    const y = sp.elevation;
    const g = new THREE.Group();
    g.position.set(0, y, 0);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.45, 18), floorMat);
    floor.position.set(0, -0.22, 0);
    floor.receiveShadow = true;
    g.add(floor);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.14, 18.2), champagneMat);
    trim.position.set(0, -0.02, 0);
    g.add(trim);

    if (sp.id !== 'rooftop') {
      const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(20, 7.6), glassMat);
      backGlass.position.set(0, 3.8, -8.9);
      g.add(backGlass);
      [-9.4, -4.5, 4.5, 9.4].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 7.8, 16), champagneMat);
        col.position.set(cx, 3.9, -8.6);
        g.add(col);
      });
    } else {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.15, 0.12), glassMat);
      rail.position.set(0, 0.6, -8.6);
      g.add(rail);
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.08, 0.18), champagneMat);
      railTop.position.set(0, 1.2, -8.6);
      g.add(railTop);
    }

    if (sp.id === 'lobby') {
      const desk = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 1.15, 32, 1, false, 0, Math.PI), pinkMarbleMat);
      desk.position.set(0, 0.58, -1.5);
      desk.rotation.y = Math.PI;
      g.add(desk);

      const deskTop = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.08, 12, 32, Math.PI), champagneMat);
      deskTop.position.set(0, 1.18, -1.5);
      deskTop.rotation.x = Math.PI / 2;
      g.add(deskTop);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(6.8, 3.7),
        new THREE.MeshBasicMaterial({ map: lobbyScreenTex })
      );
      screen.position.set(0, 3.4, -6.4);
      g.add(screen);

      lobbyCrestGroup = new THREE.Group();
      lobbyCrestGroup.position.set(0, 5.9, -1.5);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 16, 48), champagneMat);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.05, 16, 48), roseGlowMat);
      ring2.rotation.y = Math.PI / 3;
      lobbyCrestGroup.add(ring1, ring2);
      g.add(lobbyCrestGroup);

      for (let st = 0; st < 8; st++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.65), pinkMarbleMat);
        step.position.set(6.8, 0.35 + st * 0.42, -5.5 + st * 0.58);
        g.add(step);
      }
    }

    if (sp.id === 'command') {
      const wall = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 8.5, 4.4, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56),
        new THREE.MeshBasicMaterial({ map: commandScreenTex, side: THREE.DoubleSide })
      );
      wall.position.set(0, 3.0, 2.2);
      g.add(wall);

      [-3.4, 0, 3.4].forEach((tx) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 1.15), burgundyMat);
        pod.position.set(tx, 0.5, 1.2);
        g.add(pod);
        const podEdge = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.07, 1.2), champagneMat);
        podEdge.position.set(tx, 1.02, 1.2);
        g.add(podEdge);
      });
    }

    if (sp.id === 'datalab') {
      neuralGroup = new THREE.Group();
      neuralGroup.position.set(0, 2.6, -1.5);
      const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const coords: [number, number, number][] = [
        [0, 0, 0],
        [-1.8, 0.9, 0.6],
        [1.8, 0.7, -0.5],
        [-1.2, -0.9, -0.8],
        [1.4, -0.8, 0.9],
        [0, 1.4, -0.2],
        [0, -1.3, 0.3],
      ];
      coords.forEach((pos, idx) => {
        const node = new THREE.Mesh(nodeGeo, idx === 0 ? champagneMat : roseGlowMat);
        node.position.set(...pos);
        neuralGroup!.add(node);
      });
      const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.04, 12, 64), champagneMat);
      orbitRing.rotation.x = Math.PI / 3;
      neuralGroup.add(orbitRing);
      g.add(neuralGroup);

      [-4.6, 4.6].forEach((gx) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 0.08), glassMat);
        panel.position.set(gx, 2.0, -2.0);
        panel.rotation.y = gx < 0 ? 0.32 : -0.32;
        g.add(panel);
      });
    }

    if (sp.id === 'gallery') {
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, 3.8),
        new THREE.MeshBasicMaterial({ map: galleryScreenTex })
      );
      screen.position.set(0, 3.5, -6.2);
      g.add(screen);

      [-4.5, 0, 4.5].forEach((px, idx) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.5), pinkMarbleMat);
        ped.position.set(px, 0.68, -1.5);
        g.add(ped);
        const trophy = new THREE.Mesh(
          idx === 1 ? new THREE.OctahedronGeometry(0.45) : new THREE.TorusKnotGeometry(0.32, 0.09, 48, 12),
          champagneMat
        );
        trophy.position.set(px, 1.85, -1.5);
        g.add(trophy);
      });
    }

    if (sp.id === 'boardroom') {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.6, 0.24, 36), burgundyMat);
      table.scale.set(1.3, 1, 0.62);
      table.position.set(0, 0.95, -0.5);
      g.add(table);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 0.85, 24), champagneMat);
      base.position.set(0, 0.43, -0.5);
      g.add(base);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 3.6),
        new THREE.MeshBasicMaterial({ map: commandScreenTex })
      );
      screen.position.set(0, 3.2, -6.3);
      g.add(screen);
    }

    if (sp.id === 'vault') {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.8, 0.7), burgundyMat);
      frame.position.set(0, 2.9, -5.2);
      g.add(frame);

      // Pivoting vault door group (hinged at x = -2.2)
      vaultDoorGroup = new THREE.Group();
      vaultDoorGroup.position.set(-2.2, 3.0, -4.7);

      const doorPivotContent = new THREE.Group();
      doorPivotContent.position.set(2.2, 0, 0);

      vaultSurfaceMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(2.25, 2.25, 0.45, 36),
        champagneMat
      );
      vaultSurfaceMesh.rotation.x = Math.PI / 2;
      doorPivotContent.add(vaultSurfaceMesh);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 16, 40), roseGlowMat);
      ring.position.z = 0.28;
      doorPivotContent.add(ring);

      const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), champagneMat);
      spoke1.position.z = 0.34;
      const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.12), champagneMat);
      spoke2.position.z = 0.34;
      doorPivotContent.add(spoke1, spoke2);

      vaultDoorGroup.add(doorPivotContent);
      g.add(vaultDoorGroup);

      // Glowing champagne interior reveal behind vault door
      const treasureCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 1), roseGlowMat);
      treasureCore.position.set(0, 2.9, -6.2);
      g.add(treasureCore);
    }

    if (sp.id === 'penthouse') {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 2.1), pinkMarbleMat);
      desk.position.set(0, 0.48, -0.8);
      g.add(desk);
      const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.08, 2.16), champagneMat);
      deskTrim.position.set(0, 0.98, -0.8);
      g.add(deskTrim);

      [-1.7, 0, 1.7].forEach((mx) => {
        const mon = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.92, 0.08),
          new THREE.MeshBasicMaterial({ map: mx === 0 ? lobbyScreenTex : commandScreenTex })
        );
        mon.position.set(mx, 1.65, -0.8 + Math.abs(mx) * 0.15);
        mon.rotation.y = mx * -0.22;
        g.add(mon);
      });

      const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.5, 0.4), pinkMarbleMat);
      pier.position.set(0, 3.25, -6.5);
      g.add(pier);
      const crest = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 16, 40), champagneMat);
      crest.position.set(0, 4.3, -6.2);
      g.add(crest);
    }

    if (sp.id === 'rooftop') {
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

  // ==========================================================
  // 5. 3D GLOWING ROSE-GOLD HOTSPOT BEACONS
  // ==========================================================
  const beaconMeshes: { id: string; spaceId: CinematicSpaceId; group: THREE.Group; baseY: number }[] = [];
  const beaconRingGeo = new THREE.TorusGeometry(0.38, 0.045, 12, 32);
  const beaconGemGeo = new THREE.OctahedronGeometry(0.22, 0);

  TOWER_HOTSPOTS.forEach((hs) => {
    const grp = new THREE.Group();
    grp.position.set(...hs.position);

    const ring = new THREE.Mesh(beaconRingGeo, champagneMat);
    ring.rotation.x = Math.PI / 2;
    const gem = new THREE.Mesh(beaconGemGeo, roseGlowMat);
    gem.position.y = 0.25;

    grp.add(ring, gem);
    scene.add(grp);
    beaconMeshes.push({ id: hs.id, spaceId: hs.spaceId, group: grp, baseY: hs.position[1] });
  });

  // ==========================================================
  // 6. CATMULL-ROM CINEMATIC CAMERA ENGINE
  // ==========================================================
  interface CameraFlight {
    posCurve: THREE.CatmullRomCurve3;
    lookCurve: THREE.CatmullRomCurve3;
    startTime: number;
    durationMs: number;
    onDone?: () => void;
  }

  let activeFlight: CameraFlight | null = null;
  const targetRestPos = new THREE.Vector3(...startMeta.cameraPos);
  const targetRestLook = new THREE.Vector3(...startMeta.lookAt);

  // Watch mode state
  let watchScene: StoryboardScene | null = null;
  let watchLocalProgress = 0;
  let watchPaused = false;

  // Drag look state (mouse + touch)
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  const dragOffset = { yaw: 0, pitch: 0 };
  const keysPressed: Record<string, boolean> = {};
  const userMoveOffset = { x: 0, z: 0 };

  const onPointerDown = (e: PointerEvent) => {
    if (currentMode === 'watch' || currentMode === 'intro') return;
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
    dragOffset.yaw = Math.max(-0.9, Math.min(0.9, dragOffset.yaw - dx * 0.0042));
    dragOffset.pitch = Math.max(-0.35, Math.min(0.35, dragOffset.pitch - dy * 0.0032));
  };
  const onPointerUp = () => {
    dragging = false;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!keyboardEnabled) return;
    keysPressed[e.key.toLowerCase()] = true;
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keysPressed[e.key.toLowerCase()] = false;
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const onResize = () => {
    const w = container.clientWidth || 960;
    const h = container.clientHeight || 540;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const startFlight = (
    toPos: [number, number, number],
    toLook: [number, number, number],
    durationMs = 1250,
    viaArc = true,
    onDone?: () => void
  ) => {
    const fromP = camera.position.clone();
    const toP = new THREE.Vector3(...toPos);
    const fromL = currentLook.clone();
    const toL = new THREE.Vector3(...toLook);

    targetRestPos.copy(toP);
    targetRestLook.copy(toL);
    dragOffset.yaw = 0;
    dragOffset.pitch = 0;
    userMoveOffset.x = 0;
    userMoveOffset.z = 0;

    if (reducedMotion || durationMs <= 0) {
      camera.position.copy(toP);
      currentLook.copy(toL);
      camera.lookAt(currentLook);
      activeFlight = null;
      onDone?.();
      return;
    }

    const midP = fromP.clone().lerp(toP, 0.5);
    if (viaArc) {
      midP.y += Math.min(2.2, fromP.distanceTo(toP) * 0.08);
      midP.x += (toP.x - fromP.x) * 0.12;
    }
    const midL = fromL.clone().lerp(toL, 0.5);

    activeFlight = {
      posCurve: new THREE.CatmullRomCurve3([fromP, midP, toP]),
      lookCurve: new THREE.CatmullRomCurve3([fromL, midL, toL]),
      startTime: performance.now(),
      durationMs,
      onDone,
    };
  };

  // Animation loop
  let rafId = 0;
  let lastProjectionTime = 0;
  let doorSlideAmount = 0;
  let elevDoorSlideAmount = 0;
  let vaultOpenAngle = 0;
  const projVec = new THREE.Vector3();

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const t = now * 0.001;

    // 1. Update Ambiance smoothly
    const amb = AMBIANCE_CONFIG[currentAmbiance];
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(new THREE.Color(amb.bg), 0.05);
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(new THREE.Color(amb.fog), 0.05);
    }
    hemiLight.intensity += (amb.hemiInt - hemiLight.intensity) * 0.05;
    sunLight.intensity += (amb.sunInt - sunLight.intensity) * 0.05;
    accentPoint.intensity += (amb.accentInt - accentPoint.intensity) * 0.05;
    cityMat.emissive.lerp(new THREE.Color(amb.cityGlow), 0.05);
    cityMat.emissiveIntensity += (amb.cityGlowInt - cityMat.emissiveIntensity) * 0.05;

    // 2. Architectural Animations
    if (exteriorCrestGroup) {
      exteriorCrestGroup.rotation.y = Math.sin(t * 0.55) * 0.28;
    }
    if (lobbyCrestGroup) {
      lobbyCrestGroup.rotation.y = t * 0.55;
    }
    if (neuralGroup) {
      neuralGroup.rotation.y = t * 0.42;
      neuralGroup.position.y = 2.6 + Math.sin(t * 1.4) * 0.14;
    }

    // Entrance sliding rose-gold glass doors
    const wantEntranceOpen =
      entranceDoorsOpen || (currentMode === 'watch' && Boolean(watchScene?.openEntranceDoors));
    const targetDoorSlide = wantEntranceOpen ? 2.65 : 0;
    doorSlideAmount += (targetDoorSlide - doorSlideAmount) * 0.08;
    leftDoorGroup.position.x = -1.7 - doorSlideAmount;
    rightDoorGroup.position.x = 1.7 + doorSlideAmount;

    // Elevator doors & car elevation
    const spMeta = CINEMATIC_SPACES.find((s) => s.id === currentSpace) || CINEMATIC_SPACES[0];
    const targetElevY =
      currentMode === 'watch' && watchScene?.elevatorTargetY !== undefined
        ? watchScene.elevatorTargetY
        : spMeta.elevation + 1.8;
    elevatorCarGroup.position.y += (targetElevY - elevatorCarGroup.position.y) * 0.06;

    const wantElevOpen =
      elevatorDoorsOpen || (currentMode === 'watch' && Boolean(watchScene?.openElevatorDoors));
    const targetElevSlide = wantElevOpen ? 0.62 : 0;
    elevDoorSlideAmount += (targetElevSlide - elevDoorSlideAmount) * 0.09;
    elevDoorL.position.x = -0.46 - elevDoorSlideAmount;
    elevDoorR.position.x = 0.46 + elevDoorSlideAmount;

    // Vault door pivot animation
    const targetVaultAngle = vaultUnlocked ? -Math.PI * 0.58 : 0;
    vaultOpenAngle += (targetVaultAngle - vaultOpenAngle) * 0.06;
    if (vaultDoorGroup) {
      vaultDoorGroup.rotation.y = vaultOpenAngle;
    }
    if (vaultSurfaceMesh) {
      vaultSurfaceMesh.rotation.z = vaultUnlocked ? t * 0.6 : t * 0.18;
    }

    // 3. Camera Motion by Mode
    if (currentMode === 'intro' && !activeFlight) {
      // Slow sweeping cinematic approach toward Exterior Tower
      const swayX = reducedMotion ? 0 : Math.sin(t * 0.25) * 4.2;
      const swayY = reducedMotion ? 6.2 : 6.2 + Math.sin(t * 0.35) * 0.6;
      const approachZ = reducedMotion ? 35 : 37 - Math.sin(t * 0.18) * 3.5;
      camera.position.lerp(new THREE.Vector3(swayX, swayY, approachZ), 0.04);
      currentLook.lerp(new THREE.Vector3(0, 7.6, 14.8), 0.05);
      camera.lookAt(currentLook);
    } else if (currentMode === 'watch' && watchScene) {
      const eased = easeInOutCubic(Math.max(0, Math.min(1, watchLocalProgress)));
      const pStart = new THREE.Vector3(...watchScene.cameraStart);
      const pEnd = new THREE.Vector3(...watchScene.cameraEnd);
      const lStart = new THREE.Vector3(...watchScene.lookStart);
      const lEnd = new THREE.Vector3(...watchScene.lookEnd);

      const desiredP = pStart.lerp(pEnd, eased);
      const desiredL = lStart.lerp(lEnd, eased);
      if (!reducedMotion && !watchPaused) {
        desiredP.y += Math.sin(t * 0.9) * 0.08;
      }
      camera.position.lerp(desiredP, 0.14);
      currentLook.lerp(desiredL, 0.14);
      camera.lookAt(currentLook);
    } else if (activeFlight) {
      const elapsed = now - activeFlight.startTime;
      const rawT = Math.max(0, Math.min(1, elapsed / Math.max(1, activeFlight.durationMs)));
      const eased = Math.max(0, Math.min(1, easeInOutCubic(rawT)));
      camera.position.copy(activeFlight.posCurve.getPoint(eased));
      currentLook.copy(activeFlight.lookCurve.getPoint(eased));
      camera.lookAt(currentLook);
      if (rawT >= 1) {
        const cb = activeFlight.onDone;
        activeFlight = null;
        cb?.();
      }
    } else {
      // Optional advanced keyboard movement (only when explicitly enabled)
      if (keyboardEnabled) {
        const spd = 0.14;
        if (keysPressed['w'] || keysPressed['z'] || keysPressed['arrowup']) userMoveOffset.z -= spd;
        if (keysPressed['s'] || keysPressed['arrowdown']) userMoveOffset.z += spd;
        if (keysPressed['a'] || keysPressed['q'] || keysPressed['arrowleft']) userMoveOffset.x -= spd;
        if (keysPressed['d'] || keysPressed['arrowright']) userMoveOffset.x += spd;
        userMoveOffset.x = Math.max(-5.5, Math.min(5.5, userMoveOffset.x));
        userMoveOffset.z = Math.max(-4.5, Math.min(4.5, userMoveOffset.z));
      }

      const driftX = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.14;
      const driftY = reducedMotion ? 0 : Math.cos(t * 0.55) * 0.07;

      const desiredPos = new THREE.Vector3(
        targetRestPos.x + userMoveOffset.x + driftX,
        targetRestPos.y + driftY,
        targetRestPos.z + userMoveOffset.z
      );
      camera.position.lerp(desiredPos, 0.08);

      const desiredLook = new THREE.Vector3(
        targetRestLook.x + Math.sin(dragOffset.yaw) * 6.5,
        targetRestLook.y + dragOffset.pitch * 3.8,
        targetRestLook.z
      );
      currentLook.lerp(desiredLook, 0.1);
      camera.lookAt(currentLook);
    }

    accentPoint.position.y += (camera.position.y + 3 - accentPoint.position.y) * 0.08;

    // 4. Animate Hotspots & Project 2D Screen Pins (throttled ~30fps for smooth React updates)
    const showHotspots = currentMode === 'play';
    beaconMeshes.forEach((b) => {
      const isHere = showHotspots && b.spaceId === currentSpace;
      b.group.visible = isHere;
      if (isHere) {
        b.group.rotation.y = t * 1.6;
        b.group.position.y = b.baseY + Math.sin(t * 2.6 + b.baseY) * 0.12;
      }
    });

    if (showHotspots && now - lastProjectionTime > 48) {
      lastProjectionTime = now;
      const rectW = renderer.domElement.clientWidth || width;
      const rectH = renderer.domElement.clientHeight || height;
      const projected: ProjectedHotspot[] = [];

      for (const hs of TOWER_HOTSPOTS) {
        if (hs.spaceId !== currentSpace) continue;
        projVec.set(...hs.position);
        projVec.project(camera);
        const visible = projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1.05 && projVec.y < 1.05;
        projected.push({
          id: hs.id,
          x: (projVec.x * 0.5 + 0.5) * rectW,
          y: (-projVec.y * 0.5 + 0.5) * rectH,
          visible,
        });
      }
      callbacks.onProjectHotspots(projected);
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    setAmbiance(amb) {
      currentAmbiance = amb;
    },
    setMode(mode) {
      currentMode = mode;
      if (mode !== 'play') {
        callbacks.onProjectHotspots([]);
      }
    },
    setActiveSpace(spaceId, instant = false) {
      currentSpace = spaceId;
      const meta = CINEMATIC_SPACES.find((s) => s.id === spaceId) || CINEMATIC_SPACES[0];
      startFlight(meta.cameraPos, meta.lookAt, instant ? 0 : 1200, true);
    },
    setReducedMotion(reduced) {
      reducedMotion = reduced;
    },
    setVaultUnlocked(unlocked) {
      vaultUnlocked = unlocked;
    },
    setEntranceDoorsOpen(open) {
      entranceDoorsOpen = open;
    },
    setElevatorDoorsOpen(open) {
      elevatorDoorsOpen = open;
    },
    setKeyboardEnabled(enabled) {
      keyboardEnabled = enabled;
    },
    flyTo(toPos, toLook, durationMs = 1100, viaArc = true) {
      startFlight(toPos, toLook, durationMs, viaArc);
    },
    playIntroSequence(onComplete) {
      entranceDoorsOpen = true;
      currentSpace = 'lobby';
      const lobbyMeta = CINEMATIC_SPACES.find((s) => s.id === 'lobby')!;
      if (reducedMotion) {
        camera.position.set(...lobbyMeta.cameraPos);
        currentLook.set(...lobbyMeta.lookAt);
        targetRestPos.set(...lobbyMeta.cameraPos);
        targetRestLook.set(...lobbyMeta.lookAt);
        onComplete();
        return;
      }
      // Two-stage Catmull-Rom glide: Plaza -> Through Sliding Doors -> Grand Lobby
      const p0 = camera.position.clone();
      const p1 = new THREE.Vector3(0, 3.6, 19.5);
      const p2 = new THREE.Vector3(0, 3.3, 13.8);
      const p3 = new THREE.Vector3(...lobbyMeta.cameraPos);
      const l0 = currentLook.clone();
      const l1 = new THREE.Vector3(0, 3.2, 8.0);
      const l2 = new THREE.Vector3(...lobbyMeta.lookAt);

      targetRestPos.copy(p3);
      targetRestLook.copy(l2);
      activeFlight = {
        posCurve: new THREE.CatmullRomCurve3([p0, p1, p2, p3]),
        lookCurve: new THREE.CatmullRomCurve3([l0, l1, l2]),
        startTime: performance.now(),
        durationMs: 2200,
        onDone: onComplete,
      };
    },
    setWatchState(sc, localProgress, paused) {
      watchScene = sc;
      watchLocalProgress = localProgress;
      watchPaused = paused;
      if (sc) {
        currentSpace = sc.spaceId;
      }
    },
    resetView() {
      const meta = CINEMATIC_SPACES.find((s) => s.id === currentSpace) || CINEMATIC_SPACES[0];
      startFlight(meta.cameraPos, meta.lookAt, 800, false);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      ivoryMarbleTex.dispose();
      pinkMarbleTex.dispose();
      drCrestTex.dispose();
      commandScreenTex.dispose();
      galleryScreenTex.dispose();
      lobbyScreenTex.dispose();
      renderer.dispose();
    },
  };
}
