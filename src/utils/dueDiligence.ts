import type { BiText, DomainId, Lang } from '../data/types';

/**
 * v14.0.0 — Recruiter due diligence matcher (pure logic, unit-tested).
 * Maps recruiter needs to validated projects, skills and certifications.
 * No score is produced: each match carries the explicit reasons it matched.
 */

export type NeedId = 'actuariat' | 'risk' | 'data-bi' | 'corporate-finance' | 'quant' | 'audit-controle';

export interface NeedDef {
  id: NeedId;
  label: BiText;
  domains: DomainId[];
  universes: string[];
  keywords: string[];
}

export const NEEDS: NeedDef[] = [
  {
    id: 'actuariat',
    label: { fr: 'Actuariat', en: 'Actuarial Science' },
    domains: ['actuariat-risques'],
    universes: ['quantitative-finance'],
    keywords: ['actuar', 'assurance', 'insurance', 'assur'],
  },
  {
    id: 'risk',
    label: { fr: 'Risk Management', en: 'Risk Management' },
    domains: ['actuariat-risques'],
    universes: ['risk-management'],
    keywords: ['risque', 'risk', 'var', 'stress', 'sensibilit'],
  },
  {
    id: 'data-bi',
    label: { fr: 'Data / BI', en: 'Data / BI' },
    domains: ['data-analytics'],
    universes: ['data-analytics-bi', 'programming-automation'],
    keywords: ['python', 'pandas', 'data', 'kpi', 'tableau de bord', 'dashboard', 'donnee'],
  },
  {
    id: 'corporate-finance',
    label: { fr: 'Corporate Finance', en: 'Corporate Finance' },
    domains: ['finance-entreprise', 'ingenierie-financiere'],
    universes: ['corporate-finance'],
    keywords: ['diagnostic', 'valorisation', 'van', 'tri', 'bfr', 'business plan', 'financement', 'ratios'],
  },
  {
    id: 'quant',
    label: { fr: 'Quant', en: 'Quant' },
    domains: ['finance-quantitative'],
    universes: ['quantitative-finance', 'statistics-econometrics'],
    keywords: ['capm', 'evenement', 'event', 'econometr', 'monte-carlo', 'quantit'],
  },
  {
    id: 'audit-controle',
    label: { fr: 'Audit / Contrôle', en: 'Audit / Control' },
    domains: ['controle-interne', 'comptabilite-fiscalite'],
    universes: ['audit-compliance'],
    keywords: ['controle', 'control', 'audit', 'fiscal', 'tax', 'comptab', 'accounting', 'budget'],
  },
];

export interface DDProject {
  id: string;
  title: BiText;
  organization: BiText;
  domains: DomainId[];
  tools: string[];
  tagline: BiText;
  kind: 'internship' | 'project';
}

export interface DDSkill {
  id: string;
  domainId: DomainId;
  name: BiText;
  tools: string[];
  projectIds: string[];
  certificationIds: string[];
}

export interface DDCert {
  id: string;
  title: BiText;
  issuer: string;
  domains: DomainId[];
}

export interface DDUniverse {
  id: string;
  title: BiText;
  demonstrated: { fr: string[]; en: string[] };
  projectIds: string[];
  certIds: string[];
}

export interface MatchReason {
  need: NeedId;
  reason: BiText;
}

export interface DDMatch<T> {
  item: T;
  reasons: MatchReason[];
  matchedNeeds: NeedId[];
}

