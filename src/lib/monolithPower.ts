export type MonolithPowerState = 'standby' | 'active' | 'peak';

export interface MonolithPowerSpec {
  id: MonolithPowerState;
  label: string;
  summary: string;
  cadenceLabel: string;
  cycleSeconds: number | null;
  outputDraw: string;
  peakOpacity: string;
  auraAnimationClass: string;
  seamAnimationClass: string;
  floorAnimationClass: string;
  staticAuraOpacityClass: string;
  staticSeamOpacityClass: string;
}

const POWER_SPECS: Record<MonolithPowerState, MonolithPowerSpec> = {
  standby: {
    id: 'standby',
    label: 'Standby',
    summary: 'Low-luminance containment hold',
    cadenceLabel: 'Static hold',
    cycleSeconds: null,
    outputDraw: '14 W',
    peakOpacity: '0.16',
    auraAnimationClass: '',
    seamAnimationClass: '',
    floorAnimationClass: '',
    staticAuraOpacityClass: 'opacity-15 scale-95',
    staticSeamOpacityClass: 'opacity-30',
  },
  active: {
    id: 'active',
    label: 'Active',
    summary: 'Rhythmic electric-lime breathing cycle',
    cadenceLabel: '5.6 s cycle',
    cycleSeconds: 5.6,
    outputDraw: '140 W',
    peakOpacity: '0.78',
    auraAnimationClass: 'animate-monolith-breathe',
    seamAnimationClass: 'animate-monolith-seam',
    floorAnimationClass: 'animate-monolith-floor',
    staticAuraOpacityClass: 'opacity-65 scale-100',
    staticSeamOpacityClass: 'opacity-85',
  },
  peak: {
    id: 'peak',
    label: 'Peak',
    summary: 'Accelerated high-output resonance',
    cadenceLabel: '3.4 s cycle',
    cycleSeconds: 3.4,
    outputDraw: '320 W',
    peakOpacity: '0.92',
    auraAnimationClass: 'animate-monolith-breathe-fast',
    seamAnimationClass: 'animate-monolith-seam [animation-duration:3.4s]',
    floorAnimationClass: 'animate-monolith-floor [animation-duration:3.4s]',
    staticAuraOpacityClass: 'opacity-90 scale-105',
    staticSeamOpacityClass: 'opacity-100',
  },
};

const STATE_ORDER: MonolithPowerState[] = ['standby', 'active', 'peak'];

export interface ResolvedMonolithMotion {
  spec: MonolithPowerSpec;
  isBreathing: boolean;
  isPaused: boolean;
  auraClassName: string;
  seamClassName: string;
  floorClassName: string;
  animationPlayState: 'running' | 'paused';
}

export function getMonolithPowerSpec(state: MonolithPowerState): MonolithPowerSpec {
  return POWER_SPECS[state];
}

export function getAllMonolithPowerSpecs(): MonolithPowerSpec[] {
  return STATE_ORDER.map((id) => POWER_SPECS[id]);
}

export function getNextPowerState(current: MonolithPowerState): MonolithPowerState {
  const index = STATE_ORDER.indexOf(current);
  const nextIndex = (index + 1) % STATE_ORDER.length;
  return STATE_ORDER[nextIndex];
}

export function resolveMonolithMotion(
  state: MonolithPowerState,
  paused: boolean,
): ResolvedMonolithMotion {
  const spec = getMonolithPowerSpec(state);
  const supportsBreathing = spec.cycleSeconds !== null;
  const isBreathing = supportsBreathing && !paused;

  return {
    spec,
    isBreathing,
    isPaused: paused,
    auraClassName: supportsBreathing
      ? `monolith-animated ${spec.auraAnimationClass}`
      : spec.staticAuraOpacityClass,
    seamClassName: supportsBreathing
      ? `monolith-animated ${spec.seamAnimationClass}`
      : spec.staticSeamOpacityClass,
    floorClassName: supportsBreathing
      ? `monolith-animated ${spec.floorAnimationClass}`
      : 'opacity-15 scale-95',
    animationPlayState: paused ? 'paused' : 'running',
  };
}
