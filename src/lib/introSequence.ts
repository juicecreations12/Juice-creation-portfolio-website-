export type IntroPhase =
  | 'void'
  | 'emergence'
  | 'awakening'
  | 'revelation'
  | 'transition'
  | 'complete';

export interface IntroPhaseSpec {
  id: IntroPhase;
  label: string;
  marker: string;
}

export const INTRO_PHASES: readonly IntroPhaseSpec[] = [
  {id: 'void', label: 'The Void', marker: '01'},
  {id: 'emergence', label: 'Emergence', marker: '02'},
  {id: 'awakening', label: 'System Awakening', marker: '03'},
  {id: 'revelation', label: 'Brand Revelation', marker: '04'},
  {id: 'transition', label: 'Transition', marker: '05'},
  {id: 'complete', label: 'Complete', marker: '05'},
] as const;

const PHASE_PROGRESS: Record<IntroPhase, number> = {
  void: 0.16,
  emergence: 0.38,
  awakening: 0.62,
  revelation: 0.86,
  transition: 1,
  complete: 1,
};

export function shouldSkipIntro(
  search: string,
  prefersReducedMotion: boolean,
): boolean {
  if (prefersReducedMotion) {
    return true;
  }
  if (!search) {
    return false;
  }
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1' || params.get('skipIntro') === '1';
}

export function getIntroPhaseSpec(phase: IntroPhase): IntroPhaseSpec {
  return (
    INTRO_PHASES.find((entry) => entry.id === phase) ?? INTRO_PHASES[0]
  );
}

export function getIntroPhaseProgress(phase: IntroPhase): number {
  return PHASE_PROGRESS[phase];
}
