import React from 'react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { SKILLS_UNIVERSES } from '../data/skillsUniverses';
import { ENGAGEMENTS } from '../data/portfolioData';
import { Lang } from '../data/types';

interface Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

/**
 * v14.0.0 — "Profile as a balance sheet".
 * Assets = demonstrated skills & projects, Liabilities = skills being developed,
 * Equity = values & engagements. Line items and real counts only, no amounts.
 */
export const ProfileBalanceSheet: React.FC<Props> = ({ lang, onSelectProject }) => {
  const { publishedProjects } = usePortfolioStore();
  const fr = lang === 'fr';

  const demonstrated = SKILLS_UNIVERSES.flatMap((u) =>
    u.demonstrated[lang].map((t) => ({ universe: u.shortLabel[lang], text: t }))
  );
  const developing = SKILLS_UNIVERSES.flatMap((u) =>
    u.developing[lang].map((t) => ({ universe: u.shortLabel[lang], text: t }))
  );
  const internships = publishedProjects.filter((p) => p.kind === 'internship');
  const projects = publishedProjects.filter((p) => p.kind === 'project');

  const values = fr
    ? ['Rigueur et organisation', 'Esprit d’analyse et de synthèse', 'Travail en équipe', 'Communication', 'Leadership', 'Adaptabilité']
    : ['Rigor & Organization', 'Analytical & Synthetic Thinking', 'Teamwork', 'Communication', 'Leadership', 'Adaptability'];

  return (
    <section
      id="bilan"
      aria-labelledby="bilan-heading"
      className="py-16 lg:py-24 border-t scroll-mt-20"
      style={{ borderColor: 'var(--lux-border)' }}
      data-testid="profile-balance-sheet"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
            {fr ? 'PROFIL · LECTURE COMPTABLE' : 'PROFILE · BALANCE-SHEET VIEW'}
          </p>
          <h2 id="bilan-heading" className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium mt-2" style={{ color: 'var(--lux-ink)' }}>
            {fr ? 'Mon profil comme un bilan' : 'My profile as a balance sheet'}
          </h2>
          <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
            {fr
              ? 'Une lecture inspirée du bilan financier : à l’actif, ce qui est démontré par mes stages, projets et certifications ; au passif, les compétences en cours de développement ; en capitaux propres, mes valeurs et engagements. Aucun montant : uniquement des lignes et des décomptes réels.'
              : 'A reading inspired by the financial balance sheet: assets are what my internships, projects and certifications demonstrate; liabilities are skills currently being developed; equity holds my values and engagements. No amounts: only line items and real counts.'}
          </p>
        </div>

        <div className="dr-bilan">
          <div className="dr-bilan-col">
            <div className="dr-bilan-head">
              <span className="font-display text-2xl">{fr ? 'Actif' : 'Assets'}</span>
              <span className="text-xs font-mono">{fr ? 'Compétences démontrées & réalisations' : 'Demonstrated skills & work'}</span>
            </div>
            <p className="dr-bilan-sub">{fr ? 'Réalisations' : 'Work'}</p>
            <ul className="dr-bilan-list">
              {[...internships, ...projects].map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => onSelectProject(p.id)} className="dr-bilan-link">
                    {p.title[lang]}
                  </button>
                  <span className="dr-bilan-meta">{p.organization[lang]}</span>
                </li>
              ))}
            </ul>
            <p className="dr-bilan-sub">{fr ? 'Compétences démontrées' : 'Demonstrated skills'}</p>
            <ul className="dr-bilan-list">
              {demonstrated.map((d, i) => (
                <li key={i}>
                  <span>{d.text}</span>
                  <span className="dr-bilan-meta">{d.universe}</span>
                </li>
              ))}
            </ul>
            <p className="dr-bilan-total">
              {fr
                ? `Total actif : ${internships.length} stages · ${projects.length} projets · ${demonstrated.length} compétences démontrées`
                : `Total assets: ${internships.length} internships · ${projects.length} projects · ${demonstrated.length} demonstrated skills`}
            </p>
          </div>

          <div className="dr-bilan-col">
            <div className="dr-bilan-head">
              <span className="font-display text-2xl">{fr ? 'Passif' : 'Liabilities'}</span>
              <span className="text-xs font-mono">{fr ? 'En cours de développement' : 'Currently being developed'}</span>
            </div>
            <p className="dr-bilan-sub">{fr ? 'Compétences en cours d’acquisition' : 'Skills in progress'}</p>
            <ul className="dr-bilan-list">
              {developing.map((d, i) => (
                <li key={i}>
                  <span>{d.text}</span>
                  <span className="dr-bilan-meta">{d.universe}</span>
                </li>
              ))}
            </ul>

            <div className="dr-bilan-head mt-8">
              <span className="font-display text-2xl">{fr ? 'Capitaux propres' : 'Equity'}</span>
              <span className="text-xs font-mono">{fr ? 'Valeurs & engagements' : 'Values & engagements'}</span>
            </div>
            <p className="dr-bilan-sub">{fr ? 'Valeurs professionnelles' : 'Professional values'}</p>
            <ul className="dr-bilan-list dr-bilan-inline">
              {values.map((v) => (
                <li key={v}>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
            <p className="dr-bilan-sub">{fr ? 'Engagements' : 'Engagements'}</p>
            <ul className="dr-bilan-list">
              {ENGAGEMENTS.map((e) => (
                <li key={e.id}>
                  <span>{e.role[lang]}</span>
                  <span className="dr-bilan-meta">
                    {e.org} · {e.period[lang]}
                  </span>
                </li>
              ))}
            </ul>
            <p className="dr-bilan-total">
              {fr
                ? `Total passif : ${developing.length} compétences en cours · Capitaux propres : ${values.length} valeurs · ${ENGAGEMENTS.length} engagements`
                : `Total liabilities: ${developing.length} skills in progress · Equity: ${values.length} values · ${ENGAGEMENTS.length} engagements`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
