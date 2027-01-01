import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  GALAXY_WORLDS,
  GalaxyWorldId,
  computeWorldOrbitPosition,
} from '../engines/galaxyEngine';

interface Galaxy3DCanvasProps {
  activeWorldId: GalaxyWorldId | null;
  completedWorlds: GalaxyWorldId[];
  paused?: boolean;
  onSelectWorld: (id: GalaxyWorldId) => void;
  onWebGlUnavailable: () => void;
}

export const Galaxy3DCanvas: React.FC<Galaxy3DCanvasProps> = ({
  activeWorldId,
  completedWorlds,
  paused = false,
  onSelectWorld,
  onWebGlUnavailable,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<GalaxyWorldId | null>(activeWorldId);
  const pausedRef = useRef<boolean>(paused);
  const completedRef = useRef<Set<GalaxyWorldId>>(new Set(completedWorlds));
  const onSelectRef = useRef(onSelectWorld);

  activeRef.current = activeWorldId;
  pausedRef.current = paused;
  completedRef.current = new Set(completedWorlds);
  onSelectRef.current = onSelectWorld;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGlUnavailable();
      return;
    }

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 12.2);
    camera.lookAt(0, 0, 0);

    // Subtle Apple x Girly Luxury studio lighting
    const ambient = new THREE.AmbientLight(0xfbf7f8, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xe6b3c5, 32, 35, 1.4);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc9a87c, 26, 35, 1.4);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    // Central luminous DR core sphere
    const coreGeo = new THREE.SphereGeometry(1.18, 36, 36);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6e1e8,
      emissive: 0x702d4b,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Delicate champagne & rose-gold equatorial rings
    const ringGeo1 = new THREE.TorusGeometry(1.75, 0.025, 12, 72);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xc9a87c,
      metalness: 0.8,
      roughness: 0.25,
    });
    const coreRing1 = new THREE.Mesh(ringGeo1, ringMat1);
    coreRing1.rotation.x = Math.PI * 0.42;
    scene.add(coreRing1);

    const ringGeo2 = new THREE.TorusGeometry(2.15, 0.016, 12, 72);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xe6b3c5,
      metalness: 0.65,
      roughness: 0.3,
    });
    const coreRing2 = new THREE.Mesh(ringGeo2, ringMat2);
    coreRing2.rotation.x = -Math.PI * 0.36;
    coreRing2.rotation.y = Math.PI * 0.2;
    scene.add(coreRing2);

    // Subtle pearly starfield (low object count: 1 Points buffer)
    const starCount = 240;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + (i % 19) * 0.9;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf6e1e8,
      size: 0.075,
      transparent: true,
      opacity: 0.55,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Six orbiting financial worlds + subtle orbital guide rings
    const worldMeshes: {
      id: GalaxyWorldId;
      group: THREE.Group;
      sphere: THREE.Mesh;
      halo: THREE.Mesh;
    }[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const sphereGeo = new THREE.SphereGeometry(0.56, 28, 28);
    const haloGeo = new THREE.TorusGeometry(0.78, 0.02, 10, 48);

    for (const w of GALAXY_WORLDS) {
      // Orbit ring
      const orbitGeo = new THREE.RingGeometry(w.orbitRadius - 0.014, w.orbitRadius + 0.014, 72);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0xc9a87c,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
      });
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.rotation.x = Math.PI / 2;
      orbitRing.position.y = w.elevationY * 0.4;
      scene.add(orbitRing);

      const group = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(w.colorHex),
        emissive: new THREE.Color(w.colorHex),
        emissiveIntensity: 0.22,
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: 0.96,
      });
      const sphere = new THREE.Mesh(sphereGeo, mat);
      sphere.userData.worldId = w.id;
      group.add(sphere);

      const haloMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(w.accentHex),
        metalness: 0.75,
        roughness: 0.25,
        transparent: true,
        opacity: 0.7,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI * 0.42;
      group.add(halo);

      scene.add(group);
      worldMeshes.push({ id: w.id, group, sphere, halo });
      clickableMeshes.push(sphere);
    }

    // Raycasting for single-click / tap & pointer cursor
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredId: GalaxyWorldId | null = null;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hitId = (hits[0]?.object.userData?.worldId as GalaxyWorldId | undefined) ?? null;
      hoveredId = hitId;
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'default';
    };

    const onClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hitId = hits[0]?.object.userData?.worldId as GalaxyWorldId | undefined;
      if (hitId) onSelectRef.current(hitId);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with cinematic camera approach & recession of non-selected worlds
    let rafId = 0;
    let simTime = 0;
    let lastTs = performance.now();
    const targetCamPos = new THREE.Vector3(0, 4.4, 12.2);
    const targetLookAt = new THREE.Vector3(0, 0, 0);
    const currentLookAt = new THREE.Vector3(0, 0, 0);

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!pausedRef.current && !activeRef.current) {
        simTime += dt;
      }

      coreMesh.rotation.y += dt * 0.25;
      coreRing1.rotation.z += dt * 0.18;
      coreRing2.rotation.z -= dt * 0.14;
      stars.rotation.y += dt * 0.015;

      const selected = activeRef.current;
      let selectedPos: THREE.Vector3 | null = null;

      for (let i = 0; i < GALAXY_WORLDS.length; i++) {
        const spec = GALAXY_WORLDS[i];
        const wm = worldMeshes[i];
        const basePos = computeWorldOrbitPosition(spec, simTime);
        const isSelected = selected === spec.id;
        const isReceding = selected !== null && !isSelected;
        const isHovered = hoveredId === spec.id;
        const isDone = completedRef.current.has(spec.id);

        // Non-selected worlds smoothly recede outward when a world is focused
        const radialScale = isReceding ? 1.45 : 1.0;
        const tx = basePos.x * radialScale;
        const ty = basePos.y + (isSelected ? 0.2 : 0);
        const tz = basePos.z * radialScale;
        wm.group.position.lerp(new THREE.Vector3(tx, ty, tz), 0.08);

        const targetScale = isSelected ? 1.32 : isHovered ? 1.15 : isReceding ? 0.72 : 1.0;
        wm.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        wm.halo.rotation.z += dt * (isDone ? 0.9 : 0.35);

        const mat = wm.sphere.material as THREE.MeshPhysicalMaterial;
        mat.opacity += ((isReceding ? 0.35 : 0.96) - mat.opacity) * 0.1;
        mat.emissiveIntensity += ((isSelected || isDone ? 0.55 : isHovered ? 0.38 : 0.2) - mat.emissiveIntensity) * 0.1;

        if (isSelected) {
          selectedPos = wm.group.position.clone();
        }
      }

      if (selectedPos) {
        const dir = selectedPos.clone().normalize();
        targetCamPos.copy(selectedPos).addScaledVector(dir, 3.6).add(new THREE.Vector3(0, 1.05, 0));
        targetLookAt.copy(selectedPos);
      } else {
        targetCamPos.set(0, 4.4, 12.2);
        targetLookAt.set(0, 0, 0);
      }

      camera.position.lerp(targetCamPos, 0.07);
      currentLookAt.lerp(targetLookAt, 0.08);
      camera.lookAt(currentLookAt);
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onWebGlUnavailable]);

  return (
    <div
      ref={containerRef}
      data-testid="galaxy-3d-canvas"
      className="w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden"
      aria-label="DR Financial Galaxy 3D interactive universe"
    />
  );
};
