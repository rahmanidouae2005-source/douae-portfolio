import test from 'node:test';
import assert from 'node:assert/strict';
import type { CaseStudy } from '../src/data/types.ts';
import {
  CANONICAL_TOOLS_V23,
  ONE_DECISION_SCENARIOS,
  SKILL_GROUPS_V23,
  buildProjectXRay,
  createDefaultJournalEntries,
  getPublishedJournalEntries,
  runOneDecisionSimulation,
} from '../src/engines/v23Engines.ts';

const SAMPLE_IPO: CaseStudy = {
  id: 'ipo-cash-plus',
  kind: 'project',
  featured: true,
  title: { fr: 'Étude d’événement : Impact de l’IPO de Cash Plus', en: 'Event Study: Cash Plus IPO Impact' },
  organization: { fr: 'EMSI Tanger', en: 'EMSI Tangier' },
  period: { fr: 'Nov 2025 – Jan 2026', en: 'Nov 2025 – Jan 2026' },
  year: 2026,
  domains: ['finance-quantitative'],
  tools: ['Python', 'Excel'],
  tagline: { fr: 'Évaluation économétrique CAPM sur 12 institutions financières.', en: 'CAPM econometric study across 12 financial institutions.' },
  tagline: { fr: 'Calcul AR/CAR/CAAR et tests de Patell & Kolari-Pynnönen.', en: 'AR/CAR/CAAR computation and Patell & Kolari-Pynnönen tests.' },
  context: { fr: 'Effets de contagion sectorielle lors d’une IPO.', en: 'Sectoral contagion effects around an IPO.' },
  objectives: { fr: ['Mesurer les rendements anormaux', 'Tester la significativité statistique'], en: ['Measure abnormal returns', 'Test statistical significance'] },
  methodology: { fr: ['Alignement des séries boursières', 'Tests paramétriques Patell & Kolari-Pynnönen'], en: ['Align stock price series', 'Parametric Patell & Kolari-Pynnönen tests'] },
  modelsAndAnalyses: { fr: ['CAPM', 'AR / CAR / CAAR', 'Patell & Kolari-Pynnönen'], en: ['CAPM', 'AR / CAR / CAAR', 'Patell & Kolari-Pynnönen'] },
  dataUsed: { fr: 'Séries historiques de 12 institutions financières cotées.', en: 'Historical price series of 12 listed financial institutions.' },
  results: { fr: 'Mise en évidence des effets de court et moyen terme.', en: 'Highlighted short- and medium-term market effects.' },
  resultsNote: { fr: 'Sensibilité au choix de la fenêtre d’estimation.', en: 'Sensitivity to estimation window choice.' },
};

test('v23 Innovation 1: Financial X-Ray produces 8 ordered layers with honest undocumented fallback & admin overrides', () => {
  const layers = buildProjectXRay(SAMPLE_IPO);
  assert.equal(layers.length, 8);
  assert.deepEqual(
    layers.map((l) => l.key),
    ['sources', 'preparation', 'modeling', 'statistics', 'risk', 'architecture', 'visualization', 'results']
  );
  assert.ok(layers[5].contentFr.includes('Non documenté publiquement'));
  const overridden = buildProjectXRay(SAMPLE_IPO, { sources: 'Données Bourse de Casablanca vérifiées' });
  assert.equal(overridden[0].contentFr, 'Données Bourse de Casablanca vérifiées');
});

test('v23 Innovation 2: One Decision Changes Everything is deterministic, labelled simulated, and compares baseline vs stressed', () => {
  assert.equal(ONE_DECISION_SCENARIOS.length, 4);
  const a = runOneDecisionSimulation({ scenarioId: 'rate-hike', shockSigma: 1.5, profile: 'balanced', horizonYears: 10 });
  const b = runOneDecisionSimulation({ scenarioId: 'rate-hike', shockSigma: 1.5, profile: 'balanced', horizonYears: 10 });
  assert.equal(a.isSimulated, true);
  assert.deepEqual(a.stressed, b.stressed);
  assert.equal(a.propagationStages.length, 4);
  assert.ok(a.formulas.length >= 3);
  assert.ok(a.stressed.stressIndex >= a.baseline.stressIndex);
});

test('v23 Innovation 3: DR Financial Times strictly separates published factual briefs from drafts', () => {
  const entries = createDefaultJournalEntries('2027-01-01T14:00:00Z');
  assert.equal(entries.length, 3);
  const pub = getPublishedJournalEntries(entries);
  assert.equal(pub.length, 1);
  assert.equal(pub[0].id, 'ft-assur-carriere-2026');
  const drafts = entries.filter((e) => e.status === 'draft');
  assert.equal(drafts.length, 2);
});

test('v23 Skills Taxonomy defines 3 domains, canonical tool order, and zero C#/VBA', () => {
  assert.deepEqual(Array.from(CANONICAL_TOOLS_V23), ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL']);
  assert.equal(SKILL_GROUPS_V23.length, 3);
  const allText = JSON.stringify(SKILL_GROUPS_V23);
  assert.equal(/\bC#\b|\bVBA\b/.test(allText), false);
});
