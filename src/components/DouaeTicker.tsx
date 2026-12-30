import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Lang } from '../data/types';

interface DouaeTickerProps {
  lang: Lang;
}

/**
 * v14.0.0 — "Douae ticker": a discreet band listing validated CV markers.
 * Pauses on hover, focus and via the pause button; static when reduced motion is on.
 */
export const DouaeTicker: React.FC<DouaeTickerProps> = ({ lang }) => {
  const [paused, setPaused] = useState(false);
  const items =
    lang === 'fr'
      ? [
          '3e place · Olympiades Forum Assur’Carrière (FMA) · nov. 2026',
          '5 certifications',
          'Stage TMSA · Analyse financière & actuarielle · 2026',
          'Stage DRI Tanger · Fiscalité & contrôle sur pièces · 2025',
          'Stage STM · Comptabilité générale · 2024',
          'Disponible · Stage PFE 4 mois dès le 1er février 2027',
        ]
      : [
          '3rd place · Forum Assur’Carrière Olympiads (FMA) · Nov 2026',
          '5 certifications',
          'TMSA internship · Financial & actuarial analysis · 2026',
          'DRI Tangier internship · Taxation & documentary audit · 2025',
          'STM internship · General accounting · 2024',
          'Available · 4-month PFE internship from Feb 1, 2027',
        ];

  const renderItems = (dup: boolean) =>
    items.map((it, i) => (
      <li key={`${dup ? 'd' : 'o'}-${i}`} className="dr-ticker-item" aria-hidden={dup ? 'true' : undefined}>
        <span className="dr-ticker-dot" aria-hidden="true" />
        <span>{it}</span>
      </li>
    ));

  return (
    <div
      className={`dr-ticker${paused ? ' is-paused' : ''}`}
      role="region"
      aria-label={lang === 'fr' ? 'Repères du parcours de Douae Rahmani' : 'Douae Rahmani career markers'}
      data-testid="douae-ticker"
    >
      <div className="dr-ticker-viewport">
        <div className="dr-ticker-track">
          <ul className="dr-ticker-list">{renderItems(false)}</ul>
          <ul className="dr-ticker-list dr-ticker-dup" aria-hidden="true">
            {renderItems(true)}
          </ul>
        </div>
      </div>
      <button
        type="button"
        className="dr-ticker-toggle"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={
          paused
            ? lang === 'fr'
              ? 'Relancer le défilement du bandeau'
              : 'Resume ticker scrolling'
            : lang === 'fr'
              ? 'Mettre en pause le défilement du bandeau'
              : 'Pause ticker scrolling'
        }
        data-testid="ticker-toggle"
      >
        {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
};
