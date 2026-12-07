interface InterlockingMarkProps {
  className?: string;
}

export function InterlockingMark({className = ''}: InterlockingMarkProps) {
  return (
    <div
      data-testid="interlocking-mark"
      className={`relative flex items-center justify-center select-none ${className}`}
    >
      {/* Pre-rendered ambient electric-lime aura (compositor transform + opacity only) */}
      <div
        data-logo-layer="aura"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_center,rgba(182,236,73,0.28)_0%,rgba(184,255,44,0.1)_42%,transparent_72%)] will-change-[transform,opacity]"
      />

      {/* Precision calibration ring pulsing on lock-in */}
      <div
        data-logo-layer="lock-ring"
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full border border-[#B8FF2C]/35 will-change-[transform,opacity]"
      />

      <svg
        viewBox="0 0 1264 1264"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="jc-mark-face-main"
            x1="200"
            y1="200"
            x2="1080"
            y2="1060"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#C1F45A" />
            <stop offset="55%" stopColor="#B6EC49" />
            <stop offset="100%" stopColor="#A6DC3B" />
          </linearGradient>

          <linearGradient
            id="jc-mark-face-bevel"
            x1="220"
            y1="220"
            x2="1060"
            y2="1040"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#B8EE4D" />
            <stop offset="100%" stopColor="#9ED334" />
          </linearGradient>
        </defs>

        {/* ARM 01 — TOP-LEFT INTERLOCKING HOOK */}
        <g
          data-logo-arm="top"
          className="will-change-[transform,opacity]"
        >
          {/* Top angled bevel */}
          <polygon
            points="259,212 668,215 600,325 190,323"
            fill="url(#jc-mark-face-bevel)"
          />
          {/* Right shoulder chamfer */}
          <polygon
            points="681,223 811,456 748,567 614,333"
            fill="url(#jc-mark-face-bevel)"
          />
          {/* Primary inner L-hook face */}
          <polygon
            points="192,338 601,339 735,576 611,575 538,449 391,448 323,560"
            fill="url(#jc-mark-face-main)"
          />
        </g>

        {/* ARM 02 — RIGHT INTERLOCKING LOOP */}
        <g
          data-logo-arm="right"
          className="will-change-[transform,opacity]"
        >
          {/* Upper horizontal bridge */}
          <polygon
            points="816,337 1012,338 948,443 819,443 761,339"
            fill="url(#jc-mark-face-bevel)"
          />
          {/* Outer diagonal spine */}
          <polygon
            points="1026,344 1089,460 887,801 823,688"
            fill="url(#jc-mark-face-main)"
          />
          {/* Lower horizontal inner bar */}
          <polygon
            points="612,698 811,698 876,815 609,813 545,699"
            fill="url(#jc-mark-face-bevel)"
          />
        </g>

        {/* ARM 03 — BOTTOM-LEFT INTERLOCKING HOOK */}
        <g
          data-logo-arm="bottom"
          className="will-change-[transform,opacity]"
        >
          {/* Upper-left chamfer shoulder */}
          <polygon
            points="397,462 525,462 389,691 262,691"
            fill="url(#jc-mark-face-bevel)"
          />
          {/* Inner hooked chevron */}
          <polygon
            points="536,475 596,582 530,700 599,822 740,828 611,1050 404,698"
            fill="url(#jc-mark-face-main)"
          />
          {/* Outer lower-left diagonal bevel */}
          <polygon
            points="261,705 391,706 596,1060 468,1057"
            fill="url(#jc-mark-face-bevel)"
          />
        </g>
      </svg>
    </div>
  );
}
