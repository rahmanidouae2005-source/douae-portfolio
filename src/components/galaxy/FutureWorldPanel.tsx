import React, { useState } from 'react';
import { Compass, Download, FileText, Linkedin, Mail, Sparkles } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface Props {
  lang: Lang;
  questCompleted: boolean;
  collectedCount: number;
  totalArtifacts: number;
  finaleUnlocked: boolean;
  onOpenDynamicCv: () => void;
  onCompleteQuest: () => void;
}

export const FutureWorldPanel: React.FC<Props> = ({
  lang,
  questCompleted,
  collectedCount,
  totalArtifacts,
  finaleUnlocked,
  onOpenDynamicCv,
  onCompleteQuest,
}) => {
  const { data } = usePortfolioStore();
  const [visitorName, setVisitorName] = useState<string>('');
  const [compassAssembled, setCompassAssembled] = useState<boolean>(questCompleted);

  const timeline = data.timeline.filter((t) => t.status === 'published');

  const downloadCertificate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1200, 760);
    grad.addColorStop(0, '#1B0B17');
    grad.addColorStop(0.5, '#321226');
    grad.addColorStop(1, '#180914');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 760);

    ctx.strokeStyle = '#F2D5A7';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1128, 688);
    ctx.strokeStyle = 'rgba(232,180,200,0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, 1096, 656);

    ctx.fillStyle = '#F2D5A7';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DR — THE FINANCIAL GALAXY · GOLDEN HORIZON', 600, 130);

    ctx.fillStyle = '#FDF7F9';
    ctx.font = 'italic 54px Georgia, serif';
    ctx.fillText(lang === 'fr' ? 'Certificat d’Exploration' : 'Galaxy Explorer Certificate', 600, 225);

    ctx.fillStyle = '#E8B4C8';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(lang === 'fr' ? 'Décerné à' : 'Awarded to', 600, 300);

    ctx.fillStyle = '#F2D5A7';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(visitorName.trim() || (lang === 'fr' ? 'Explorateur de la Galaxie' : 'Financial Galaxy Explorer'), 600, 375);

    ctx.fillStyle = '#E6CAD7';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(
      lang === 'fr'
        ? 'Pour avoir exploré les 6 univers financiers (Market, Quant, Risk, Actuarial, Achievement, Future)'
        : 'For exploring all 6 financial worlds (Market, Quant, Risk, Actuarial, Achievement, Future)',
      600,
      455
    );

    ctx.fillStyle = '#D8B8C8';
    ctx.font = '18px monospace';
    ctx.fillText('DR FINANCIAL GALAXY — Where elegance meets financial intelligence.', 600, 620);
    ctx.fillText('Douae Rahmani · EMSI Tanger · 2027', 600, 660);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'DR-Financial-Galaxy-Certificate.png';
    a.click();
  };

  return (
    <div className="space-y-4">
      {/* Authentic Vision & 2027 Objective */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#F2D5A7]">
            {lang === 'fr' ? 'Vision & Ambitions Authentiques' : 'Authentic Vision & Ambitions'}
          </div>
          <h4 className="mt-1 text-base font-semibold text-[#FDF7F9]">
            {lang === 'fr'
              ? 'Stage PFE de 4 mois — Dès le 1er février 2027'
              : '4-Month PFE Internship — Starting February 1, 2027'}
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-[#E6CAD7]">
            {lang === 'fr'
              ? 'Élève-ingénieure en 5e année Génie Financier (option Actuariat & Finance, EMSI Tanger). Mon ambition : conjuguer rigueur quantitative, modélisation actuarielle et maîtrise des risques au service des institutions financières, banques, assurances et infrastructures.'
              : '5th-year Financial Engineering student (Actuarial Science & Finance track, EMSI Tangier). Combining quantitative rigor, actuarial modeling, and risk governance for financial institutions, banks, insurers, and infrastructure.'}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenDynamicCv}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2D5A7] px-4 py-2 text-xs font-semibold text-[#1B0D18] hover:bg-[#f7e2be]"
            >
              <FileText className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Ouvrir mon CV Digital' : 'Open Digital CV'}
            </button>
            <a
              href={`mailto:${data.profile.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#FDF7F9] hover:bg-white/10"
            >
              <Mail className="h-3.5 w-3.5 text-[#E8B4C8]" />
              {data.profile.email}
            </a>
            <a
              href={data.profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#FDF7F9] hover:bg-white/10"
            >
              <Linkedin className="h-3.5 w-3.5 text-[#E8B4C8]" />
              LinkedIn
            </a>
          </div>
        </div>

        {/* Chronological Authentic Path */}
        <div className="rounded-2xl border border-white/10 bg-[#1B0D18]/80 p-4">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#F2D5A7]">
            {lang === 'fr' ? 'Parcours Académique & Expériences (Source centrale)' : 'Academic & Experience Path (Central Store)'}
          </div>
          <ol className="space-y-2 border-l border-[#E8B4C8]/30 pl-3 text-xs">
            {timeline.slice(0, 5).map((step) => (
              <li key={step.id} className="relative">
                <span className="absolute -left-[17px] top-1.5 h-2 w-2 rounded-full bg-[#F2D5A7]" />
                <div className="font-mono text-[10px] text-[#F2D5A7]">{step.period[lang]}</div>
                <div className="font-semibold text-[#FDF7F9]">{step.title[lang]}</div>
                <div className="text-[11px] text-[#D8B8C8]">{step.organization[lang]}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Quest Finale: Compass Assembly & Client-Side PNG Reward Certificate */}
      <div className="rounded-2xl border border-[#F2D5A7]/40 bg-gradient-to-r from-[#2D1024] via-[#401531] to-[#230C1C] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[#F2D5A7]" />
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#F2D5A7]">
                {lang === 'fr'
                  ? `THE DR GALAXY QUEST · ${collectedCount}/${totalArtifacts} artefacts`
                  : `THE DR GALAXY QUEST · ${collectedCount}/${totalArtifacts} artifacts`}
              </div>
              <div className="text-sm font-semibold text-[#FDF7F9]">
                {finaleUnlocked
                  ? lang === 'fr'
                    ? 'Expérience Finale Débloquée : Golden Horizon ✨'
                    : 'Final Experience Unlocked: Golden Horizon ✨'
                  : lang === 'fr'
                    ? 'Assemblez la Boussole 2027 pour achever Future World'
                    : 'Assemble the 2027 Compass to complete Future World'}
              </div>
            </div>
          </div>
          {!compassAssembled && (
            <button
              type="button"
              onClick={() => {
                setCompassAssembled(true);
                onCompleteQuest();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2D5A7] px-4 py-2 text-xs font-semibold text-[#1B0D18] hover:bg-[#f7e2be]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Assembler la Boussole 2027' : 'Assemble 2027 Compass'}
            </button>
          )}
        </div>

        {(finaleUnlocked || compassAssembled) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            <input
              type="text"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder={lang === 'fr' ? 'Votre prénom / nom (optionnel, local uniquement)' : 'Your name (optional, client-side only)'}
              className="min-w-[240px] flex-1 rounded-full border border-white/20 bg-[#1B0D18]/80 px-3.5 py-1.5 text-xs text-[#FDF7F9] placeholder-[#D8B8C8]"
            />
            <button
              type="button"
              onClick={downloadCertificate}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B4C8] px-4 py-1.5 text-xs font-semibold text-[#1B0D18] hover:bg-[#f3cada]"
            >
              <Download className="h-3.5 w-3.5" />
              {lang === 'fr' ? 'Télécharger mon Certificat PNG' : 'Download PNG Certificate'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
