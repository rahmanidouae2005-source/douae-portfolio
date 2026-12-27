import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, CheckCircle2, MessageSquareHeart, Send, Star } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface FeedbackPanelProps {
  lang: Lang;
  favoriteIds: string[];
  onSelectProject: (id: string) => void;
}

const DIMENSIONS = [
  { id: 'ux', fr: 'Expérience utilisateur', en: 'User Experience' },
  { id: 'projects', fr: 'Projets & études de cas', en: 'Projects & Case Studies' },
  { id: 'tools', fr: 'Outils & défis financiers', en: 'Financial Tools & Challenges' },
  { id: 'design', fr: 'Design & lisibilité', en: 'Design & Readability' },
] as const;

export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({
  lang,
  favoriteIds,
  onSelectProject,
}) => {
  const { data, publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const PROFILE = data.profile;
  const [ratings, setRatings] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('dr-feedback-ratings');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);

  const favProjects = CASE_STUDIES.filter((c) => favoriteIds.includes(c.id));

  const setRating = (dimId: string, stars: number) => {
    const next = { ...ratings, [dimId]: stars };
    setRatings(next);
    setSaved(false);
    try {
      localStorage.setItem('dr-feedback-ratings', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveLocalFeedback = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('dr-feedback-notes') || '[]');
      existing.unshift({ ratings, comment: comment.trim(), at: new Date().toISOString() });
      localStorage.setItem('dr-feedback-notes', JSON.stringify(existing.slice(0, 10)));
    } catch {
      // ignore
    }
    setSaved(true);
  };

  const feedbackMailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    '[Feedback Portfolio] Douae Rahmani'
  )}&body=${encodeURIComponent(
    `Ratings: ${JSON.stringify(ratings)}\nFavorites: ${favoriteIds.join(', ') || 'None'}\n\nComment:\n${comment.trim()}`
  )}`;

  return (
    <section id="feedback" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Structured Feedback */}
          <div className="lg:col-span-7 bento-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-500">
              <MessageSquareHeart className="w-4 h-4" />
              <span>{lang === 'fr' ? 'Votre avis sur l’expérience' : 'Share Your Feedback'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Évaluez les dimensions du portfolio' : 'Rate the Portfolio Experience'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fr'
                ? 'Vos notes restent locales sur votre navigateur (aucun faux témoignage ni compteur fictif) et peuvent être envoyées directement à Douae.'
                : 'Your ratings stay local in your browser (zero fake testimonials or fake counters) and can optionally be sent to Douae.'}
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              {DIMENSIONS.map((d) => {
                const val = ratings[d.id] || 0;
                return (
                  <div
                    key={d.id}
                    className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {d[lang]}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(d.id, s)}
                          aria-label={`${d[lang]} ${s}/5`}
                          className="p-0.5"
                        >
                          <Star
                            className={`w-4 h-4 transition ${
                              s <= val ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setSaved(false);
              }}
              placeholder={
                lang === 'fr'
                  ? 'Une suggestion ou un retour constructif (facultatif)...'
                  : 'Optional constructive suggestion or note...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={saveLocalFeedback}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {saved
                  ? lang === 'fr'
                    ? 'Enregistré localement'
                    : 'Saved locally'
                  : lang === 'fr'
                  ? 'Enregistrer mon avis'
                  : 'Save feedback'}
              </button>
              <a
                href={feedbackMailto}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400 transition"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Envoyer par email' : 'Send via email'}
              </a>
            </div>
          </div>

          {/* Saved Favorites */}
          <div className="lg:col-span-5 bento-card p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-500">
                <Bookmark className="w-4 h-4" />
                <span>{lang === 'fr' ? 'Vos projets favoris' : 'Your Bookmarked Projects'}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                {lang === 'fr' ? `Sélection personnelle (${favProjects.length})` : `Personal Shortlist (${favProjects.length})`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'fr'
                  ? 'Cliquez sur l’icône marque-page d’un projet pour le garder sous la main.'
                  : 'Bookmark any project card to keep a personal shortlist here.'}
              </p>

              <div className="mt-4 space-y-2">
                {favProjects.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500">
                    {lang === 'fr'
                      ? 'Aucun projet enregistré pour le moment.'
                      : 'No bookmarked projects yet.'}
                  </div>
                ) : (
                  favProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectProject(p.id)}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-cyan-400 text-left text-xs transition"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {p.title[lang]}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
