import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Download, Mail, Pause, Play, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface LetterToTheFutureProps {
  lang: Lang;
  onDownloadCv: () => void;
  onExploreProjects: () => void;
  onConnect: () => void;
}

export const LetterToTheFutureV21: React.FC<LetterToTheFutureProps> = ({
  lang,
  onDownloadCv,
  onExploreProjects,
  onConnect,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [opened, setOpened] = useState(false);

  const letter = data.siteSettings.letterToFuture;
  const letterBody =
    (fr ? letter?.fr : letter?.en) ||
    (fr ? data.profile.summary.fr : data.profile.summary.en);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6">
      <div className="overflow-hidden rounded-[30px] border border-[#E9B5CF]/70 bg-gradient-to-br from-[#FAF5EF] via-[#FCF7FA] to-[#F5DCE7]/60 p-6 shadow-md sm:p-8 dark:border-white/15 dark:from-[#2B1D2D] dark:via-[#241A25] dark:to-[#321C2E]">
        <div className="text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
            A LETTER TO THE FUTURE
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#241A25] sm:text-3xl dark:text-[#FCF7FA]">
            {fr ? 'Un mot personnel avant de partir.' : 'A personal note before you go.'}
          </h3>
        </div>

        {!opened ? (
          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setOpened(true)}
              className="group relative flex w-full max-w-md flex-col items-center justify-center rounded-2xl border border-[#B76E91]/60 bg-gradient-to-br from-[#FCF7FA] to-[#F5DCE7] px-6 py-9 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg dark:border-[#C9A87C]/50 dark:from-[#341D30] dark:to-[#241A25]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C9A87C] bg-[#702D4B] font-serif text-lg font-semibold tracking-wider text-[#FCF7FA] shadow-md transition group-hover:scale-105">
                DR
              </span>
              <span className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#5C243E] dark:text-[#F5DCE7]">
                {fr ? 'Ouvrir la lettre de Douae' : 'Open Douae’s Letter'}
              </span>
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-[#E9B5CF]/70 bg-white/95 p-6 shadow-inner dark:border-white/15 dark:bg-[#1E1321]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E9B5CF]/40 pb-2.5 dark:border-white/10">
              <span className="font-serif text-base italic text-[#702D4B] dark:text-[#E9B5CF]">
                Douae Rahmani — DR · The Financial Muse
              </span>
              {letter && !letter.validatedByOwner && (
                <span className="rounded-full border border-[#B76E91]/50 bg-[#F5DCE7]/70 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#5C243E] dark:bg-white/10 dark:text-[#F5DCE7]">
                  {fr ? 'Texte issu du profil · éditable en Admin (à valider par Douae)' : 'Sourced from profile · editable in Admin'}
                </span>
              )}
            </div>
            <p className="font-serif text-base leading-relaxed text-[#241A25] sm:text-lg dark:text-[#FCF7FA]">
              “{letterBody}”
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onDownloadCv}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#702D4B] px-5 py-2.5 text-xs font-semibold text-[#FCF7FA] hover:bg-[#5C243E] dark:bg-[#C9A87C] dark:text-[#241A25]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download my CV</span>
              </button>
              <button
                type="button"
                onClick={onExploreProjects}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#702D4B]/55 px-5 py-2.5 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7]/60 dark:border-[#E9B5CF]/50 dark:text-[#FCF7FA]"
              >
                <span>Explore my projects</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onConnect}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#702D4B]/55 px-5 py-2.5 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7]/60 dark:border-[#E9B5CF]/50 dark:text-[#FCF7FA]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Let's connect</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MY STORY IN MOTION (~60s dynamic presentation driven 100% by PortfolioStore)
// ============================================================================

interface StoryInMotionV21Props {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onJumpToChapter: (hash: string) => void;
}

export const StoryInMotionV21: React.FC<StoryInMotionV21Props> = ({
  open,
  onClose,
  lang,
  onJumpToChapter,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const baseUrl = import.meta.env.BASE_URL || '/';

  const acts = useMemo(() => {
    const published = data.projects.filter((p) => p.status === 'published');
    return [
      {
        title: fr ? '01 · Identité — DR, The Financial Muse' : '01 · Identity — DR, The Financial Muse',
        durationSec: 12,
        target: '#chapter-01',
        subtitle: fr
          ? `${data.profile.name} — ${data.profile.role.fr}. 3e place au Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re).`
          : `${data.profile.name} — ${data.profile.role.en}. 3rd Place at Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize).`,
      },
      {
        title: fr ? '02 · Ma manière de penser' : '02 · The Way I Think',
        durationSec: 12,
        target: '#chapter-02',
        subtitle: fr
          ? 'Python, R, Excel, SPSS, Sage et SIMPL : chaque compétence est démontrée par une réalisation concrète et vérifiable.'
          : 'Python, R, Excel, SPSS, Sage, and SIMPL: every skill is backed by real, verifiable project proof.',
      },
      {
        title: fr ? '03 · Mes réalisations majeures' : '03 · What I Create',
        durationSec: 12,
        target: '#chapter-03',
        subtitle: fr
          ? `${published.length} projets et stages documentés, dont l’étude d’événement IPO Cash Plus (12 institutions financières), le Montage Financier et le Diagnostic OCP.`
          : `${published.length} documented projects and internships, including the Cash Plus IPO event study (12 financial institutions), Investment Financing, and OCP Diagnostic.`,
      },
      {
        title: fr ? '04 · The Financial Experience' : '04 · The Financial Experience',
        durationSec: 12,
        target: '#chapter-04',
        subtitle: fr
          ? 'Testez The Butterfly Effect, explorez Market City 3D/2D, voyagez dans la Time Machine ou résolvez The Financial Mystery.'
          : 'Explore The Butterfly Effect, Market City 3D/2D, the Financial Time Machine, or solve The Financial Mystery.',
      },
      {
        title: fr ? '05 · Stage PFE — Février 2027' : '05 · PFE Internship — February 2027',
        durationSec: 12,
        target: '#contact',
        subtitle: fr
          ? `Disponible pour un stage PFE de 4 mois dès le 1er février 2027. Turning numbers into possibilities.`
          : `Available for a 4-month PFE internship starting February 1, 2027. Turning numbers into possibilities.`,
      },
    ];
  }, [data, fr]);

  const [actIdx, setActIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  const act = acts[actIdx];

  useEffect(() => {
    if (!open || !playing) return;
    const t = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= act.durationSec) {
          setActIdx((i) => (i + 1 < acts.length ? i + 1 : 0));
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [open, playing, act.durationSec, acts.length]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/85 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-[#C9A87C]/50 bg-[#241A25] text-[#FCF7FA] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A87C]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>MY STORY IN MOTION · 60 S</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close story" className="rounded-full p-1 text-[#F5DCE7] hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 flex gap-1.5">
            {acts.map((a, i) => (
              <button
                key={a.title}
                type="button"
                aria-label={a.title}
                onClick={() => { setActIdx(i); setElapsed(0); }}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
              >
                <div
                  className="h-full bg-[#C9A87C] transition-all"
                  style={{ width: i < actIdx ? '100%' : i === actIdx ? `${(elapsed / a.durationSec) * 100}%` : '0%' }}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <img
              src={`${baseUrl}portrait-douae.webp`}
              alt="Douae Rahmani"
              className="h-14 w-14 shrink-0 rounded-full border border-[#C9A87C] object-cover object-top"
            />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E9B5CF]">
                ACT 0{actIdx + 1} / 0{acts.length} · ~60 S DYNAMIC TOUR
              </p>
              <h3 className="font-serif text-2xl font-medium">{act.title}</h3>
            </div>
          </div>

          <p className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm leading-relaxed text-[#FCF7FA]">
            {act.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A87C] px-4 py-2 text-xs font-semibold text-[#241A25]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? (fr ? 'Pause' : 'Pause') : (fr ? 'Reprendre' : 'Resume')}</span>
            </button>
            <button
              type="button"
              onClick={() => { onClose(); onJumpToChapter(act.target); }}
              className="rounded-full border border-[#E9B5CF]/50 px-4 py-2 text-xs font-semibold text-[#F5DCE7] hover:bg-white/10"
            >
              {fr ? 'Explorer ce chapitre →' : 'Explore this chapter →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
