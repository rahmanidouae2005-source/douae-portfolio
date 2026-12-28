import React, { useEffect, useRef } from 'react';
import { Theme } from '../data/types';

interface HeroCanvasProps {
  theme: Theme;
  animationsEnabled?: boolean;
}

interface PearlMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  kind: 'champagne' | 'petal';
}

const PALETTES: Record<
  Theme,
  {
    ribbon1: string;
    ribbon2: string;
    ribbon3: string;
    moteGold: string;
    moteRose: string;
    glow: string;
  }
> = {
  ballet: {
    ribbon1: 'rgba(167, 67, 107, 0.22)',
    ribbon2: 'rgba(217, 183, 140, 0.28)',
    ribbon3: 'rgba(232, 141, 178, 0.32)',
    moteGold: 'rgba(217, 183, 140, 0.62)',
    moteRose: 'rgba(232, 141, 178, 0.46)',
    glow: 'rgba(245, 194, 215, 0.52)',
  },
  burgundy: {
    ribbon1: 'rgba(112, 35, 67, 0.20)',
    ribbon2: 'rgba(217, 183, 140, 0.26)',
    ribbon3: 'rgba(167, 67, 107, 0.24)',
    moteGold: 'rgba(217, 183, 140, 0.56)',
    moteRose: 'rgba(112, 35, 67, 0.34)',
    glow: 'rgba(245, 194, 215, 0.38)',
  },
  midnight: {
    ribbon1: 'rgba(232, 141, 178, 0.28)',
    ribbon2: 'rgba(217, 183, 140, 0.24)',
    ribbon3: 'rgba(112, 35, 67, 0.42)',
    moteGold: 'rgba(216, 186, 144, 0.58)',
    moteRose: 'rgba(220, 165, 181, 0.42)',
    glow: 'rgba(183, 110, 121, 0.20)',
  },
};

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ theme, animationsEnabled = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animationsEnabled && !prefersReduced;

    let width = (canvas.width = canvas.offsetWidth * Math.min(window.devicePixelRatio || 1, 2));
    let height = (canvas.height = canvas.offsetHeight * Math.min(window.devicePixelRatio || 1, 2));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const moteCount = 26;
    const motes: PearlMote[] = Array.from({ length: moteCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00018 - Math.random() * 0.00022,
      r: (i % 3 === 0 ? 3.2 : 1.7) * dpr,
      alpha: 0.28 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      kind: i % 4 === 0 ? 'petal' : 'champagne',
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = Math.max(1, canvas.offsetWidth) * dpr;
      height = canvas.height = Math.max(1, canvas.offsetHeight) * dpr;
    };

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMove, { passive: true });

    const drawRibbon = (
      t: number,
      yRatio: number,
      amp: number,
      freq: number,
      strokeStyle: string,
      lineWidth: number,
      phaseOffset: number
    ) => {
      ctx.beginPath();
      const steps = 44;
      const mouseShift = (pointer.y - 0.5) * 34 * dpr;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * width;
        const wave =
          Math.sin(u * Math.PI * freq + t * 0.55 + phaseOffset) * amp * dpr +
          Math.cos(u * Math.PI * (freq * 0.6) - t * 0.35 + phaseOffset) * (amp * 0.45) * dpr;
        const y = height * yRatio + wave + mouseShift * Math.sin(u * Math.PI);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth * dpr;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    let rafId = 0;
    let isVisible = true;
    const renderFrame = (timeMs: number) => {
      if (!isVisible) { rafId = 0; return; }
      const t = shouldAnimate ? timeMs * 0.001 : 0.6;
      const pal = PALETTES[theme] || PALETTES.ballet;

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Soft pearlescent radial spotlight following pointer subtly
      const grad = ctx.createRadialGradient(
        width * pointer.x,
        height * pointer.y,
        0,
        width * pointer.x,
        height * pointer.y,
        Math.max(width, height) * 0.55
      );
      grad.addColorStop(0, pal.glow);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Layered digital silk ribbons
      drawRibbon(t, 0.28, 22, 1.8, pal.ribbon1, 2.2, 0);
      drawRibbon(t, 0.31, 18, 2.0, pal.ribbon2, 1.2, 0.9);
      drawRibbon(t, 0.66, 26, 1.5, pal.ribbon3, 2.4, 2.1);
      drawRibbon(t, 0.70, 16, 2.2, pal.ribbon2, 1.1, 3.2);

      // Drifting champagne light motes & delicate abstract pearl petals
      for (const m of motes) {
        if (shouldAnimate) {
          m.x += m.vx + Math.sin(t * 0.6 + m.phase) * 0.00012;
          m.y += m.vy;
          if (m.y < -0.04) {
            m.y = 1.04;
            m.x = Math.random();
          }
          if (m.x < -0.04) m.x = 1.04;
          if (m.x > 1.04) m.x = -0.04;
        }

        const px = m.x * width;
        const py = m.y * height;
        const twinkle = 0.7 + 0.3 * Math.sin(t * 1.4 + m.phase);

        ctx.save();
        ctx.globalAlpha = m.alpha * twinkle;
        if (m.kind === 'petal') {
          ctx.translate(px, py);
          ctx.rotate(t * 0.25 + m.phase);
          ctx.fillStyle = pal.moteRose;
          ctx.beginPath();
          ctx.ellipse(0, 0, m.r * 1.9, m.r * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = pal.moteGold;
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (shouldAnimate) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isVisible = visible;
        if (visible && shouldAnimate && !rafId) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMove);
    };
  }, [theme, animationsEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
