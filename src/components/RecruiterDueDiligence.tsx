import React, { useMemo, useState } from 'react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { SKILLS_UNIVERSES } from '../data/skillsUniverses';
import { Lang } from '../data/types';
import { DDResult, matchDueDiligence, NeedId, NEEDS } from '../utils/dueDiligence';

interface Props {
  lang: Lang;
  onSelectProject: (id: string) => void;
}

/**
 * v14.0.0 — "Recruiter due diligence": tick needs, see matching validated items and why.
 * No score is computed or displayed.
 */
export const RecruiterDueDiligence: React.FC<Props> = ({ lang, onSelectProject }) => {
  const fr = lang === 'fr';
  const { data, publishedProjects, publishedCertifications, publishedSkills } = usePortfolioStore();
  const [selected, setSelected] = useState<NeedId[]>([]);

  const domainLabels = useMemo(() => {
    const m: Record<string, { fr: string; en: string }> = {};
    data.domains.forEach((d) => {
      m[d.id] = d.label;
    });
    return m;
  }, [data.domains]);

  const result: DDResult | null = useMemo(() => {
    if (selected.length === 0) return null;
    return matchDueDiligence(selected, {
      projects: publishedProjects,
      skills: publishedSkills,
      certifications: publishedCertifications,
      universes: SKILLS_UNIVERSES,
      domainLabels,
    });
  }, [selected, publishedProjects, publishedSkills, publishedCertifications, domainLabels]);

  const toggle = (id: NeedId) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const needLabel = (id: NeedId) => NEEDS.find((n) => n.id === id)?.label[lang] ?? id;

  return (
    <section
      id="due-diligence"
      aria-labelledby="due-diligence-heading"
      className="bento-card p-6 sm:p-8 space-y-5"
      data-testid="due-diligence"
    >
      <div>
        <p className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
          {fr ? 'DUE DILIGENCE RECRUTEUR' : 'RECRUITER DUE DILIGENCE'}
        </p>
        <h2 id="due-diligence-heading" className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--lux-ink)' }}>
          {fr ? 'Cochez vos besoins, voyez ce qui correspond' : 'Tick your needs, see what matches'}
        </h2>
        <p className="text-sm mt-2" style={{ color: 'var(--lux-ink-muted)' }}>
          {fr
            ? 'Chaque correspondance indique pourquoi elle apparaît (domaine ou mots-clés du CV). Aucun score n’est calculé.'
            : 'Each match states why it appears (CV domain or keywords). No score is computed.'}
        </p>
      </div>

      <fieldset>
        <legend className="sr-only">{fr ? 'Besoins du recruteur' : 'Recruiter needs'}</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => {
            const on = selected.includes(n.id);
            return (
              <label
                key={n.id}
                className={`dr-dd-chip${on ? ' is-on' : ''}`}
                data-testid={`dd-need-${n.id}`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(n.id)}
                  className="dr-dd-checkbox"
                />
                <span>{n.label[lang]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="space-y-5">
        {!result && (
          <p className="text-sm" style={{ color: 'var(--lux-ink-muted)' }}>
            {fr ? 'Sélectionnez un ou plusieurs besoins pour lancer la revue.' : 'Select one or more needs to start the review.'}
          </p>
        )}
        {result && (
          <>
            <p className="text-xs font-mono" style={{ color: 'var(--lux-ink-muted)' }} data-testid="dd-summary">
              {fr
                ? `${result.projects.length} réalisation(s) · ${result.skills.length} compétence(s) · ${result.certifications.length} certification(s) correspondent à : ${result.needs.map(needLabel).join(', ')}`
                : `${result.projects.length} work item(s) · ${result.skills.length} skill(s) · ${result.certifications.length} certification(s) match: ${result.needs.map(needLabel).join(', ')}`}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <h3 className="dr-dd-title">{fr ? 'Réalisations' : 'Work'}</h3>
                <ul className="dr-dd-list">
                  {result.projects.map((m) => (
                    <li key={m.item.id}>
                      <button type="button" className="dr-bilan-link" onClick={() => onSelectProject(m.item.id)}>
                        {m.item.title[lang]}
                      </button>
                      <span className="dr-bilan-meta">{m.item.organization[lang]}</span>
                      <ul className="dr-dd-why">
                        {m.reasons.map((r, i) => (
                          <li key={i}>
                            <span className="dr-dd-need">{needLabel(r.need)}</span> — {r.reason[lang]}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  {result.projects.length === 0 && <li className="dr-bilan-meta">{fr ? 'Aucune réalisation reliée.' : 'No related work.'}</li>}
                </ul>
              </div>
              <div>
                <h3 className="dr-dd-title">{fr ? 'Compétences' : 'Skills'}</h3>
                <ul className="dr-dd-list">
                  {result.skills.map((m) => (
                    <li key={m.item.id}>
                      <a href="#skills" className="dr-bilan-link">
                        {m.item.name[lang]}
                      </a>
                      <ul className="dr-dd-why">
                        {m.reasons.map((r, i) => (
                          <li key={i}>
                            <span className="dr-dd-need">{needLabel(r.need)}</span> — {r.reason[lang]}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  {result.demonstrated.length > 0 && (
                    <li>
                      <span className="dr-bilan-meta">{fr ? 'Preuves démontrées (univers de compétences)' : 'Demonstrated evidence (skill universes)'}</span>
                      <ul className="dr-dd-why">
                        {result.demonstrated.map((d, i) => (
                          <li key={i}>
                            <span className="dr-dd-need">{d.universe[lang]}</span> — {d.text[lang]}
                          </li>
                        ))}
                      </ul>
                    </li>
                  )}
                </ul>
              </div>
              <div>
                <h3 className="dr-dd-title">Certifications</h3>
                <ul className="dr-dd-list">
                  {result.certifications.map((m) => (
                    <li key={m.item.id}>
                      <a href="#timeline" className="dr-bilan-link">
                        {m.item.title[lang]}
                      </a>
                      <span className="dr-bilan-meta">{m.item.issuer}</span>
                      <ul className="dr-dd-why">
                        {m.reasons.map((r, i) => (
                          <li key={i}>
                            <span className="dr-dd-need">{needLabel(r.need)}</span> — {r.reason[lang]}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  {result.certifications.length === 0 && <li className="dr-bilan-meta">{fr ? 'Aucune certification reliée.' : 'No related certification.'}</li>}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
