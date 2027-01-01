import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_TOOL_ORDER,
  EXPERTISE_FAMILIES_V22,
  PROBLEM_SOLVING_STEPS_V22,
  buildTwelvePartCaseStudy,
  computeTerminalSnapshot,
  matchFamilyEvidence,
} from '../src/engines/v22Engines.ts';

const SAMPLE_PROJECT: any = {
  id: 'ipo-cash-plus',
  title: { fr: 'IPO Cash Plus', en: 'Cash Plus IPO' },
  tagline: { fr: 'Étude CAPM sur 12 institutions financières.', en: 'CAPM study across 12 financial institutions.' },
  context: { fr: 'Impact sectoriel d’une IPO.', en: 'Sectoral IPO impact.' },
  dataUsed: { fr: 'Cours quotidiens historiques.', en: 'Historical daily prices.' },
  methodology: { fr: ['CAPM', 'Tests Patell'], en: ['CAPM', 'Patell tests'] },
  modelsAndAnalyses: { fr: ['AR/CAR/CAAR'], en: ['AR/CAR/CAAR'] },
  objectives: { fr: ['Mesurer CAR[-2,+2]'], en: ['Measure CAR[-2,+2]'] },
  results: { fr: 'Réaction modérée à court terme.', en: 'Moderate short-term reaction.' },
  resultsNote: { fr: 'Valeurs CAR illustratives.', en: 'Illustrative CAR values.' },
  limitsAndPerspectives: { fr: 'Échantillon limité à 12 titres.', en: 'Sample limited to 12 stocks.' },
  tools: ['Python', 'R', 'Excel'],
  domains: ['finance-quantitative', 'actuariat-risques'],
};

const SAMPLE_CERTS: any[] = [
  { id: 'c1', title: { fr: 'Python Finance', en: 'Python Finance' }, issuer: 'Coursera', domains: ['finance-quantitative'] },
];

test('v22 Financial Expertise Map defines 6 families, canonical tool order, and zero C#/VBA', () => {
  assert.equal(EXPERTISE_FAMILIES_V22.length, 6);
  assert.deepEqual([...CANONICAL_TOOL_ORDER], ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL']);
  for (const fam of EXPERTISE_FAMILIES_V22) {
    for (const tool of fam.tools) {
      assert.notEqual(tool.toLowerCase(), 'c#');
      assert.notEqual(tool.toLowerCase(), 'vba');
    }
    const ev = matchFamilyEvidence(fam, [SAMPLE_PROJECT], SAMPLE_CERTS);
    assert.ok(ev.projects.length > 0);
  }
});

test('v22 Problem Solving defines exact 6-step process UNDERSTAND -> DECIDE', () => {
  assert.deepEqual(
    PROBLEM_SOLVING_STEPS_V22.map((s) => s.code),
    ['UNDERSTAND', 'COLLECT', 'MODEL', 'ANALYZE', 'VISUALIZE', 'DECIDE']
  );
});

test('v22 12-Part Case Study produces all 12 numbered sections and honest non-public code notice', () => {
  const cs = buildTwelvePartCaseStudy(SAMPLE_PROJECT, 'fr');
  assert.equal(cs.sections.length, 12);
  assert.equal(cs.pipeline.length, 6);
  assert.ok(cs.sections[11].content.includes('Non disponible publiquement'));
});

test('v22 DR Financial Terminal snapshot aggregates Butterfly, Market City, and Time Machine coherently', () => {
  const snap = computeTerminalSnapshot('inflation', 1.2);
  assert.equal(snap.buildings.length, 8);
  assert.equal(snap.butterfly.nodes.length, 8);
  assert.ok(snap.totalSimulatedCapBn > 0);
  assert.ok(snap.timeMachine.terminalRealMedian <= snap.timeMachine.terminalNominalMedian);
});
