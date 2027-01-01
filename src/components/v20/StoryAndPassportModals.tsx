import React, { useEffect, useState } from 'react';
import { Award, Download, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { FinancialPassportState, PASSPORT_CARDS, computePassportSummary } from '../../engines/v20Engines';

/* ============================================================================
   1. INTERACTIVE FINANCIAL STORY (~90s DYNAMIC GUIDED TOUR)
   ============================================================================ */

interface InteractiveStoryModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onJumpToChapter: (hash: string) => void;
}

export const InteractiveStoryModal: React.FC<InteractiveStoryModalProps> = ({ open, onClose, lang, onJumpToChapter }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [actIdx, setActIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false); // Web Speech API strictly OFF by default

  const publishedCount = data.projects.filter((p) => p.status === 'published').length;
  const certCount = data.certifications.filter((c) => c.status === 'published').length;

  const acts = [
    {
      num: '01 / 05',
      title: fr ? 'Identité — Douae Rahmani' : 'Identity — Douae Rahmani',
      subtitle: fr
        ? 'Élève-ingénieure en 5e année Génie Financier, Actuariat & Finance (EMSI Tanger). 3e place au Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re).'
        : '5th-year Financial Engineering student (Actuarial Science & Finance, EMSI Tangier). 3rd Place at Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize).',
      hash: '#chapter-01',
    },
    {
      num: '02 / 05',
      title: fr ? 'Ma manière de penser' : 'How I Think',
      subtitle: fr
        ? `Six piliers structurants — Ingénierie Financière, Finance Quantitative, Actuariat, Risques, Data Analytics et FinTech — appuyés par Python, R, Excel, SPSS, Sage et SIMPL (${certCount} certifications).`
        : `Six core pillars — Financial Engineering, Quant Finance, Actuarial Science, Risk, Data Analytics, and FinTech — backed by Python, R, Excel, SPSS, Sage, and SIMPL (${certCount} certifications).`,
      hash: '#chapter-02',
    },
    {
      num: '03 / 05',
      title: fr ? 'Réalisations authentiques' : 'Authentic Achievements',
      subtitle: fr
        ? `${publishedCount} études de cas et stages documentés (IPO Cash Plus, Montage Financier, Diagnostic OCP, TMSA Tanger Med, DRI Tanger, STM), présentés du problème initial jusqu’à l’impact vérifié.`
        : `${publishedCount} authentic case studies and internships (IPO Cash Plus, Project Finance, OCP Diagnostic, TMSA Tanger Med, DRI Tangier, STM), presented from problem to verified impact.`,
      hash: '#chapter-03',
    },
    {
      num: '04 / 05',
      title: fr ? 'Démonstration financière interactive' : 'Interactive Financial Demonstration',
      subtitle: fr
        ? 'Testez la Séance Boursière en 90 secondes, la Financial Time Machine (Nominal vs Réel), la Sculpture Vivante 3D et l’audit de contrôle interne.'
        : 'Experience the 90-Second Market, Financial Time Machine (Nominal vs Real), Living 3D Sculpture, and Internal Control Audit.',
      hash: '#chapter-04',
    },
    {
      num: '05 / 05',
      title: fr ? 'Horizon Février 2027 — Stage PFE' : 'February 2027 Horizon — PFE Internship',
      subtitle: fr
        ? 'Disponible pour un stage PFE de 4 mois dès le 1er février 2027. Ouvrez le CV Digital ou l’enveloppe scellée DR pour échanger.'
        : 'Available for a 4-month PFE internship starting February 1, 2027. Open the Digital CV or the DR wax-sealed envelope to connect.',
      hash: '#contact',
    },
  ];

  useEffect(() => {
    if (!open || !playing) return;
    const id = window.setInterval(() => {
      setActIdx((prev) => (prev + 1) % acts.length);
    }, 18000); // 5 × 18s = 90s total guided story
    return () => window.clearInterval(id);
  }, [open, playing, acts.length]);

  useEffect(() => {
    if (!open || !voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(acts[actIdx].subtitle);
    u.lang = fr ? 'fr-FR' : 'en-US';
    window.speechSynthesis.speak(u);
    return () => window.speechSynthesis.cancel();
  }, [open, voiceOn, actIdx, fr]);

  if (!open) return null;
  const act = acts[actIdx];

  return (
    <div role="dialog" aria-modal="true" aria-label="Interactive Financial Story" className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/80 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-[30px] border border-[#C9A87C]/50 bg-gradient-to-br from-[#241A25] via-[#341D30] to-[#1A101C] p-6 text-[#FCF7FA] shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A87C]">INTERACTIVE FINANCIAL STORY · {act.num} (~90s)</span>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full border border-white/20 p-1.5 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-8">
          <h3 className="font-serif text-3xl font-medium text-[#FCF7FA]">{act.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[#E8D4DF]">{act.subtitle}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-5 grid grid-cols-5 gap-1.5">
          {acts.map((a, i) => (
            <button
              key={a.num}
              type="button"
              onClick={() => setActIdx(i)}
              aria-label={a.title}
              className={`h-1.5 rounded-full transition ${i <= actIdx ? 'bg-[#C9A87C]' : 'bg-white/15'}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setActIdx((i) => (i - 1 + acts.length) % acts.length)} aria-label="Previous" className="rounded-full border border-white/15 p-2 hover:bg-white/10">
              <SkipBack className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A87C] px-4 py-2 text-xs font-semibold text-[#241A25]">
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : (fr ? 'Lecture' : 'Play')}
            </button>
            <button type="button" onClick={() => setActIdx((i) => (i + 1) % acts.length)} aria-label="Next" className="rounded-full border border-white/15 p-2 hover:bg-white/10">
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              aria-label="Toggle narration"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-2 text-[11px] text-[#E9B5CF] hover:bg-white/10"
            >
              {voiceOn ? <Volume2 className="h-3.5 w-3.5 text-[#C9A87C]" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{voiceOn ? (fr ? 'Voix ON' : 'Voice ON') : (fr ? 'Voix OFF' : 'Voice OFF')}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToChapter(act.hash);
            }}
            className="rounded-full border border-[#C9A87C]/60 px-4 py-2 text-xs font-semibold text-[#C9A87C] hover:bg-[#C9A87C]/15"
          >
            {fr ? 'Aller à ce chapitre →' : 'Go to chapter →'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. MY FINANCIAL PASSPORT (P4 — ROSE-GOLD DOWNLOADABLE PNG, NOT A CERTIFICATION)
   ============================================================================ */

interface FinancialPassportModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  passport: FinancialPassportState;
}

export const FinancialPassportModal: React.FC<FinancialPassportModalProps> = ({ open, onClose, lang, passport }) => {
  const fr = lang === 'fr';
  const [visitorName, setVisitorName] = useState('');
  const summary = computePassportSummary(passport);

  if (!open) return null;

  const downloadPassportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1100;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1100, 680);
    grad.addColorStop(0, '#241A25');
    grad.addColorStop(0.5, '#3E1C32');
    grad.addColorStop(1, '#1E1320');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1100, 680);

    ctx.strokeStyle = '#C9A87C';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 1036, 616);

    ctx.fillStyle = '#C9A87C';
    ctx.font = '600 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DR — THE ART OF FINANCIAL INTELLIGENCE · MY FINANCIAL PASSPORT', 550, 105);

    ctx.fillStyle = '#FCF7FA';
    ctx.font = 'italic 46px Georgia, serif';
    ctx.fillText(visitorName.trim() || (fr ? 'Explorateur invité' : 'Guest Explorer'), 550, 195);

    ctx.fillStyle = '#E9B5CF';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Score ludique : ${summary.score}/100 · ${summary.count}/${summary.total} concepts explorés · ${passport.projectsViewed.length} projet(s) consulté(s)`, 550, 265);

    ctx.fillStyle = '#FCF7FA';
    ctx.font = '18px monospace';
    const labels = PASSPORT_CARDS.filter((c) => passport.collected.includes(c.id)).map((c) => (fr ? c.titleFr : c.titleEn));
    ctx.fillText(labels.length ? labels.join('  ✦  ') : (fr ? 'Début d’exploration' : 'Exploration started'), 550, 355);

    ctx.fillStyle = '#C9A87C';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Where numbers become art, and intelligence becomes an experience.', 550, 520);

    ctx.fillStyle = '#E9B5CF';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(fr ? 'Souvenir pédagogique interactif — Ne constitue pas une certification professionnelle.' : 'Interactive pedagogical souvenir — Not a professional certification.', 550, 595);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'DR-Financial-Passport.png';
    a.click();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="My Financial Passport" className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/80 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-[30px] border border-[#C9A87C]/55 bg-[#241A25] p-6 text-[#FCF7FA] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A87C]">
            <Award className="h-4 w-4" />
            MY FINANCIAL PASSPORT · {summary.count}/{summary.total} ({summary.score}/100)
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full border border-white/20 p-1.5 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PASSPORT_CARDS.map((c) => {
            const owned = passport.collected.includes(c.id);
            return (
              <div key={c.id} className={`rounded-2xl border p-3 ${owned ? 'border-[#C9A87C] bg-[#C9A87C]/15' : 'border-white/10 bg-white/[0.03] opacity-65'}`}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{fr ? c.titleFr : c.titleEn}</span>
                  <span className="font-mono text-[10px] text-[#C9A87C]">{owned ? '✦ Collectée' : '○ À explorer'}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#E9B5CF]">{fr ? c.conceptFr : c.conceptEn}</div>
              </div>
            );
          })}
        </div>

        {summary.nextMissing && (
          <p className="mt-3 text-xs text-[#E8D4DF]">
            {fr
              ? `Recommandation suivante : explorez « ${summary.nextMissing.titleFr} » (${summary.nextMissing.conceptFr}).`
              : `Next recommendation: explore "${summary.nextMissing.titleEn}" (${summary.nextMissing.conceptEn}).`}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <input
            type="text"
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder={fr ? 'Votre nom (optionnel, généré en local)' : 'Your name (optional, client-side only)'}
            className="min-w-[220px] flex-1 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs text-[#FCF7FA] placeholder-[#E9B5CF]/70"
          />
          <button
            type="button"
            onClick={downloadPassportPng}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A87C] px-4 py-2 text-xs font-semibold text-[#241A25] hover:bg-[#d8bc95]"
          >
            <Download className="h-3.5 w-3.5" />
            {fr ? 'Télécharger le Passeport PNG' : 'Download PNG Passport'}
          </button>
        </div>

        <p className="mt-3 font-mono text-[10px] text-[#E9B5CF]">
          {fr ? 'Souvenir pédagogique sans compte — ne constitue pas une certification professionnelle.' : 'Account-free pedagogical souvenir — NOT a professional certification.'}
        </p>
      </div>
    </div>
  );
};
