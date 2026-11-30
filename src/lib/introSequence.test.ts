import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getIntroPhaseProgress,
  getIntroPhaseSpec,
  INTRO_PHASES,
  shouldSkipIntro,
} from './introSequence';

test('defines all five cinematic stages plus completion in exact order', () => {
  assert.deepEqual(
    INTRO_PHASES.map((phase) => phase.id),
    ['void', 'emergence', 'awakening', 'revelation', 'transition', 'complete'],
  );
  assert.equal(getIntroPhaseSpec('void').marker, '01');
  assert.equal(getIntroPhaseSpec('awakening').label, 'System Awakening');
  assert.equal(getIntroPhaseSpec('revelation').marker, '04');
  assert.equal(getIntroPhaseSpec('transition').marker, '05');
});

test('computes monotonic progress values across all phases', () => {
  const sequence = [
    getIntroPhaseProgress('void'),
    getIntroPhaseProgress('emergence'),
    getIntroPhaseProgress('awakening'),
    getIntroPhaseProgress('revelation'),
    getIntroPhaseProgress('transition'),
  ];
  for (let i = 1; i < sequence.length; i += 1) {
    assert.ok(sequence[i] > sequence[i - 1]);
  }
  assert.equal(getIntroPhaseProgress('transition'), 1);
});

test('skips intro when reduced motion is preferred or autostart=1 is present', () => {
  assert.equal(shouldSkipIntro('', true), true);
  assert.equal(shouldSkipIntro('?autostart=1', false), true);
  assert.equal(shouldSkipIntro('?skipIntro=1', false), true);
  assert.equal(shouldSkipIntro('?foo=bar', false), false);
  assert.equal(shouldSkipIntro('', false), false);
});
