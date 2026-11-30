import {useCallback, useEffect, useRef, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {ensureGsapRegistered} from '../lib/gsap';
import {
  getIntroPhaseProgress,
  getIntroPhaseSpec,
  type IntroPhase,
} from '../lib/introSequence';
import {Monolith} from './Monolith';

interface OpeningSequenceProps {
  isOpen: boolean;
  onComplete: () => void;
}

export function OpeningSequence({isOpen, onComplete}: OpeningSequenceProps) {
  const [phase, setPhase] = useState<IntroPhase>('void');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const atmosphereRef = useRef<HTMLDivElement | null>(null);
  const verticalAxisRef = useRef<HTMLDivElement | null>(null);
  const monolithStageRef = useRef<HTMLDivElement | null>(null);
  const indicatorsRef = useRef<HTMLDivElement | null>(null);
  const datumLinesRef = useRef<HTMLDivElement | null>(null);
  const progressWrapRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
  const taglineRulesRef = useRef<HTMLSpanElement[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const setTaglineRuleRef = (index: number) => (el: HTMLSpanElement | null) => {
    if (el) {
      taglineRulesRef.current[index] = el;
    }
  };

  const finishIntro = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    setPhase('complete');
    onCompleteRef.current();
  }, []);

  const handleSkip = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    timelineRef.current?.kill();
    const gsap = ensureGsapRegistered();
    const root = rootRef.current;
    if (!root) {
      finishIntro();
      return;
    }
    gsap.to(root, {
      opacity: 0,
      duration: 0.24,
      ease: 'power2.out',
      onComplete: finishIntro,
    });
  }, [finishIntro]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    completedRef.current = false;
    setPhase('void');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return;
    }

    const gsap = ensureGsapRegistered();
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const ctx = gsap.context(() => {
      const monolithAtmosphere = root.querySelectorAll(
        '[data-monolith-layer="atmosphere"]',
      );
      const monolithLighting = root.querySelectorAll(
        '[data-monolith-layer="lighting"]',
      );
      const monolithCore = root.querySelectorAll(
        '[data-monolith-layer="core"]',
      );
      const monolithFloor = root.querySelectorAll(
        '[data-monolith-layer="floor"]',
      );

      gsap.set(root, {opacity: 1, y: 0});
      gsap.set(atmosphereRef.current, {opacity: 0, scale: 0.92});
      gsap.set(verticalAxisRef.current, {opacity: 0, scaleY: 0});
      gsap.set(monolithStageRef.current, {opacity: 0, y: 34, scale: 0.93});
      gsap.set(monolithAtmosphere, {opacity: 0});
      gsap.set(monolithLighting, {opacity: 0});
      gsap.set(monolithCore, {opacity: 0, scaleY: 0.35, transformOrigin: '50% 50%'});
      gsap.set(monolithFloor, {opacity: 0, scaleX: 0.72});
      gsap.set(indicatorsRef.current, {opacity: 0, y: -6});
      gsap.set(datumLinesRef.current, {opacity: 0, scaleX: 0});
      gsap.set(progressWrapRef.current, {opacity: 0});
      gsap.set(brandRef.current, {opacity: 0, y: 26});
      gsap.set(taglineRef.current, {opacity: 0, y: 14});
      gsap.set(taglineRulesRef.current, {scaleX: 0, opacity: 0});

      const tl = gsap.timeline({
        defaults: {ease: 'power3.out'},
      });
      timelineRef.current = tl;

      // PHASE 01 — THE VOID: Near-total darkness with subtle atmospheric depth
      tl.call(() => setPhase('void'), undefined, 0)
        .to(
          atmosphereRef.current,
          {opacity: 0.72, scale: 1, duration: 1.05, ease: 'sine.out'},
          0.08,
        )
        .to(
          verticalAxisRef.current,
          {opacity: 0.45, scaleY: 1, duration: 0.95, ease: 'power2.out'},
          0.22,
        )

        // PHASE 02 — EMERGENCE: Sculptural obsidian Monolith & directional key-light appear
        .call(() => setPhase('emergence'), undefined, 0.88)
        .to(
          monolithStageRef.current,
          {opacity: 1, y: 0, scale: 1, duration: 1.55, ease: 'power3.out'},
          0.92,
        )
        .to(
          monolithLighting,
          {opacity: 1, duration: 1.35, ease: 'sine.inOut'},
          1.15,
        )
        .to(
          monolithFloor,
          {opacity: 0.45, scaleX: 0.9, duration: 1.15, ease: 'power2.out'},
          1.35,
        )

        // PHASE 03 — SYSTEM AWAKENING: Core lime aperture + restrained perimeter indicators
        .call(() => setPhase('awakening'), undefined, 2.35)
        .to(
          monolithCore,
          {opacity: 1, scaleY: 1, duration: 1.1, ease: 'power2.out'},
          2.4,
        )
        .to(
          monolithAtmosphere,
          {opacity: 1, duration: 1.1, ease: 'sine.out'},
          2.45,
        )
        .to(
          monolithFloor,
          {opacity: 1, scaleX: 1, duration: 0.95, ease: 'power2.out'},
          2.45,
        )
        .to(
          datumLinesRef.current,
          {opacity: 1, scaleX: 1, duration: 0.95, ease: 'power2.out'},
          2.45,
        )
        .to(
          indicatorsRef.current,
          {opacity: 1, y: 0, duration: 0.75, ease: 'power2.out'},
          2.55,
        )
        .to(
          progressWrapRef.current,
          {opacity: 1, duration: 0.75, ease: 'power2.out'},
          2.55,
        )

        // PHASE 04 — BRAND REVELATION: JUICE CREATION & FUTURE IN MOTION.
        .call(() => setPhase('revelation'), undefined, 3.5)
        .to(
          monolithStageRef.current,
          {y: -14, scale: 0.95, duration: 1.05, ease: 'power2.inOut'},
          3.5,
        )
        .to(
          verticalAxisRef.current,
          {opacity: 0.2, duration: 0.8, ease: 'sine.out'},
          3.55,
        )
        .to(
          brandRef.current,
          {opacity: 1, y: 0, duration: 0.9, ease: 'power3.out'},
          3.72,
        )
        .to(
          taglineRef.current,
          {opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'},
          4.05,
        )
        .to(
          taglineRulesRef.current,
          {scaleX: 1, opacity: 1, duration: 0.75, ease: 'power2.out'},
          4.15,
        )

        // PHASE 05 — TRANSITION: Smooth dissolve directly into the live homepage
        .call(() => setPhase('transition'), undefined, 5.55)
        .to(
          root,
          {
            opacity: 0,
            y: -10,
            duration: 0.85,
            ease: 'power2.inOut',
            onComplete: finishIntro,
          },
          5.62,
        );
    }, rootRef);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [isOpen, finishIntro, handleSkip]);

  if (!isOpen) {
    return null;
  }

  const phaseSpec = getIntroPhaseSpec(phase);
  const progress = getIntroPhaseProgress(phase);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Juice Creation cinematic opening"
      data-testid="cinematic-intro"
      data-intro-phase={phase}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#020305] px-4 py-5 text-slate-100 sm:px-8 sm:py-7"
    >
      {/* PHASE 01: Deep ambient radial void + faint vertical axis hairline */}
      <div
        ref={atmosphereRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_58%_48%_at_50%_46%,rgba(184,255,44,0.08)_0%,rgba(15,23,42,0.2)_38%,rgba(2,3,5,1)_78%)] will-change-[transform,opacity]"
      />
      <div
        ref={verticalAxisRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-12 left-1/2 w-[1px] -translate-x-1/2 origin-center bg-gradient-to-b from-transparent via-slate-800/70 to-transparent will-change-[transform,opacity]"
      />

      {/* Top perimeter bar: restrained phase indicator + always-accessible Skip button */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div
          ref={indicatorsRef}
          aria-live="polite"
          className="flex min-w-0 items-center gap-2.5 font-mono text-xs tracking-wider text-slate-400 will-change-[transform,opacity]"
        >
          <span className="tabular-nums text-[#B8FF2C]">
            PHASE {phaseSpec.marker}
          </span>
          <span className="text-slate-600" aria-hidden="true">
            /
          </span>
          <span className="truncate uppercase text-slate-200">
            {phaseSpec.label}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          aria-label="Skip intro"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-slate-800 bg-[#07090d]/90 px-4 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-[#B8FF2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
        >
          <span>Skip Intro</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Center Stage: Emerging Monolith + Horizon Datum Rules */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center py-2">
        {/* PHASE 03: Restrained horizontal calibration datum lines */}
        <div
          ref={datumLinesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-1/2 flex -translate-y-1/2 items-center justify-between gap-24 sm:inset-x-16 lg:inset-x-24 will-change-[transform,opacity]"
        >
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-slate-800/90 to-[#B8FF2C]/30" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-slate-800/90 to-[#B8FF2C]/30" />
        </div>

        <div
          ref={monolithStageRef}
          className="relative flex flex-col items-center will-change-[transform,opacity]"
        >
          <Monolith
            powerState="active"
            isPaused={false}
            interactive={false}
            showTelemetry={false}
            className="scale-[0.76] sm:scale-90 lg:scale-95 py-0"
          />
        </div>

        {/* PHASE 04: Brand & Tagline Revelation Lockup */}
        <div className="relative z-20 mt-1 flex flex-col items-center text-center sm:mt-3">
          <div className="overflow-hidden">
            <div
              ref={brandRef}
              className="font-display text-2xl font-semibold tracking-[0.22em] text-slate-50 uppercase sm:text-4xl will-change-[transform,opacity]"
            >
              JUICE CREATION
            </div>
          </div>

          <div
            ref={taglineRef}
            className="mt-2.5 flex items-center gap-3 text-xs font-mono tracking-[0.26em] text-[#B8FF2C] uppercase sm:text-sm will-change-[transform,opacity]"
          >
            <span
              ref={setTaglineRuleRef(0)}
              aria-hidden="true"
              className="h-[1px] w-6 origin-right bg-[#B8FF2C]/60 sm:w-10 will-change-[transform,opacity]"
            />
            <span>FUTURE IN MOTION.</span>
            <span
              ref={setTaglineRuleRef(1)}
              aria-hidden="true"
              className="h-[1px] w-6 origin-left bg-[#B8FF2C]/60 sm:w-10 will-change-[transform,opacity]"
            />
          </div>
        </div>
      </div>

      {/* Bottom perimeter: subtle calibration progress bar + non-blocking exit hint */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col gap-3">
        <div
          ref={progressWrapRef}
          aria-hidden="true"
          className="h-[1px] w-full overflow-hidden bg-slate-900 will-change-opacity"
        >
          <div
            className="h-full w-full origin-left bg-[#B8FF2C]/70 transition-transform duration-700 ease-out will-change-transform"
            style={{transform: `scaleX(${progress})`}}
          />
        </div>

        <div className="flex items-center justify-between gap-4 text-[11px] font-mono text-slate-500">
          <span className="whitespace-nowrap">The Monolith Experience</span>
          <span className="whitespace-nowrap">
            <span className="sm:hidden">Esc / Skip</span>
            <span className="hidden sm:inline">
              Press Esc or Skip Intro to enter
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
