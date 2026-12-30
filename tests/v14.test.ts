import test from 'node:test';
import assert from 'node:assert/strict';
import { matchDueDiligence, NEEDS } from '../src/utils/dueDiligence.ts';
import {
  parseCommand,
  resolveCommand,
  resolveThemeArg,
  autocomplete,
  navigateHistory,
  TERMINAL_COMMANDS,
} from '../src/utils/terminalCommands.ts';

const bi = (s: string) => ({ fr: s, en: s });
const proj = (id: string, title: string, domains: string[], tools: string[] = []) => ({
  id, title: bi(title), organization: bi(''), domains, tools, tagline: bi(''), kind: 'project',
});

// Fixtures mirror the domains declared in src/data/portfolioData.ts
const data = {
  projects: [
    proj('tmsa', 'Analyse financière et actuarielle — TMSA', ['actuariat-risques', 'finance-quantitative', 'controle-interne', 'data-analytics']),
    proj('ipo-cash-plus', 'Étude d’événement : Impact de l’IPO de Cash Plus', ['finance-quantitative', 'actuariat-risques', 'data-analytics']),
    proj('montage-financier', 'Montage financier', ['ingenierie-financiere', 'finance-entreprise', 'actuariat-risques']),
    proj('diagnostic-ocp', 'Diagnostic financier OCP', ['finance-entreprise', 'controle-interne']),
    proj('dri', 'Stage DRI Tanger', ['comptabilite-fiscalite', 'controle-interne']),
    proj('stm', 'Stage STM', ['comptabilite-fiscalite']),
  ],
  skills: [],
  certifications: [
    { id: 'cert-ibm', title: bi('Data Science'), issuer: 'IBM', domains: ['data-analytics', 'finance-quantitative'] },
    { id: 'cert-ofppt', title: bi('Contrôle interne'), issuer: 'OFPPT', domains: ['controle-interne'] },
  ],
  universes: [
    { id: 'quantitative-finance', title: bi('Finance quantitative'), demonstrated: { fr: ['Étude d’événement'], en: ['Event study'] }, projectIds: ['ipo-cash-plus'], certIds: [] },
  ],
  domainLabels: {},
};

test('due diligence: six recruiter needs are defined', () => {
  assert.deepEqual(NEEDS.map((n) => n.id), ['actuariat', 'risk', 'data-bi', 'corporate-finance', 'quant', 'audit-controle']);
});

test('due diligence: no selection yields no matches', () => {
  const r = matchDueDiligence([], data);
  assert.equal(r.projects.length, 0);
  assert.equal(r.skills.length, 0);
  assert.equal(r.certifications.length, 0);
  assert.equal(r.demonstrated.length, 0);
});

test('due diligence: quant need matches the IPO Cash Plus project with a reason', () => {
  const r = matchDueDiligence(['quant'], data as any);
  const ipo = r.projects.find((m) => m.item.id === 'ipo-cash-plus');
  assert.ok(ipo, 'IPO Cash Plus should match Quant');
  assert.ok(ipo!.reasons.length > 0);
  assert.ok(ipo!.reasons.every((x) => x.need === 'quant' && x.reason.fr.length > 0));
});

test('due diligence: every match carries at least one reason and no score', () => {
  const r = matchDueDiligence(NEEDS.map((n) => n.id), data as any);
  for (const group of [r.projects, r.skills, r.certifications]) {
    for (const m of group as any[]) {
      assert.ok(m.reasons.length > 0);
      assert.ok(!('score' in m));
    }
  }
  assert.ok(r.projects.length > 0);
});

test('due diligence: short keywords match whole words only', () => {
  const d = {
    ...data,
    projects: [
      { id: 'a', title: bi('Variable aléatoire'), organization: bi(''), domains: [], tools: [], tagline: bi(''), kind: 'project' },
      { id: 'b', title: bi('Calcul de la VaR historique'), organization: bi(''), domains: [], tools: [], tagline: bi(''), kind: 'project' },
    ],
    certifications: [],
    universes: [],
  };
  const r = matchDueDiligence(['risk'], d as any);
  assert.deepEqual(r.projects.map((m) => m.item.id), ['b']);
});

test('terminal: all required commands exist', () => {
  for (const c of ['help', 'projets', 'cv', 'ipo', 'lab', 'skills', 'contact', 'recruteur', 'theme', 'clear']) {
    assert.ok(TERMINAL_COMMANDS.some((d) => d.name === c), c);
  }
});

test('terminal: parser resolves commands, aliases and accents', () => {
  assert.equal(parseCommand('  PROJETS ipo ').name, 'projets');
  assert.deepEqual(parseCommand('projets ipo').args, ['ipo']);
  assert.equal(resolveCommand('projects'), 'projets');
  assert.equal(resolveCommand('thème'), 'theme');
  assert.equal(resolveCommand('competences'), 'skills');
  assert.equal(parseCommand('').name, null);
  assert.equal(parseCommand('inconnu').name, null);
});

test('terminal: theme argument resolution', () => {
  assert.equal(resolveThemeArg(undefined), 'cycle');
  assert.equal(resolveThemeArg('clair'), 'ballet');
  assert.equal(resolveThemeArg('dark'), 'midnight');
  assert.equal(resolveThemeArg('clôture'), 'closing');
  assert.equal(resolveThemeArg('closing'), 'closing');
  assert.equal(resolveThemeArg('bleu'), null);
});

test('terminal: autocomplete', () => {
  assert.deepEqual(autocomplete('pr'), ['projets']);
  assert.ok(autocomplete('').includes('help'));
  assert.deepEqual(autocomplete('theme c'), ['theme clair', 'theme cloture', 'theme closing']);
});

test('terminal: history navigation', () => {
  const h = ['help', 'ipo', 'lab'];
  let s = navigateHistory(h, -1, 'up');
  assert.deepEqual(s, { index: 2, value: 'lab' });
  s = navigateHistory(h, s.index, 'up');
  assert.deepEqual(s, { index: 1, value: 'ipo' });
  s = navigateHistory(h, s.index, 'down');
  assert.deepEqual(s, { index: 2, value: 'lab' });
  s = navigateHistory(h, s.index, 'down');
  assert.deepEqual(s, { index: -1, value: '' });
});