export interface DDResult {
  needs: NeedId[];
  projects: DDMatch<DDProject>[];
  skills: DDMatch<DDSkill>[];
  certifications: DDMatch<DDCert>[];
  demonstrated: { universeId: string; universe: BiText; text: BiText; need: NeedId }[];
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function keywordHits(texts: string[], need: NeedDef): string[] {
  const hay = norm(texts.join(' | '));
  return need.keywords.filter((k) => {
    const kk = norm(k);
    // short tokens such as "var", "tri", "van" must match whole words
    if (kk.length <= 3) return new RegExp(`(^|[^a-z0-9])${kk}([^a-z0-9]|$)`).test(hay);
    return hay.includes(kk);
  });
}

export function matchDueDiligence(
  selected: NeedId[],
  data: {
    projects: DDProject[];
    skills: DDSkill[];
    certifications: DDCert[];
    universes: DDUniverse[];
    domainLabels: Partial<Record<DomainId, BiText>>;
  }
): DDResult {
  const needs = NEEDS.filter((n) => selected.includes(n.id));
  const domainLabel = (d: DomainId, lang: Lang) => data.domainLabels[d]?.[lang] ?? d;

  const projects: DDMatch<DDProject>[] = [];
  for (const p of data.projects) {
    const reasons: MatchReason[] = [];
    for (const n of needs) {
      const shared = p.domains.filter((d) => n.domains.includes(d));
      if (shared.length > 0) {
        reasons.push({
          need: n.id,
          reason: {
            fr: `Domaine du projet : ${shared.map((d) => domainLabel(d, 'fr')).join(', ')}`,
            en: `Project domain: ${shared.map((d) => domainLabel(d, 'en')).join(', ')}`,
          },
        });
        continue;
      }
      const hits = keywordHits([p.title.fr, p.title.en, p.tagline.fr, p.tagline.en, ...p.tools], n);
      if (hits.length > 0) {
        reasons.push({
          need: n.id,
          reason: { fr: `Mots-clés du projet : ${hits.join(', ')}`, en: `Project keywords: ${hits.join(', ')}` },
        });
      }
    }
    if (reasons.length > 0) projects.push({ item: p, reasons, matchedNeeds: reasons.map((r) => r.need) });
  }

  const skills: DDMatch<DDSkill>[] = [];
  for (const s of data.skills) {
    const reasons: MatchReason[] = [];
    for (const n of needs) {
      if (n.domains.includes(s.domainId)) {
        reasons.push({
          need: n.id,
          reason: {
            fr: `Domaine de compétence : ${domainLabel(s.domainId, 'fr')}`,
            en: `Skill domain: ${domainLabel(s.domainId, 'en')}`,
          },
        });
        continue;
      }
      const hits = keywordHits([s.name.fr, s.name.en, ...s.tools], n);
      if (hits.length > 0) {
        reasons.push({
          need: n.id,
          reason: { fr: `Outils / intitulé : ${hits.join(', ')}`, en: `Tools / title: ${hits.join(', ')}` },
        });
      }
    }
    if (reasons.length > 0) skills.push({ item: s, reasons, matchedNeeds: reasons.map((r) => r.need) });
  }

  const certifications: DDMatch<DDCert>[] = [];
  for (const c of data.certifications) {
    const reasons: MatchReason[] = [];
    for (const n of needs) {
      const shared = c.domains.filter((d) => n.domains.includes(d));
      if (shared.length > 0) {
        reasons.push({
          need: n.id,
          reason: {
            fr: `Domaine de la certification : ${shared.map((d) => domainLabel(d, 'fr')).join(', ')}`,
            en: `Certification domain: ${shared.map((d) => domainLabel(d, 'en')).join(', ')}`,
          },
        });
        continue;
      }
      const hits = keywordHits([c.title.fr, c.title.en], n);
      if (hits.length > 0) {
        reasons.push({
          need: n.id,
          reason: { fr: `Intitulé : ${hits.join(', ')}`, en: `Title: ${hits.join(', ')}` },
        });
      }
    }
    if (reasons.length > 0) certifications.push({ item: c, reasons, matchedNeeds: reasons.map((r) => r.need) });
  }

  const demonstrated: DDResult['demonstrated'] = [];
  for (const n of needs) {
    for (const u of data.universes) {
      if (!n.universes.includes(u.id)) continue;
      u.demonstrated.fr.forEach((txt, i) => {
        demonstrated.push({
          universeId: u.id,
          universe: u.title,
          text: { fr: txt, en: u.demonstrated.en[i] ?? txt },
          need: n.id,
        });
      });
    }
  }

  const byCoverage = <T,>(a: DDMatch<T>, b: DDMatch<T>) => b.matchedNeeds.length - a.matchedNeeds.length;
  projects.sort(byCoverage);
  skills.sort(byCoverage);
  certifications.sort(byCoverage);

  return { needs: needs.map((n) => n.id), projects, skills, certifications, demonstrated };
}
