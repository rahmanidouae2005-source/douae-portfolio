import React from 'react';
import { Newspaper, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface FinancialTimesModalV23Props {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

const CAT_LABELS: Record<string, { fr: string; en: string }> = {
  distinction: { fr: 'Distinction', en: 'Distinction' },
  certification: { fr: 'Certification', en: 'Certification' },
  project: { fr: 'Projet', en: 'Project' },
  academic: { fr: 'Parcours', en: 'Academic' },
};

export const FinancialTimesModalV23: React.FC<FinancialTimesModalV23Props> = ({
  open,
  lang,
  onClose,
}) => {
  const { publishedJournal } = usePortfolioStore();

  if (!open || publishedJournal.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="The DR Financial Times"
    >
      <div className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-ivory border border-burgundy/30 shadow-2xl">
        <div className="sticky top-0 z-10 bg-ivory/95 backdrop-blur-md px-6 sm:px-8 pt-6 pb-4 border-b-2 border-burgundy">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-burgundy">
                <Newspaper className="w-3.5 h-3.5 text-champagne" />
                <span>DOUAE RAHMANI · ÉDITION VÉRIFIÉE</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl tracking-tight text-ink">
                The DR Financial Times
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full border border-line bg-white text-ink hover:border-burgundy"
              aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 pt-2 border-t border-burgundy/20 flex flex-wrap items-center justify-between text-[11px] font-mono text-muted">
            <span>{lang === 'fr' ? 'Brèves factuelles vérifiées · Alimenté depuis Admin Studio' : 'Verified factual briefs · Fed from Admin Studio'}</span>
            <span>{publishedJournal.length} {lang === 'fr' ? 'brève(s) publiée(s)' : 'published brief(s)'}</span>
          </div>
        </div>

        <div className="p-6 sm:p-8 divide-y divide-burgundy/15">
          {publishedJournal.map((entry) => (
            <article key={entry.id} className="py-6 first:pt-0 last:pb-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-burgundy">
                <span className="uppercase tracking-wider font-semibold">
                  {CAT_LABELS[entry.category]?.[lang] || entry.category}
                </span>
                <span>·</span>
                <span>{entry.date}</span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl text-ink leading-snug">
                {entry.title[lang]}
              </h3>
              <p className="text-sm text-ink/85 leading-relaxed">
                {entry.summary[lang]}
              </p>
              <div className="text-[11px] font-mono text-muted pt-1">
                {lang === 'fr' ? 'Source vérifiée : ' : 'Verified source: '}
                <span className="text-burgundy">{entry.source[lang]}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
