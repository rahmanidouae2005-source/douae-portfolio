import React, { useEffect, useRef } from 'react';
import { Theme } from '../data/types';

interface HeroCanvasProps {
  theme: Theme;
}

interface Node3D {
  x: number;
  y: number;
  z: number;
  size: number;
  accent: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetRotX = 0.25;
    let targetRotY = 0;
    let rotX = 0.25;
    let rotY = 0;

    // Generate Fibonacci 3D Financial Intelligence Node Sphere
    const count = 64;
    const nodes: Node3D[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      nodes.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        size: i % 7 === 0 ? 3.2 : 1.9,
        accent: i % 5 === 0,
      });
    }

    // Discreet ambient data particles
    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vy: 0.00018 + (i % 4) * 0.00008,
      r: 1 + (i % 3) * 0.55,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 420;
      height = canvas.clientHeight || 420;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      targetRotY = pointerX * 0.7;
      targetRotX = 0.25 + pointerY * 0.45;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        rotY += 0.0032 + (targetRotY - rotY) * 0.025;
        rotX += (targetRotX - rotX) * 0.03;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const sphereR = Math.min(width, height) * 0.36;
      const isDark = theme === 'dark';

      // Ambient particles
      for (const p of particles) {
        if (!reducedMotion) {
          p.y -= p.vy;
          if (p.y < -0.02) p.y = 1.02;
        }
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(34, 211, 238, 0.22)' : 'rgba(2, 132, 199, 0.18)';
        ctx.fill();
      }

      // Subtle orbital rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.16)' : 'rgba(99, 102, 241, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, sphereR * 1.18, sphereR * 0.38, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = isDark ? 'rgba(34, 211, 238, 0.14)' : 'rgba(2, 132, 199, 0.14)';
      ctx.ellipse(0, 0, sphereR * 1.08, sphereR * 0.52, 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.z * cosY + n.x * sinY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.y * sinX;
        const perspective = 2.6 / (2.6 - z2);
        return {
          sx: cx + x1 * sphereR * perspective,
          sy: cy + y2 * sphereR * perspective,
          z: z2,
          scale: perspective,
          size: n.size,
          accent: n.accent,
        };
      });

      // Edges between nearby 3D nodes
      const maxDist = sphereR * 0.62;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const depthAlpha = Math.max(0.04, ((projected[i].z + projected[j].z + 2) / 4) * 0.28);
            const alpha = depthAlpha * (1 - dist / maxDist);
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.strokeStyle = isDark
              ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
              : `rgba(2, 132, 199, ${(alpha * 1.15).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Draw nodes sorted back-to-front
      projected.sort((a, b) => a.z - b.z);
      for (const p of projected) {
        const alpha = 0.25 + ((p.z + 1) / 2) * 0.75;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.size * p.scale, 0, Math.PI * 2);
        if (p.accent) {
          ctx.fillStyle = isDark
            ? `rgba(129, 140, 248, ${alpha.toFixed(2)})`
            : `rgba(99, 102, 241, ${alpha.toFixed(2)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(34, 211, 238, ${alpha.toFixed(2)})`
            : `rgba(2, 132, 199, ${alpha.toFixed(2)})`;
        }
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label="Interactive 3D financial intelligence data sphere"
    />
  );
};
