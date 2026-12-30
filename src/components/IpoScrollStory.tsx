import React, { useEffect, useMemo, useRef, useState } from 'react';
import { computeIpoEventStudy } from '../utils/projectSandboxMath';
import { Lang } from '../data/types';

interface Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

const W = 640;
const H = 320;
const PAD = { l: 56, r: 24, t: 24, b: 44 };

/**
 * v14.0.0 — "IPO Cash Plus scroll story".
 * The abnormal-return chart builds step by step as the reader scrolls.
 * Values come from the unit-tested sandbox (computeIpoEventStudy, default inputs)
 * and are labelled illustrative, exactly like the existing sandbox.
 */
export const IpoScrollStory: React.FC<Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  const res = useMemo(
    () =>
      computeIpoEventStudy({
        beta: 1.0,
        eventDayMarketReturnPct: 0.2,
        eventDayObservedReturnPct: 1.2,
        riskFreeDailyPct: 0.01,
      }),
    []
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const compute = () => {
      raf = 0;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height - vh;
      if (total <= 0) {
        setProgress(1);
        return;
      }
      const p = Math.min(1, Math.max(0, -rect.top / total));
      setProgress(p);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    compute();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const steps = fr
    ? [
        {
          t: 'La fenêtre d’événement',
          d: 'Cinq séances autour de l’introduction en bourse : de t = −2 à t = +2, avec le jour de l’événement en t = 0.',
        },
        {
          t: 'Le rendement anormal (AR)',
          d: 'Pour chaque séance, AR_t = R_i,t − E[R_i,t], où le rendement attendu vient du CAPM : E[R_i,t] = R_f + β·(R_m,t − R_f).',
        },
        {
          t: 'Le cumul CAR[-2,+2] = Σ AR_t',
          d: 'Les rendements anormaux s’additionnent séance après séance. Sur le modèle illustratif, CAR[-2,+2] = +0,80 %.',
        },
        {
          t: 'Les tests de significativité',
          d: 'L’étude mobilise le test de Patell et le test de Kolari-Pynnönen, robuste à la corrélation transversale entre titres d’un même secteur.',
        },
        {
          t: 'La conclusion de l’étude',
          d: 'Réaction modérée à court terme sur le panel des 12 institutions financières cotées, sans impact statistiquement significatif à moyen terme.',
        },
      ]
    : [
        {
          t: 'The event window',
          d: 'Five trading days around the IPO: from t = −2 to t = +2, with the event day at t = 0.',
        },
        {
          t: 'The abnormal return (AR)',
          d: 'For each day, AR_t = R_i,t − E[R_i,t], where the expected return comes from the CAPM: E[R_i,t] = R_f + β·(R_m,t − R_f).',
        },
        {
          t: 'The cumulative CAR[-2,+2] = Σ AR_t',
          d: 'Abnormal returns add up day after day. On the illustrative model, CAR[-2,+2] = +0.80%.',
        },
        {
          t: 'Significance tests',
          d: 'The study uses the Patell test and the Kolari-Pynnönen test, which is robust to cross-sectional correlation between stocks of the same sector.',
        },
        {
          t: 'The study’s conclusion',
          d: 'A moderate short-term reaction across the panel of 12 listed financial institutions, with no statistically significant medium-term impact.',
        },
      ];

  const step = reduced ? 4 : Math.min(4, Math.floor(progress * 5));
  // Local progress inside the AR step (step 1) and CAR step (step 2)
  const seg = 1 / 5;
  const arReveal = reduced ? 5 : Math.min(5, Math.max(0, ((progress - seg) / seg) * 5));
  const carReveal = reduced ? 1 : Math.min(1, Math.max(0, (progress - 2 * seg) / seg));
  const showBars = step >= 1;
  const showCar = step >= 2;

  const days = res.days;
  const vals = [...days.map((d) => d.abnormalReturnPct), ...days.map((d) => d.cumulativeAbnormalReturnPct), 0];
  const yMax = Math.ceil(Math.max(...vals) * 10) / 10 + 0.1;
  const yMin = Math.floor(Math.min(...vals) * 10) / 10 - 0.1;
  const x = (i: number) => PAD.l + ((i + 0.5) * (W - PAD.l - PAD.r)) / 5;
  const y = (v: number) => PAD.t + ((yMax - v) * (H - PAD.t - PAD.b)) / (yMax - yMin);
  const bw = 44;
  const fmt = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}${fr ? ' %' : '%'}`;
  const fmtFr = (v: number) => (fr ? fmt(v).replace('.', ',') : fmt(v));
  const dayLabel = (d: number) => `t=${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d) || 0}`;

  const carPoints = days.map((d, i) => `${x(i)},${y(d.cumulativeAbnormalReturnPct)}`).join(' ');
  const carLen = 1200;

  return (
    <section
      id="ipo-story"
      aria-labelledby="ipo-story-heading"
      className="border-t scroll-mt-20"
      style={{ borderColor: 'var(--lux-border)' }}
      data-testid="ipo-scroll-story"
    >
      <div ref={wrapRef} className={`dr-ipo-wrap${reduced ? ' is-static' : ''}`}>
        <div className="dr-ipo-sticky">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
                {fr ? 'ÉTUDE D’ÉVÉNEMENT · IPO CASH PLUS' : 'EVENT STUDY · CASH PLUS IPO'}
              </p>
              <h2 id="ipo-story-heading" className="font-display text-3xl sm:text-4xl font-medium mt-2" style={{ color: 'var(--lux-ink)' }}>
                {fr ? 'Lire les rendements anormaux, étape par étape' : 'Reading abnormal returns, step by step'}
              </h2>
              <ol className="dr-ipo-steps" aria-label={fr ? 'Étapes de l’étude' : 'Study steps'}>
                {steps.map((s, i) => (
                  <li key={i} className={`dr-ipo-step${i === step ? ' is-active' : ''}${i < step ? ' is-done' : ''}`} aria-current={i === step ? 'step' : undefined}>
                    <span className="dr-ipo-num font-mono">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="font-display text-xl">{s.t}</p>
                      <p className="text-sm leading-relaxed dr-ipo-desc">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => onSelectProject('ipo-cash-plus')}
                className="btn-luxury-outline mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              >
                {fr ? 'Ouvrir l’étude de cas complète' : 'Open the full case study'}
              </button>
            </div>

            <div className="lg:col-span-7">
              <figure className="dr-ipo-figure">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={
                    fr
                      ? `Graphique illustratif des rendements anormaux sur la fenêtre [-2, +2]. CAR[-2,+2] = ${fmtFr(res.carPct)}.`
                      : `Illustrative abnormal returns chart over the [-2, +2] window. CAR[-2,+2] = ${fmtFr(res.carPct)}.`
                  }
                >
                  {/* window band */}
                  <rect
                    x={PAD.l - 8}
                    y={PAD.t - 8}
                    width={W - PAD.l - PAD.r + 16}
                    height={H - PAD.t - PAD.b + 12}
                    className="dr-ipo-window"
                    rx={8}
                  />
                  <text x={PAD.l} y={PAD.t + 6} className="dr-ipo-axis">
                    {fr ? 'Fenêtre d’événement [-2, +2]' : 'Event window [-2, +2]'}
                  </text>
                  {/* zero line */}
                  <line x1={PAD.l - 4} x2={W - PAD.r + 4} y1={y(0)} y2={y(0)} className="dr-ipo-zero" />
                  {[yMin + 0.1, 0, yMax - 0.1].map((v, i) => (
                    <text key={i} x={PAD.l - 10} y={y(v) + 4} textAnchor="end" className="dr-ipo-axis">
                      {fmtFr(Number(v.toFixed(1)))}
                    </text>
                  ))}
                  {days.map((d, i) => (
                    <g key={d.day}>
                      <line
                        x1={x(i)}
                        x2={x(i)}
                        y1={PAD.t}
                        y2={H - PAD.b}
                        className={`dr-ipo-grid${d.day === 0 ? ' is-event' : ''}`}
                      />
                      <text x={x(i)} y={H - PAD.b + 22} textAnchor="middle" className={`dr-ipo-axis${d.day === 0 ? ' is-event' : ''}`}>
                        {dayLabel(d.day)}
                      </text>
                    </g>
                  ))}
                  {showBars &&
                    days.map((d, i) => {
                      const local = Math.min(1, Math.max(0, arReveal - i));
                      const top = Math.min(y(0), y(d.abnormalReturnPct));
                      const hgt = Math.abs(y(d.abnormalReturnPct) - y(0));
                      return (
                        <g key={`bar-${d.day}`} style={{ opacity: local }}>
                          <rect
                            x={x(i) - bw / 2}
                            y={d.abnormalReturnPct >= 0 ? y(0) - hgt * local : y(0)}
                            width={bw}
                            height={Math.max(0.5, hgt * local)}
                            className={d.abnormalReturnPct >= 0 ? 'dr-ipo-bar-pos' : 'dr-ipo-bar-neg'}
                            rx={3}
                          />
                          <text
                            x={x(i)}
                            y={d.abnormalReturnPct >= 0 ? top - 8 : top + hgt + 16}
                            textAnchor="middle"
                            className="dr-ipo-val"
                          >
                            {fmtFr(d.abnormalReturnPct)}
                          </text>
                        </g>
                      );
                    })}
                  {showCar && (
                    <g>
                      <polyline
                        points={carPoints}
                        className="dr-ipo-car"
                        style={{ strokeDasharray: carLen, strokeDashoffset: carLen * (1 - carReveal) }}
                      />
                      {days.map((d, i) => (
                        <circle
                          key={`c-${d.day}`}
                          cx={x(i)}
                          cy={y(d.cumulativeAbnormalReturnPct)}
                          r={4.5}
                          className="dr-ipo-car-dot"
                          style={{ opacity: carReveal >= (i + 0.5) / 5 ? 1 : 0 }}
                        />
                      ))}
                    </g>
                  )}
                  {step >= 2 && (
                    <text x={W - PAD.r} y={PAD.t + 6} textAnchor="end" className="dr-ipo-car-label">
                      CAR[-2,+2] = {fmtFr(res.carPct)}
                    </text>
                  )}
                </svg>
                <figcaption className="dr-ipo-caption">
                  <span className="dr-ipo-legend">
                    <span className="dr-ipo-swatch is-bar" aria-hidden="true" /> AR_t
                  </span>
                  <span className="dr-ipo-legend">
                    <span className="dr-ipo-swatch is-car" aria-hidden="true" /> CAR
                  </span>
                  <span>
                    {fr
                      ? 'Données pédagogiques illustratives — hors observations brutes Cash Plus (mêmes valeurs que le bac à sable de l’étude de cas).'
                      : 'Illustrative educational data — not the raw Cash Plus observations (same values as the case-study sandbox).'}
                  </span>
                </figcaption>
              </figure>

              <div className="overflow-x-auto mt-4">
                <table className="dr-ipo-table" data-testid="ipo-story-table">
                  <caption className="sr-only">
                    {fr ? 'Rendements illustratifs par séance de la fenêtre d’événement' : 'Illustrative returns per event-window day'}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">{fr ? 'Séance' : 'Day'}</th>
                      {days.map((d) => (
                        <th scope="col" key={d.day}>
                          {dayLabel(d.day)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">AR_t</th>
                      {days.map((d) => (
                        <td key={d.day}>{fmtFr(d.abnormalReturnPct)}</td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row">CAR</th>
                      {days.map((d) => (
                        <td key={d.day}>{fmtFr(d.cumulativeAbnormalReturnPct)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
