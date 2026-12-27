import React, { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Compass,
  Crown,
  FileText,
  FolderKanban,
  KeyRound,
  Lock,
  Mail,
  RotateCw,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { Lang } from '../data/types';
import {
  ManagedCertification,
  ManagedProfile,
  ManagedProject,
  ManagedSkill,
} from '../store/PortfolioStore';
import {
  ALL_FRAGMENT_IDS,
  ALL_KEY_IDS,
  ALL_SKILL_CARD_IDS,
  CINEMATIC_SPACES,
  CinematicSpaceId,
  INTERIOR_SPACES,
  TOWER_HOTSPOTS,
  TowerHotspot,
} from './cinematicConfig';

/* ============================================================
   1. VISUAL SECRET VAULT LOCK-RING PUZZLE (Zero Finance Jargon)
   ============================================================ */
interface VaultPuzzleModalProps {
  lang: Lang;
  keysCount: number;
  fragmentsCount: number;
  vaultUnlocked: boolean;
  onUnlock: () => void;
  onClose: () => void;
  onOpenCv: () => void;
}

export const VaultPuzzleModal: React.FC<VaultPuzzleModalProps> = ({
  lang,
  keysCount,
  fragmentsCount,
  vaultUnlocked,
  onUnlock,
  onClose,
  onOpenCv,
}) => {
  // 3 rose-gold rings starting offset by 1, 2, 3 steps (out of 4 -> 0 is aligned!)
  const [rings, setRings] = useState<[number, number, number]>([1, 2, 3]);

  const rotateRing = (idx: 0 | 1 | 2) => {
    setRings((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[idx] = (next[idx] + 1) % 4;
      if (next[0] === 0 && next[1] === 0 && next[2] === 0) {
        setTimeout(() => onUnlock(), 220);
      }
      return next;
    });
  };

  const allAligned = rings[0] === 0 && rings[1] === 0 && rings[2] === 0;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-midnight-950/75 backdrop-blur-md p-4"
      data-testid="vault-puzzle-modal"
    >
      <div className="w-full max-w-md rounded-3xl border border-champagne/40 bg-midnight-950/95 p-6 text-ivory shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-champagne">
              {vaultUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {lang === 'fr' ? 'THE SECRET VAULT · ÉNIGME ROSE GOLD' : 'THE SECRET VAULT · ROSE-GOLD PUZZLE'}
            </span>
            <h3 className="font-display text-xl font-semibold text-ivory mt-1">
              {vaultUnlocked
                ? lang === 'fr'
                  ? 'Coffre Secret DR Déverrouillé !'
                  : 'DR Secret Vault Unlocked!'
                : lang === 'fr'
                  ? 'Aligne les 3 anneaux sur le sommet ★'
                  : 'Align all 3 rings to the top ★'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault puzzle"
            className="p-2 rounded-full border border-sigpink/30 text-ballet hover:bg-burgundy/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!vaultUnlocked ? (
          <>
            <p className="text-xs text-ballet/85 leading-relaxed">
              {lang === 'fr'
                ? 'Clique sur chaque anneau rose gold pour aligner son diamant champagne en haut (12h) — aucune connaissance financière requise !'
                : 'Click each rose-gold ring to align its champagne diamond to the top (12 o’clock) — no financial knowledge needed!'}
            </p>

            {/* Visual Concentric Rings */}
            <div className="relative mx-auto w-52 h-52 flex items-center justify-center">
              <div className="absolute -top-2 text-champagne text-sm font-bold">★</div>
              {([0, 1, 2] as const).map((idx) => {
                const size = idx === 0 ? 196 : idx === 1 ? 142 : 90;
                const deg = rings[idx] * 90;
                const aligned = rings[idx] === 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`vault-ring-${idx}`}
                    onClick={() => rotateRing(idx)}
                    style={{
                      width: size,
                      height: size,
                      transform: `rotate(${deg}deg)`,
                    }}
                    className={`absolute rounded-full border-2 transition-transform duration-300 flex items-start justify-center cursor-pointer ${
                      aligned
                        ? 'border-champagne bg-champagne/10 shadow-[0_0_20px_rgba(217,183,140,0.45)]'
                        : 'border-sigpink/70 bg-burgundy/20 hover:border-champagne'
                    }`}
                  >
                    <span
                      className={`-mt-2 w-3.5 h-3.5 rounded-full border-2 border-midnight-950 ${
                        aligned ? 'bg-champagne' : 'bg-sigpink'
                      }`}
                    />
                  </button>
                );
              })}
              <div className="pointer-events-none z-10 w-12 h-12 rounded-full bg-gradient-to-br from-burgundy to-deeprose border border-champagne/70 flex items-center justify-center font-display italic font-bold text-champagne text-sm">
                DR
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {([0, 1, 2] as const).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`vault-ring-btn-${idx}`}
                  onClick={() => rotateRing(idx)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all inline-flex items-center justify-center gap-1.5 ${
                    rings[idx] === 0
                      ? 'bg-champagne/20 border-champagne text-champagne'
                      : 'bg-midnight-900/70 border-sigpink/30 text-ballet hover:border-champagne/60'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {lang === 'fr' ? `Anneau ${idx + 1}` : `Ring ${idx + 1}`}
                  {rings[idx] === 0 ? ' ✓' : ''}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-sigpink/20 text-[11px] text-ballet/80">
              <span>
                {lang === 'fr'
                  ? `Clés : ${keysCount}/3 · Fragments DR : ${fragmentsCount}/4`
                  : `Keys: ${keysCount}/3 · DR Fragments: ${fragmentsCount}/4`}
              </span>
              {keysCount >= 3 || allAligned ? (
                <button
                  type="button"
                  data-testid="vault-instant-unlock-btn"
                  onClick={onUnlock}
                  className="px-3.5 py-1.5 rounded-full bg-champagne text-midnight-950 font-semibold text-xs"
                >
                  {lang === 'fr' ? 'Déverrouiller avec les Clés' : 'Unlock with Keys'}
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-champagne/40 bg-gradient-to-br from-burgundy/55 to-midnight-900/90 p-4 space-y-2">
              <div className="flex items-center gap-2 text-champagne text-xs font-mono uppercase">
                <Crown className="w-4 h-4" />
                {lang === 'fr' ? 'RÉCOMPENSE EXCLUSIVE DÉBLOQUÉE' : 'EXCLUSIVE REWARD UNLOCKED'}
              </div>
              <p className="text-sm text-ivory leading-relaxed">
                {lang === 'fr'
                  ? 'Bravo ! La porte champagne du Coffre Secret est ouverte. Tu viens de débloquer le passeport VIP « Pink Intelligence Empire » de Douae Rahmani — Ingénieure Financière & Actuariat, lauréate 3e place du Forum Assur’Carrière 2026.'
                  : 'Well done! The champagne-gold Secret Vault door is now open. You unlocked Douae Rahmani’s VIP “Pink Intelligence Empire” passport — Financial Engineering & Actuarial Science, 3rd Place Winner at Forum Assur’Carrière 2026.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCv();
                }}
                className="py-2.5 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Ouvrir le CV Dynamique' : 'Open Dynamic CV'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 rounded-xl bg-burgundy/70 border border-sigpink/40 text-ivory text-xs font-semibold"
              >
                {lang === 'fr' ? 'Continuer la visite' : 'Continue Tour'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================
   2. INVENTORY & DISCOVERY PROGRESS MODAL
   ============================================================ */
interface InventoryModalProps {
  lang: Lang;
  collectedKeys: string[];
  collectedFragments: string[];
  collectedSkillCards: string[];
  visitedSpaces: string[];
  vaultUnlocked: boolean;
  onClose: () => void;
  onGoToVault: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  lang,
  collectedKeys,
  collectedFragments,
  collectedSkillCards,
  visitedSpaces,
  vaultUnlocked,
  onClose,
  onGoToVault,
}) => {
  const pct = Math.min(
    100,
    Math.round(
      ((collectedKeys.length +
        collectedFragments.length +
        collectedSkillCards.length +
        Math.min(8, visitedSpaces.length) +
        (vaultUnlocked ? 2 : 0)) /
        20) *
        100
    )
  );

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-midnight-950/75 backdrop-blur-md p-4"
      data-testid="inventory-modal"
    >
      <div className="w-full max-w-lg rounded-3xl border border-sigpink/35 bg-midnight-950/95 p-6 text-ivory shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-champagne">
              DR · PLAY MY WORLD
            </span>
            <h3 className="font-display text-xl font-semibold text-ivory">
              {lang === 'fr' ? 'Inventaire & Progression' : 'Inventory & Discovery Progress'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inventory"
            className="p-2 rounded-full border border-sigpink/30 text-ballet hover:bg-burgundy/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-ballet">
            <span>{lang === 'fr' ? 'Découverte globale' : 'Overall Discovery'}</span>
            <span className="font-mono text-champagne font-semibold">{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-midnight-900 overflow-hidden border border-sigpink/20">
            <div
              className="h-full bg-gradient-to-r from-sigpink via-champagne to-ballet transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-sigpink/25 bg-midnight-900/70 p-3">
            <div className="flex items-center gap-1.5 text-champagne text-xs font-semibold">
              <KeyRound className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Clés Rose Gold' : 'Rose-Gold Keys'}
            </div>
            <div className="font-display text-2xl font-bold mt-1">
              {collectedKeys.length}/{ALL_KEY_IDS.length}
            </div>
            <p className="text-[10px] text-ballet/75 mt-0.5">Lobby · F12 · F18</p>
          </div>

          <div className="rounded-2xl border border-sigpink/25 bg-midnight-900/70 p-3">
            <div className="flex items-center gap-1.5 text-sigpink text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Monogramme DR' : 'DR Monogram'}
            </div>
            <div className="font-display text-2xl font-bold mt-1">
              {collectedFragments.length}/{ALL_FRAGMENT_IDS.length}
            </div>
            <p className="text-[10px] text-ballet/75 mt-0.5">
              {collectedFragments.length === ALL_FRAGMENT_IDS.length
                ? lang === 'fr'
                  ? 'Complet ✓'
                  : 'Complete ✓'
                : lang === 'fr'
                  ? 'À reconstituer'
                  : 'Collect all 4'}
            </p>
          </div>

          <div className="rounded-2xl border border-sigpink/25 bg-midnight-900/70 p-3">
            <div className="flex items-center gap-1.5 text-ballet text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Cartes Skills' : 'Skill Cards'}
            </div>
            <div className="font-display text-2xl font-bold mt-1">
              {collectedSkillCards.length}/{ALL_SKILL_CARD_IDS.length}
            </div>
            <p className="text-[10px] text-ballet/75 mt-0.5">F18 · F42 · F48</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-sigpink/20">
          <span className="text-xs text-ballet/80">
            {lang === 'fr'
              ? `Salles explorées : ${Math.min(8, visitedSpaces.length)}/8`
              : `Rooms explored: ${Math.min(8, visitedSpaces.length)}/8`}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToVault();
            }}
            className="px-4 py-2 rounded-full bg-champagne text-midnight-950 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {vaultUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {lang === 'fr' ? 'Aller au Coffre Secret (F36)' : 'Go to Secret Vault (F36)'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   3. INTERACTIVE OBJECT INSPECTOR (Elevator / KPI / Dossier / Diploma)
   ============================================================ */
export type InspectorPayload =
  | { kind: 'elevator' }
  | { kind: 'computer'; spaceId: CinematicSpaceId }
  | { kind: 'dossier'; project: ManagedProject }
  | { kind: 'diploma'; cert: ManagedCertification }
  | { kind: 'skill-card'; skill: ManagedSkill | null; label: string };

interface ObjectInspectorModalProps {
  lang: Lang;
  payload: InspectorPayload;
  projectsCount: number;
  certsCount: number;
  skillsCount: number;
  activeSpace: CinematicSpaceId;
  onClose: () => void;
  onSelectSpace: (spaceId: CinematicSpaceId) => void;
  onOpenProject: (projectId: string) => void;
  onOpenDynamicCv: () => void;
}

export const ObjectInspectorModal: React.FC<ObjectInspectorModalProps> = ({
  lang,
  payload,
  projectsCount,
  certsCount,
  skillsCount,
  activeSpace,
  onClose,
  onSelectSpace,
  onOpenProject,
  onOpenDynamicCv,
}) => {
  const [vol, setVol] = useState(20);
  const var95 = useMemo(() => (1.645 * (vol / 100) * 100000).toFixed(0), [vol]);
  const var99 = useMemo(() => (2.326 * (vol / 100) * 100000).toFixed(0), [vol]);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-midnight-950/70 backdrop-blur-md p-4"
      data-testid="object-inspector-modal"
    >
      <div className="w-full max-w-md rounded-3xl border border-sigpink/35 bg-midnight-950/95 p-5 text-ivory shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-champagne">
              {payload.kind === 'elevator'
                ? lang === 'fr'
                  ? 'ASCENSEUR PANORAMIQUE VITRÉ'
                  : 'PANORAMIC GLASS ELEVATOR'
                : payload.kind === 'computer'
                  ? 'LIVE FINANCIAL TERMINAL'
                  : payload.kind === 'dossier'
                    ? lang === 'fr'
                      ? 'DOSSIER PROJET SYNCHRONISÉ'
                      : 'LIVE PROJECT DOSSIER'
                    : payload.kind === 'diploma'
                      ? lang === 'fr'
                        ? 'CERTIFICATION VÉRIFIÉE'
                        : 'VERIFIED CERTIFICATION'
                      : lang === 'fr'
                        ? 'CARTE COMPÉTENCE COLLECTÉE'
                        : 'SKILL CARD COLLECTED'}
            </span>
            <h3 className="font-display text-lg font-semibold text-ivory mt-0.5">
              {payload.kind === 'elevator'
                ? lang === 'fr'
                  ? 'Choisis ton étage'
                  : 'Select Your Floor'
                : payload.kind === 'computer'
                  ? lang === 'fr'
                    ? 'Dashboard Financier & Risques Live'
                    : 'Live Financial & Risk Dashboard'
                  : payload.kind === 'dossier'
                    ? payload.project.title[lang]
                    : payload.kind === 'diploma'
                      ? payload.cert.title[lang]
                      : payload.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="p-2 rounded-full border border-sigpink/30 text-ballet hover:bg-burgundy/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {payload.kind === 'elevator' && (
          <div className="grid grid-cols-2 gap-2">
            {CINEMATIC_SPACES.map((sp) => (
              <button
                key={sp.id}
                type="button"
                data-testid={`elevator-floor-${sp.id}`}
                onClick={() => {
                  onSelectSpace(sp.id);
                  onClose();
                }}
                className={`text-left px-3 py-2.5 rounded-xl border transition-all ${
                  activeSpace === sp.id
                    ? 'bg-burgundy/75 border-champagne text-ivory'
                    : 'bg-midnight-900/70 border-sigpink/20 text-ballet hover:border-sigpink/60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-champagne">
                  <span>{sp.floor}</span>
                  <Building2 className="w-3 h-3" />
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{sp.title[lang]}</div>
              </button>
            ))}
          </div>
        )}

        {payload.kind === 'computer' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-midnight-900/80 border border-sigpink/20 p-2.5 text-center">
                <div className="font-display text-xl font-bold text-sigpink">{projectsCount}</div>
                <div className="text-[10px] text-ballet/75">{lang === 'fr' ? 'Projets' : 'Projects'}</div>
              </div>
              <div className="rounded-xl bg-midnight-900/80 border border-champagne/25 p-2.5 text-center">
                <div className="font-display text-xl font-bold text-champagne">{certsCount}</div>
                <div className="text-[10px] text-ballet/75">{lang === 'fr' ? 'Certifs' : 'Certs'}</div>
              </div>
              <div className="rounded-xl bg-midnight-900/80 border border-sigpink/20 p-2.5 text-center">
                <div className="font-display text-xl font-bold text-ballet">{skillsCount}</div>
                <div className="text-[10px] text-ballet/75">Skills</div>
              </div>
            </div>

            <div className="rounded-2xl border border-sigpink/25 bg-midnight-900/70 p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-ballet">{lang === 'fr' ? 'Volatilité simulée (σ)' : 'Simulated Volatility (σ)'}</span>
                <span className="font-mono text-champagne font-semibold">{vol}%</span>
              </div>
              <input
                type="range"
                min={8}
                max={45}
                value={vol}
                onChange={(e) => setVol(Number(e.target.value))}
                className="w-full accent-[#E88DB2]"
              />
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="rounded-lg bg-midnight-950/80 px-2.5 py-1.5 border border-sigpink/20">
                  VaR 95% : <span className="text-champagne">{var95} MAD</span>
                </div>
                <div className="rounded-lg bg-midnight-950/80 px-2.5 py-1.5 border border-sigpink/20">
                  VaR 99% : <span className="text-sigpink">{var99} MAD</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDynamicCv();
              }}
              className="w-full py-2.5 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Consulter le CV Dynamique' : 'Open Dynamic CV'}
            </button>
          </div>
        )}

        {payload.kind === 'dossier' && (
          <div className="space-y-3">
            <p className="text-xs text-ballet/90 leading-relaxed">{payload.project.tagline[lang]}</p>
            <div className="flex flex-wrap gap-1.5">
              {payload.project.tools.slice(0, 5).map((tool) => (
                <span
                  key={tool}
                  className="px-2.5 py-1 rounded-full bg-burgundy/40 border border-sigpink/30 text-[10px] font-mono text-ballet"
                >
                  {tool}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProject(payload.project.id);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-deeprose to-burgundy border border-champagne/40 text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <FolderKanban className="w-3.5 h-3.5 text-champagne" />
              {lang === 'fr' ? 'Ouvrir l’étude de cas complète' : 'Open Full Case Study'}
            </button>
          </div>
        )}

        {payload.kind === 'diploma' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-champagne/30 bg-midnight-900/75 p-3.5 space-y-1.5">
              <div className="text-xs font-semibold text-champagne">{payload.cert.issuer}</div>
              <p className="text-xs text-ballet/85 leading-relaxed">
                {payload.cert.summary[lang]}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold"
            >
              {lang === 'fr' ? 'Parfait, continuer' : 'Great, Continue'}
            </button>
          </div>
        )}

        {payload.kind === 'skill-card' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-champagne/40 bg-gradient-to-br from-burgundy/50 to-midnight-900/90 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-champagne shrink-0" />
              <div className="text-xs text-ivory leading-relaxed">
                {lang === 'fr'
                  ? 'Carte ajoutée à ton inventaire ! Chaque salle de la tour met en valeur une facette du parcours d’ingénieure financière de Douae.'
                  : 'Card added to your inventory! Every room in the tower highlights a facet of Douae’s financial engineering journey.'}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold"
            >
              {lang === 'fr' ? 'Continuer l’exploration' : 'Keep Exploring'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================
   4. FINALE IDENTITY CARD (Watch Mode Scene 10)
   ============================================================ */
interface FinaleCardProps {
  lang: Lang;
  profile: ManagedProfile;
  projectsCount: number;
  certsCount: number;
  onOpenCv: () => void;
  onGoProjects: () => void;
  onGoContact: () => void;
  onSwitchToPlay: () => void;
}

export const FinaleIdentityCard: React.FC<FinaleCardProps> = ({
  lang,
  profile,
  projectsCount,
  certsCount,
  onOpenCv,
  onGoProjects,
  onGoContact,
  onSwitchToPlay,
}) => (
  <div
    className="pointer-events-auto mx-auto max-w-xl rounded-3xl border border-champagne/50 bg-midnight-950/88 backdrop-blur-xl p-5 sm:p-6 text-ivory shadow-2xl space-y-4"
    data-testid="watch-finale-card"
  >
    <div className="flex items-center justify-between gap-3">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-champagne">
          <Crown className="w-3.5 h-3.5" />
          {lang === 'fr' ? 'SCÈNE FINALE · VISION ROOFTOP' : 'FINALE · VISION ROOFTOP'}
        </span>
        <h3 className="font-display text-2xl font-semibold text-ivory mt-0.5">{profile.name}</h3>
        <p className="text-xs text-ballet">{profile.role[lang]} · {profile.school[lang]}</p>
      </div>
      <div className="hidden sm:flex flex-col items-end text-right text-[11px] font-mono text-champagne">
        <span>{projectsCount} {lang === 'fr' ? 'Projets' : 'Projects'}</span>
        <span>{certsCount} {lang === 'fr' ? 'Certifs' : 'Certs'}</span>
      </div>
    </div>

    <div className="rounded-xl bg-burgundy/40 border border-sigpink/30 px-3.5 py-2 text-xs text-pearl">
      🏆 {profile.distinction.badge[lang]} — {profile.availabilityShort[lang]}
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <button
        type="button"
        onClick={onOpenCv}
        className="py-2.5 px-3 rounded-xl bg-champagne text-midnight-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <FileText className="w-3.5 h-3.5" />
        CV
      </button>
      <button
        type="button"
        onClick={onGoProjects}
        className="py-2.5 px-3 rounded-xl bg-deeprose text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <FolderKanban className="w-3.5 h-3.5" />
        {lang === 'fr' ? 'Projets' : 'Projects'}
      </button>
      <button
        type="button"
        onClick={onGoContact}
        className="py-2.5 px-3 rounded-xl bg-burgundy/80 border border-sigpink/40 text-ivory text-xs font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <Mail className="w-3.5 h-3.5" />
        Contact
      </button>
      <button
        type="button"
        onClick={onSwitchToPlay}
        className="py-2.5 px-3 rounded-xl bg-midnight-900 border border-champagne/40 text-champagne text-xs font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <Compass className="w-3.5 h-3.5" />
        {lang === 'fr' ? 'Jouer' : 'Play'}
      </button>
    </div>
  </div>
);

/* ============================================================
   5. 2D PANORAMIC GUIDED FALLBACK (Lite / Reduced-Motion / No WebGL)
   ============================================================ */
interface Panorama2DStageProps {
  lang: Lang;
  activeSpace: CinematicSpaceId;
  mode: 'intro' | 'watch' | 'play' | 'quick';
  collectedItems: Set<string>;
  onSelectSpace: (spaceId: CinematicSpaceId) => void;
  onTriggerHotspot: (hs: TowerHotspot) => void;
}

export const Panorama2DStage: React.FC<Panorama2DStageProps> = ({
  lang,
  activeSpace,
  mode,
  collectedItems,
  onSelectSpace,
  onTriggerHotspot,
}) => {
  const space = CINEMATIC_SPACES.find((s) => s.id === activeSpace) || CINEMATIC_SPACES[0];
  const spaceHotspots = TOWER_HOTSPOTS.filter((h) => h.spaceId === activeSpace);

  return (
    <div
      className="relative w-full h-full flex flex-col justify-center items-center p-6 sm:p-10 transition-all duration-700 overflow-y-auto"
      style={{ background: space.panoramaGradient }}
      data-testid="panorama-2d-stage"
    >
      <div className="max-w-3xl w-full rounded-3xl border border-champagne/35 bg-midnight-950/65 backdrop-blur-xl p-6 sm:p-8 text-ivory shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne/20 border border-champagne/40 text-champagne text-[11px] font-mono uppercase">
            {space.floor} · {lang === 'fr' ? 'PANORAMA 2D FLUIDE' : 'SMOOTH 2D PANORAMA'}
          </span>
          <span className="text-[11px] text-ballet/80 font-mono">
            {lang === 'fr' ? 'Mode léger / accessible sans WebGL' : 'Lightweight accessible mode'}
          </span>
        </div>

        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ivory">
            {space.title[lang]}
          </h3>
          <p className="text-sm text-champagne mt-1">{space.subtitle[lang]}</p>
          <p className="text-xs sm:text-sm text-ballet/90 mt-2 leading-relaxed">
            {space.description[lang]}
          </p>
        </div>

        {mode === 'play' && spaceHotspots.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-champagne">
              {lang === 'fr' ? 'Éléments lumineux à cliquer dans cette salle' : 'Glowing interactive elements in this room'}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {spaceHotspots.map((hs) => {
                const done = hs.itemId ? collectedItems.has(hs.itemId) : false;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    data-testid={`panorama-hotspot-${hs.id}`}
                    onClick={() => onTriggerHotspot(hs)}
                    className={`text-left px-3.5 py-2.5 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                      done
                        ? 'bg-champagne/15 border-champagne/40 text-champagne'
                        : 'bg-midnight-900/75 border-sigpink/45 text-ivory hover:border-champagne hover:bg-burgundy/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{hs.label[lang]}</div>
                      <div className="text-[10px] text-ballet/80">{hs.hint[lang]}</div>
                    </div>
                    <Sparkles className="w-4 h-4 text-champagne shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-sigpink/20 flex flex-wrap gap-1.5">
          {INTERIOR_SPACES.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => onSelectSpace(sp.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
                activeSpace === sp.id
                  ? 'bg-champagne text-midnight-950 border-champagne font-semibold'
                  : 'bg-midnight-900/60 text-ballet border-sigpink/25 hover:border-champagne/60'
              }`}
            >
              {sp.floor} · {sp.title[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
