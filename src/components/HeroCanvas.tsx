import React, { useEffect, useRef } from 'react';
import { Theme } from '../data/types';

interface HeroCanvasProps {
  theme: Theme;
  animationsEnabled?: boolean;
}

const PALETTES: Record<Theme, { linePrimary: string; lineSecondary: string }> = {
  ballet: {
    linePrimary: 'rgba(112, 35, 67, 0.08)',
    lineSecondary: 'rgba(217, 183, 140, 0.16)',
  },
  burgundy: {
    linePrimary: 'rgba(112, 35, 67, 0.10)',
    lineSecondary: 'rgba(217, 183, 140, 0.18)',
  },
  midnight: {
    linePrimary: 'rgba(245, 194, 215, 0.10)',
    lineSecondary: 'rgba(217, 183, 140, 0.12)',
  },
  closing: {
    linePrimary: 'rgba(232, 200, 122, 0.12)',
    lineSecondary: 'rgba(201, 120, 150, 0.12)',
  },
};

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = () => {
      const w = (canvas.width = Math.max(1, canvas.offsetWidth) * dpr);
      const h = (canvas.height = Math.max(1, canvas.offsetHeight) * dpr);
      const pal = PALETTES[theme] || PALETTES.ballet;

      ctx.clearRect(0, 0, w, h);

      // Two quiet architectural hairline curves (actuarial / yield curve motif)
      const curves = [
        { yRatio: 0.72, amp: 24, freq: 1.2, color: pal.linePrimary, lw: 1.0, phase: 0.2 },
        { yRatio: 0.76, amp: 18, freq: 1.4, color: pal.lineSecondary, lw: 1.0, phase: 1.1 },
      ];

      for (const c of curves) {
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          const y = h * c.yRatio + Math.sin(u * Math.PI * c.freq + c.phase) * c.amp * dpr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = c.color;
        ctx.lineWidth = c.lw * dpr;
        ctx.stroke();
      }
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full block pointer-events-none"
    />
  );
};
