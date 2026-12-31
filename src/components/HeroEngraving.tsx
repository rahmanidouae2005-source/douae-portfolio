import React, { useId } from 'react';

/**
 * v15 — « ballet » hero artwork, after Douae's inspiration interface:
 * grayscale portrait cut-out set between two flowing ribbons of fine pink/mauve
 * threads, a hand-drawn bow and small sparkles. Pure SVG, no animation loop.
 */
const LINES = Array.from({ length: 64 }, (_, i) => i / 63);

export const HeroEngraving: React.FC<{ photo: string; label: string }> = React.memo(({ photo, label }) => {
  const uid = useId().replace(/:/g, '');
  const thread = `dr-thread-${uid}`;
  const bust = `dr-bust-${uid}`;
  const silhouette = `dr-silhouette-${uid}`;
  const pinholes = `dr-pinholes-${uid}`;
  const glint = `dr-glint-${uid}`;
  return (
    <svg className="dr-engraving" viewBox="0 0 720 660" role="img" aria-label={label}>
      <defs>
        <linearGradient id={thread} gradientUnits="userSpaceOnUse" x1="-30" x2="882">
          <stop stopColor="#e782aa" stopOpacity="0" />
          <stop offset=".22" stopColor="#e65691" />
          <stop offset=".52" stopColor="#e04687" />
          <stop offset=".82" stopColor="#bc73c4" />
          <stop offset="1" stopColor="#b77cd1" stopOpacity=".1" />
        </linearGradient>
        <clipPath id={bust}>
          <path d="M-128 237 C94 176 167 581 395 514 S654 240 864 451 V0 H-128Z" />
        </clipPath>
        <clipPath id={silhouette}>
          <path d="M0 514 Q12 500 47 494 L115 472 Q152 459 151 450 C158 410 150 397 163 319 L172 217 C191 112 241 50 311 47 Q352 40 383 56 C451 85 481 166 489 262 C508 342 493 399 517 466 Q603 498 640 517 V640 H0Z" />
        </clipPath>
        <pattern id={pinholes} width="13" height="13" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="currentColor" opacity=".32" />
        </pattern>
        <path id={glint} fill="currentColor" d="M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13" />
      </defs>
      <circle cx="372" cy="327" r="262" fill={`url(#${pinholes})`} />
      <g fill="none" stroke={`url(#${thread})`} strokeWidth=".96">
        {LINES.map((e) => (
          <path key={e} d={`M-100 ${368 + 202 * e} C134 ${468 - 216 * e} 165 ${34 + 330 * e} 349 ${255 + 126 * e} S595 ${559 - 510 * e} 858 ${30 + 353 * e}`} />
        ))}
      </g>
      <g clipPath={`url(#${bust})`}>
        <image
          transform="translate(81 8) scale(.91)"
          href={photo}
          width="640"
          height="640"
          clipPath={`url(#${silhouette})`}
          className="dr-engraving-photo"
        />
      </g>
      <g fill="none" stroke={`url(#${thread})`} transform="translate(0 -28)" strokeWidth="1.15">
        {LINES.map((e) => (
          <path key={e} d={`M-128 ${265 + 305 * e} C94 ${204 + 365 * e} 167 ${609 - 207 * e} 395 ${542 + 43 * e} S654 ${268 + 413 * e} 864 ${479 - 55 * e}`} />
        ))}
      </g>
      <g transform="translate(554 122) rotate(19)" fill="none" stroke="#e95490" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="dr-engraving-bow">
        <path d="M-4 0 C-53 -52 -84 -32 -62 -7 C-47 8 -23 7 -4 2 M4 0 C41 -44 80 -52 65 -16 C56 6 24 6 4 2" />
        <path d="M-5 2 C-31 14 -7 60 -56 81 M5 1 C27 18 13 72 72 57" />
        <path strokeWidth="1.6" d="M-5 0 Q-45 -15 -55 -13 M6 1 Q38 -17 54 -17 M-9 7 C-20 20 -10 54 -51 79 M10 4 C32 20 18 68 71 56" />
        <rect x="-6" y="-6" width="12" height="12" rx="4" fill="#ffbfdb" />
      </g>
      <use href={`#${glint}`} x="118" y="198" />
      <use href={`#${glint}`} transform="translate(141 173) scale(.6)" />
      <use href={`#${glint}`} transform="translate(655 264) scale(.8)" />
      <use href={`#${glint}`} transform="translate(182 549) scale(.75)" />
    </svg>
  );
});
