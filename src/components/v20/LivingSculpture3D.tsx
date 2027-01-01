import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type SculptureMode =
  | 'volatility-surface'
  | 'monte-carlo'
  | 'efficient-frontier'
  | 'correlation-network'
  | 'distribution';

export interface LivingSculpture3DProps {
  mode: SculptureMode;
  volatility: number; // 8..32
  expectedReturn: number; // 4..16
  correlation: number; // -0.6..0.85
  onWebGlUnavailable?: () => void;
}

export const LivingSculpture3D: React.FC<LivingSculpture3DProps> = ({
  mode,
  volatility,
  expectedReturn,
  correlation,
  onWebGlUnavailable,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ mode, volatility, expectedReturn, correlation, mx: 0, my: 0 });
  stateRef.current.mode = mode;
  stateRef.current.volatility = volatility;
  stateRef.current.expectedReturn = expectedReturn;
  stateRef.current.correlation = correlation;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onWebGlUnavailable?.();
      return;
    }

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 4.2, 7.8);
    camera.lookAt(0, 0, 0);

    // Cinematic Rose-Gold & Champagne Lighting
    const ambient = new THREE.AmbientLight(0xfcf7fa, 0.95);
    const key = new THREE.PointLight(0xc9a87c, 2.4, 32);
    key.position.set(5, 7, 6);
    const rim = new THREE.PointLight(0xe9b5cf, 2.5, 32);
    rim.position.set(-6, 4, -4);
    scene.add(ambient, key, rim);

    // Dynamic parametric mesh (sculpted continuously based on active mathematical mode)
    const segs = 36;
    const geom = new THREE.PlaneGeometry(7.6, 5.2, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const surfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xb76e91,
      emissive: 0x381529,
      metalness: 0.28,
      roughness: 0.24,
      clearcoat: 0.72,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const surface = new THREE.Mesh(geom, surfaceMat);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc9a87c,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const wire = new THREE.Mesh(geom, wireMat);
    wire.position.y = 0.025;

    // Luminous Champagne Orbital Ring framing the sculpture
    const ringGeom = new THREE.TorusGeometry(3.8, 0.02, 12, 96);
    ringGeom.rotateX(Math.PI / 2.2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc9a87c, transparent: true, opacity: 0.45 });
    const ring = new THREE.Mesh(ringGeom, ringMat);

    const group = new THREE.Group();
    group.add(surface, wire, ring);
    scene.add(group);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      stateRef.current.mx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      stateRef.current.my = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { mode: m, volatility: vol, expectedReturn: ret, correlation: corr, mx, my } = stateRef.current;

      const pos = geom.attributes.position as THREE.BufferAttribute;
      const vScale = vol / 16;
      const rSlope = (ret - 8) * 0.08;
      const cFreq = 0.85 + corr * 0.7;

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        let y = 0;
        if (m === 'volatility-surface') {
          const smile = z * z * 0.06 * vScale;
          y = Math.sin(x * 0.75 * cFreq + t * 0.65) * Math.cos(z * 0.85 - t * 0.4) * 0.65 * vScale + smile + x * rSlope;
        } else if (m === 'monte-carlo') {
          const spread = Math.max(0, (x + 3.8) / 7.6);
          y = spread * (rSlope * 3.5 + Math.sin(z * 1.4 + t * 0.9) * 1.25 * vScale);
        } else if (m === 'efficient-frontier') {
          const curve = Math.sqrt(Math.max(0.05, (x + 3.9) * 0.45)) * (0.9 + ret * 0.06) - 1.1;
          y = curve - Math.abs(z) * 0.16 * (1 - corr * 0.4);
        } else if (m === 'correlation-network') {
          const r = Math.sqrt(x * x + z * z);
          y = Math.cos(r * (1.2 + Math.abs(corr)) - t * 0.8) * Math.exp(-r * 0.22) * 1.6 * vScale;
        } else {
          // Gaussian / skewed distribution bell
          const sigma = 0.95 + vScale * 0.55;
          y = Math.exp(-((x - rSlope * 2) ** 2) / (2 * sigma * sigma)) * Math.exp(-(z * z) / 5.5) * 2.1 - 0.5;
        }
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      geom.computeVertexNormals();

      group.rotation.y += (mx * 0.35 + Math.sin(t * 0.16) * 0.25 - group.rotation.y) * 0.04;
      group.rotation.x += (my * 0.12 - group.rotation.x) * 0.04;
      ring.rotation.z = t * 0.08;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geom.dispose();
      surfaceMat.dispose();
      wireMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [onWebGlUnavailable]);

  return <div ref={mountRef} className="h-full w-full" aria-label="Living 3D Financial Sculpture" />;
};
