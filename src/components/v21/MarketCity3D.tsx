import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { MarketCityBuilding } from '../../engines/v21Engines';

interface MarketCity3DProps {
  buildings: MarketCityBuilding[];
  selectedId: string;
  onSelect: (id: string) => void;
  height?: number;
}

export const MarketCity3D: React.FC<MarketCity3DProps> = ({
  buildings,
  selectedId,
  onSelect,
  height = 300,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const width = el.clientWidth || 640;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 6.2, 8.6);
    camera.lookAt(0, 1.1, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xfcf7fa, 0.9);
    const key = new THREE.DirectionalLight(0xe9b5cf, 1.25);
    key.position.set(5, 9, 6);
    const rim = new THREE.PointLight(0xc9a87c, 1.3, 25);
    rim.position.set(-5, 4, 4);
    scene.add(amb, key, rim);

    // Architectural plum ground grid
    const grid = new THREE.GridHelper(12, 12, 0xc9a87c, 0x4b2640);
    grid.position.y = 0;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);

    const meshes: THREE.Mesh[] = [];
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    for (const b of buildings) {
      const h = Math.max(0.6, (b.marketCapBnMAD / 100) * 3.6);
      const geo = new THREE.BoxGeometry(0.95, h, 0.95);
      const color =
        b.perfPct >= 1.0 ? 0x10b981 : b.perfPct <= -0.8 ? 0xe11d48 : 0xc9a87c;
      const isSel = b.id === selectedId;
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: isSel ? 0x702d4b : 0x1a0d1b,
        emissiveIntensity: isSel ? 0.65 : 0.2,
        roughness: 0.28,
        metalness: 0.35,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x, h / 2, b.z);
      mesh.userData = { id: b.id, baseY: h / 2, vol: b.volumeM };
      group.add(mesh);
      meshes.push(mesh);
      geos.push(geo);
      mats.push(mat);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes);
      if (hits.length > 0 && hits[0].object.userData?.id) {
        onSelect(String(hits[0].object.userData.id));
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      const w = el.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!reduced) {
        group.rotation.y = Math.sin(t * 0.22) * 0.18;
        for (let i = 0; i < meshes.length; i++) {
          const m = meshes[i];
          const pulse = 1 + Math.sin(t * (1.2 + (m.userData.vol || 20) * 0.03) + i) * 0.025;
          m.scale.y = pulse;
        }
      }
      renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(renderFrame);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [buildings, selectedId, onSelect, height]);

  return (
    <div
      ref={mountRef}
      style={{ height }}
      className="w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#150C18]"
      aria-label="Interactive 3D Market City — click any tower to inspect its financial metrics"
    />
  );
};
