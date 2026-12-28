import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  KeyRound,
  Linkedin,
  Lock,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { Lang } from '../data/types';
import { VAULT_FRAGMENTS, VaultFragmentId } from '../utils/gamification';

interface SecretVaultProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  collectedFragments: VaultFragmentId[];
  onNavigate: (sectionId: string) => void;
}

export const SecretVault: React.FC<SecretVaultProps> = ({
  open,
  onClose,
  lang,
  collectedFragments,
  onNavigate,
}) => {
  const unlocked = collectedFragments.length >= VAULT_FRAGMENTS.length;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [volatility, setVolatility] = useState<number>(22); // %
  const [horizon, setHorizon] = useState<number>(10); // years
  const [stress, setStress] = useState<number>(1.35);
  const [yaw, setYaw] = useState<number>(0.65);
  const [pitch, setPitch] = useState<number>(0.48);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  // Interactive 3D-Projected Actuarial Risk Surface Canvas
  useEffect(() => {
    if (!open || !unlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background radial glow
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.6);
      bg.addColorStop(0, 'rgba(236, 72, 153, 0.16)');
      bg.addColorStop(0.55, 'rgba(6, 182, 212, 0.08)');
      bg.addColorStop(1, 'rgba(2, 6, 23, 1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const gridN = 16;
      const rotY = yaw + (reduced ? 0 : Math.sin(phase) * 0.18);
      const rotX = pitch;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = (nx: number, ny: number, nz: number) => {
        // Rotate Y then X
        const x1 = nx * cosY - nz * sinY;
        const z1 = nx * sinY + nz * cosY;
        const y2 = ny * cosX - z1 * sinX;
        const z2 = ny * sinX + z1 * cosX;
        const scale = 290 / (4.1 - z2);
        return {
          x: w * 0.5 + x1 * scale,
          y: h * 0.56 - y2 * scale,
        };
      };

      const pts: { x: number; y: number; zVal: number }[][] = [];
      for (let i = 0; i <= gridN; i++) {
        pts[i] = [];
        const u = i / gridN; // horizon 0..1
        for (let j = 0; j <= gridN; j++) {
          const v = j / gridN; // vol 0..1
          const nx = (u - 0.5) * 2.5;
          const nz = (v - 0.5) * 2.5;
          const riskHeight =
            Math.sqrt(0.15 + u * (horizon / 10)) *
            (0.25 + v * (volatility / 24)) *
            stress *
            (0.85 + 0.15 * Math.sin(u * 4 + v * 3 + phase * 1.2));
          const ny = riskHeight * 0.85 - 0.45;
          const p = project(nx, ny, nz);
          pts[i][j] = { x: p.x, y: p.y, zVal: riskHeight };
        }
      }

      // Draw mesh lines
      for (let i = 0; i <= gridN; i++) {
        ctx.beginPath();
        for (let j = 0; j <= gridN; j++) {
          const p = pts[i][j];
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = `rgba(6, 182, 212, ${0.28 + (i / gridN) * 0.45})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      for (let j = 0; j <= gridN; j++) {
        ctx.beginPath();
        for (let i = 0; i <= gridN; i++) {
          const p = pts[i][j];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = `rgba(236, 72, 153, ${0.24 + (j / gridN) * 0.48})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      if (!reduced) {
        phase += 0.014;
        animId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [open, unlocked, volatility, horizon, stress, yaw, pitch]);

  if (!open) return null;

  const peakVar95 = (1.645 * (volatility / 100) * Math.sqrt(horizon) * stress * 100).toFixed(1);
  const tailCvar = (2.063 * (volatility / 100) * Math.sqrt(horizon) * stress * 100).toFixed(1);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('rahmani.douae2005@gmail.com').catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Unlock My Portfolio — Secret Vault"
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-fuchsia-500/35 bg-slate-950 text-white shadow-2xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/35 text-fuchsia-300 text-[11px] font-mono uppercase tracking-wider">
              {unlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>UNLOCK MY PORTFOLIO · {collectedFragments.length}/{VAULT_FRAGMENTS.length}</span>
            </div>
            <h2 className="mt-2 text-2xl font-display font-bold">
              {unlocked
                ? lang === 'fr'
                  ? 'Coffre Numérique Déverrouillé — Surface Actuarielle 3D'
                  : 'Digital Vault Unlocked — 3D Actuarial Risk Surface'
                : lang === 'fr'
                ? 'Le Coffre Numérique Secret'
                : 'The Secret Digital Vault'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
            className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              {lang === 'fr'
                ? 'Trouvez les 5 fragments de clé dissimulés dans les sections clés du portfolio pour déverrouiller la Surface de Risque Actuariel 3D interactive et l’accès rapide recruteur. (Tout le contenu professionnel reste librement accessible sans ce jeu.)'
                : 'Discover all 5 key fragments tucked across the portfolio’s real sections to unlock the interactive 3D Actuarial Risk Surface and recruiter fast-track. (All professional content remains freely accessible without playing.)'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VAULT_FRAGMENTS.map((frag) => {
                const found = collectedFragments.includes(frag.id);
                return (
                  <div
                    key={frag.id}
                    className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 ${
                      found
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
                        <KeyRound className={`w-3.5 h-3.5 ${found ? 'text-emerald-400' : 'text-fuchsia-400'}`} />
                        <span className={found ? 'text-emerald-300' : 'text-white'}>{frag.label[lang]}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{frag.clue[lang]}</p>
                    </div>
                    {!found && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate(frag.sectionId);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-fuchsia-500/40 text-fuchsia-300 text-[11px] font-mono shrink-0 hover:bg-fuchsia-500/15"
                      >
                        {lang === 'fr' ? 'Aller' : 'Go'} <ArrowRight className="w-3 h-3 inline" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5" data-testid="secret-vault-unlocked">
            <div className="rounded-2xl border border-fuchsia-500/30 bg-slate-900/70 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono uppercase text-fuchsia-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'fr'
                      ? 'Surface 3D Risque × Horizon × Volatilité (déplacez la souris pour incliner)'
                      : '3D Risk × Horizon × Volatility Surface (move pointer to tilt)'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="text-cyan-300">Peak VaR 95%: {peakVar95}%</span>
                  <span className="text-fuchsia-300">Tail CVaR: {tailCvar}%</span>
                </div>
              </div>

              <canvas
                ref={canvasRef}
                width={640}
                height={260}
                data-testid="vault-3d-canvas"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const rx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ry = (e.clientY - rect.top) / rect.height - 0.5;
                  setYaw(0.65 + rx * 1.1);
                  setPitch(0.48 + ry * 0.6);
                }}
                className="w-full h-56 sm:h-64 rounded-xl border border-slate-800 cursor-grab"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-300">{lang === 'fr' ? 'Volatilité σ' : 'Volatility σ'}</span>
                    <span className="text-cyan-300">{volatility}%</span>
                  </div>
                  <input type="range" min={8} max={45} value={volatility} onChange={(e) => setVolatility(Number(e.target.value))} className="w-full accent-cyan-400" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-300">{lang === 'fr' ? 'Horizon T' : 'Horizon T'}</span>
                    <span className="text-fuchsia-300">{horizon} {lang === 'fr' ? 'ans' : 'yrs'}</span>
                  </div>
                  <input type="range" min={1} max={15} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} className="w-full accent-fuchsia-400" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-slate-300">{lang === 'fr' ? 'Multiplicateur Stress' : 'Stress Multiplier'}</span>
                    <span className="text-amber-300">{stress.toFixed(2)}×</span>
                  </div>
                  <input type="range" min={1} max={2} step={0.05} value={stress} onChange={(e) => setStress(Number(e.target.value))} className="w-full accent-amber-400" />
                </label>
              </div>
            </div>

            {/* Exclusive Recruiter Fast-Track + Note */}
            <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 space-y-3">
              <div className="text-xs font-mono uppercase text-cyan-300">
                {lang === 'fr' ? 'Note personnelle & Accès rapide Recruteur' : 'Personal Note & Recruiter Fast-Track'}
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {lang === 'fr'
                  ? 'Bravo d’avoir exploré l’ensemble du portfolio ! Je suis Douae Rahmani, élève-ingénieure en 5e année Génie Financier (option Actuariat & Finance) à l’EMSI Tanger, lauréate 3e place aux Olympiades du Forum Assur’Carrière (FMA) et disponible dès le 1er février 2027 pour un stage PFE de 4 mois.'
                  : 'Congratulations on exploring the entire portfolio! I am Douae Rahmani, 5th-year Financial Engineering student (Actuarial Science & Finance) at EMSI Tangier, 3rd place laureate at the Forum Assur’Carrière Olympiads (FMA), available from February 1, 2027 for a 4-month PFE internship.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`${import.meta.env.BASE_URL}CV_Douae_RAHMANI.pdf`}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'fr' ? 'Télécharger le CV (PDF)' : 'Download CV (PDF)'}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs font-semibold hover:border-cyan-400"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? (lang === 'fr' ? 'Email copié' : 'Email Copied') : 'rahmani.douae2005@gmail.com'}</span>
                </button>
                <a
                  href="https://www.linkedin.com/in/douae-rahmani-706a262aa/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs font-semibold hover:border-cyan-400"
                >
                  <Linkedin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecretVault;
