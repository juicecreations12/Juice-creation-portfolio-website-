import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAllMonolithPowerSpecs,
  getMonolithPowerSpec,
  getNextPowerState,
  resolveMonolithMotion,
} from './monolithPower';

test('returns ordered power specs for standby, active, and peak', () => {
  const specs = getAllMonolithPowerSpecs();
  assert.deepEqual(
    specs.map((item) => item.id),
    ['standby', 'active', 'peak'],
  );
  assert.equal(getMonolithPowerSpec('active').cycleSeconds, 5.6);
  assert.equal(getMonolithPowerSpec('peak').cycleSeconds, 3.4);
  assert.equal(getMonolithPowerSpec('standby').cycleSeconds, null);
});

test('cycles power states deterministically', () => {
  assert.equal(getNextPowerState('standby'), 'active');
  assert.equal(getNextPowerState('active'), 'peak');
  assert.equal(getNextPowerState('peak'), 'standby');
});

test('resolves active breathing animation classes and play state', () => {
  const activeRunning = resolveMonolithMotion('active', false);
  assert.equal(activeRunning.isBreathing, true);
  assert.equal(activeRunning.animationPlayState, 'running');
  assert.match(activeRunning.auraClassName, /animate-monolith-breathe/);
  assert.match(activeRunning.seamClassName, /animate-monolith-seam/);
  assert.match(activeRunning.floorClassName, /animate-monolith-floor/);

  const activePaused = resolveMonolithMotion('active', true);
  assert.equal(activePaused.isBreathing, false);
  assert.equal(activePaused.animationPlayState, 'paused');
});

test('standby state remains static without breathing animation classes', () => {
  const standby = resolveMonolithMotion('standby', false);
  assert.equal(standby.isBreathing, false);
  assert.doesNotMatch(standby.auraClassName, /animate-monolith-breathe/);
  assert.match(standby.auraClassName, /opacity-15/);
});
