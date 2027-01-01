import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GALAXY_WORLDS,
  TOTAL_TOUR_DURATION_SEC,
  computeWorldOrbitPosition,
  createInitialQuestState,
  recordWorldVisit,
  completeWorldMission,
  computeQuestProgress,
} from '../src/engines/galaxyEngine.ts';

test('Galaxy defines exactly 6 distinct worlds and a 60–90s guided tour', () => {
  assert.equal(GALAXY_WORLDS.length, 6);
  const ids = new Set(GALAXY_WORLDS.map((w) => w.id));
  assert.equal(ids.size, 6);
  assert.ok(TOTAL_TOUR_DURATION_SEC >= 60 && TOTAL_TOUR_DURATION_SEC <= 90);
});

test('Orbital math produces deterministic, bounded 3D positions', () => {
  const w = GALAXY_WORLDS[0];
  const p0 = computeWorldOrbitPosition(w, 0);
  const p0Repeat = computeWorldOrbitPosition(w, 0);
  assert.deepEqual(p0, p0Repeat);
  const radialDist = Math.hypot(p0.x, p0.z);
  assert.ok(Math.abs(radialDist - w.orbitRadius) < 0.01);
});

test('THE DR GALAXY QUEST tracks visits, artifacts, idempotence, and unlocks the finale at 6/6', () => {
  let state = createInitialQuestState();
  state = recordWorldVisit(state, 'market');
  state = recordWorldVisit(state, 'market'); // idempotent
  assert.deepEqual(state.visitedWorlds, ['market']);
  assert.equal(state.finaleUnlocked, false);

  for (const w of GALAXY_WORLDS.slice(0, 5)) {
    state = completeWorldMission(state, w.id);
  }
  const mid = computeQuestProgress(state);
  assert.equal(mid.completedCount, 5);
  assert.equal(mid.finaleUnlocked, false);

  state = completeWorldMission(state, GALAXY_WORLDS[5].id);
  const end = computeQuestProgress(state);
  assert.equal(end.completedCount, 6);
  assert.equal(end.progressPct, 100);
  assert.equal(end.finaleUnlocked, true);
  assert.equal(state.inventory.length, 6);
});
