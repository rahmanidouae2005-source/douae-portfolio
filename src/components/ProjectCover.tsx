import React, { useId } from 'react';
import { ProjectCoverScenes, ProjectCoverSkies } from './ProjectCoverArt';

/** v15 — illustrated project cover from Douae's inspiration interface (decorative). */
export const ProjectCover: React.FC<{ scene?: string; className?: string }> = React.memo(({ scene, className }) => {
  const uid = 'pc' + useId().replace(/:/g, '');
  const Scene = scene ? ProjectCoverScenes[scene] : undefined;
  const sky = (scene && ProjectCoverSkies[scene]) || ['#f8acca', '#f3bed3', '#fff2d9'];
  if (!Scene) return null;
  return (
    <svg
      className={`dr-cover ${className ?? ''}`}
      viewBox="0 0 640 360"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={uid + 'sky'} x2="0" y2="1">
          {sky.map((c, i) => (
            <stop key={i} offset={i * 0.38} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${uid}sky)`} />
      <Scene id={uid} />
    </svg>
  );
});
