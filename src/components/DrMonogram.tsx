import React from 'react';

interface DrMonogramProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Original minimalist architectural monogram "DR"
 * Feminine, timeless, editorial quiet-luxury linework with progressive SVG stroke draw.
 */
export const DrMonogram: React.FC<DrMonogramProps> = ({
  size = 38,
  animated = true,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DR Monogram"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="dr-rosegold-grad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--lux-primary, #B76E79)" />
          <stop offset="52%" stopColor="var(--lux-primary-deep, #79394D)" />
          <stop offset="100%" stopColor="var(--lux-champagne, #C9A87C)" />
        </linearGradient>
      </defs>

      {/* Outer fine architectural frame */}
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="16"
        stroke="url(#dr-rosegold-grad)"
        strokeWidth="1.5"
        fill="var(--lux-surface-solid, #FFFFFF)"
        fillOpacity="0.88"
      />
      {/* Inner champagne hairline */}
      <rect
        x="7"
        y="7"
        width="50"
        height="50"
        rx="12.5"
        stroke="var(--lux-champagne, #C9A87C)"
        strokeOpacity="0.48"
        strokeWidth="0.9"
      />

      {/* Letter D — progressive draw */}
      <path
        d="M17 19 L17 45 M17 19 C28.5 19, 34 24, 34 32 C34 40, 28.5 45, 17 45"
        stroke="var(--lux-primary-deep, #79394D)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'dr-draw' : undefined}
      />

      {/* Intertwined Letter R — delayed progressive draw */}
      <path
        d="M32.5 45 L32.5 19 C42 19, 47.5 22, 47.5 27.2 C47.5 32.2, 42 34.5, 32.5 34.5 M39.5 34.5 L48.5 45"
        stroke="var(--lux-primary, #B76E79)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'dr-draw-delayed' : undefined}
      />

      {/* Subtle champagne diamond accent */}
      <path
        d="M48 14.5 L49.6 16.5 L48 18.5 L46.4 16.5 Z"
        fill="var(--lux-champagne, #C9A87C)"
      />
    </svg>
  );
};

interface HandwrittenSignatureProps {
  animated?: boolean;
  className?: string;
}

/**
 * Calligraphic animated SVG signature — Douae Rahmani
 */
export const HandwrittenSignature: React.FC<HandwrittenSignatureProps> = ({
  animated = true,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 320 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Signature Douae Rahmani"
      className={`h-11 w-auto ${className}`}
    >
      <path
        d="M14 48 C18 30, 26 14, 34 15 C42 16, 42 36, 28 45 C18 51, 10 47, 16 42 C28 38, 42 36, 48 33 C52 31, 56 36, 52 40 C48 44, 54 44, 62 36 C66 32, 66 42, 72 41 C78 40, 82 33, 86 35 C90 37, 84 43, 92 41 C98 40, 104 34, 109 36 C113 38, 110 43, 118 40 C124 38, 130 33, 134 36"
        stroke="var(--lux-primary-deep, #79394D)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'sig-draw' : undefined}
      />
      <path
        d="M150 47 C154 31, 160 15, 169 15 C177 15, 178 26, 166 31 C160 33, 166 37, 174 44 C180 48, 186 34, 192 36 C198 38, 194 43, 202 41 C208 39, 212 22, 214 19 C215 17, 210 41, 218 40 C224 39, 226 33, 231 36 C235 38, 235 42, 241 37 C245 34, 248 41, 254 38 C260 35, 264 41, 271 38 C277 35, 282 39, 290 36"
        stroke="var(--lux-primary, #B76E79)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'sig-draw' : undefined}
      />
      {/* Delicate champagne underline flourish */}
      <path
        d="M28 56 C108 50, 210 49, 298 53"
        stroke="var(--lux-champagne, #C9A87C)"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.8"
        className={animated ? 'sig-draw' : undefined}
      />
    </svg>
  );
};

/**
 * Ultra-refined minimalist botanical line art for editorial luxury cards
 */
export const MinimalBotanicalAccent: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M18 106 C38 82, 58 58, 96 22"
      stroke="var(--lux-champagne, #C9A87C)"
      strokeWidth="1"
      strokeOpacity="0.55"
      strokeLinecap="round"
    />
    <path
      d="M52 66 C42 54, 42 40, 56 36 C64 46, 62 58, 52 66 Z"
      stroke="var(--lux-primary, #B76E79)"
      strokeWidth="0.95"
      strokeOpacity="0.45"
    />
    <path
      d="M70 46 C82 42, 94 46, 98 58 C84 62, 74 56, 70 46 Z"
      stroke="var(--lux-primary, #B76E79)"
      strokeWidth="0.95"
      strokeOpacity="0.45"
    />
    <circle cx="98" cy="20" r="2.2" fill="var(--lux-champagne, #C9A87C)" fillOpacity="0.65" />
  </svg>
);
