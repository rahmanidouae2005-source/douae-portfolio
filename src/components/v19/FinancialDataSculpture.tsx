import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface FinancialDataSculptureProps {
  volatility: number; // 8..30 (%)
  expectedReturn: number; // 4..16 (%)
  correlation: number; // -0.6..0.85
  onWebGlUnavailable?: () => void;
}

export const FinancialDataSculpture: React.FC<FinancialDataSculptureProps> = ({
  volatility,
  expectedReturn,
  correlation,
  onWebGlUnavailable,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef({ volatility, expectedReturn, correlation });
  paramsRef.current = { volatility, expectedReturn, correlation };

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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 280;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 7.6);
    camera.lookAt(0, 0, 0);

    // Luxury Rose-Gold & Champagne Cinematic Lighting
    const ambient = new THREE.AmbientLight(0xfcf6f8, 0.9);
    const keyLight = new THREE.PointLight(0xc9a87c, 2.2, 30);
    keyLight.position.set(5, 7, 6);
    const rimLight = new THREE.PointLight(0xb76e91, 2.4, 30);
    rimLight.position.set(-6, 4, -4);
    scene.add(ambient, keyLight, rimLight);

    // Dynamic Volatility & Return Surface Geometry
    const segs = 36;
    const geom = new THREE.PlaneGeometry(7.2, 5.2, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const surfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xb76e91,
      emissive: 0x351427,
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const surfaceMesh = new THREE.Mesh(geom, surfaceMat);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc9a87c,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const wireMesh = new THREE.Mesh(geom, wireMat);
    wireMesh.position.y = 0.02;

    const group = new THREE.Group();
    group.add(surfaceMesh, wireMesh);
    scene.add(group);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { volatility: vol, expectedReturn: ret, correlation: corr } = paramsRef.current;

      const pos = geom.attributes.position as THREE.BufferAttribute;
      const volScale = vol / 16;
      const retSlope = (ret - 8) * 0.075;
      const corrFreq = 0.9 + corr * 0.7;

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i); // Horizon axis
        const z = pos.getZ(i); // Correlation / cross-asset axis
        const wave =
          Math.sin(x * 0.85 * corrFreq + t * 0.7) * Math.cos(z * 0.9 - t * 0.45) * 0.65 * volScale +
          Math.sin((x + z) * 0.6 + t * 0.35) * 0.28 * volScale;
        const smile = (z * z) * 0.045 * volScale;
        const drift = x * retSlope;
        pos.setY(i, wave + smile + drift);
      }
      pos.needsUpdate = true;
      geom.computeVertexNormals();

      group.rotation.y = Math.sin(t * 0.18) * 0.32;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      geom.dispose();
      surfaceMat.dispose();
      wireMat.dispose();
      renderer.dispose();
    };
  }, [onWebGlUnavailable]);

  return <div ref={mountRef} className="h-full w-full" aria-label="3D Financial Data Sculpture" />;
};
