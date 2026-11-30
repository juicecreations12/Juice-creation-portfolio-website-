import {useId, type CSSProperties} from 'react';
import {
  resolveMonolithMotion,
  type MonolithPowerState,
} from '../lib/monolithPower';

interface MonolithProps {
  powerState: MonolithPowerState;
  isPaused: boolean;
  onCyclePower?: () => void;
  interactive?: boolean;
  showTelemetry?: boolean;
  className?: string;
}

export function Monolith({
  powerState,
  isPaused,
  onCyclePower,
  interactive = true,
  showTelemetry = true,
  className = '',
}: MonolithProps) {
  const uid = useId().replace(/:/g, '');
  const motion = resolveMonolithMotion(powerState, isPaused);
  const playStyle: CSSProperties = {
    animationPlayState: motion.animationPlayState,
  };

  const mainFaceGradId = `monolith-face-${uid}`;
  const shoulderBevelGradId = `monolith-shoulder-${uid}`;
  const bevelWingGradId = `monolith-wing-${uid}`;
  const directionalSheenId = `monolith-sheen-${uid}`;
  const rimHighlightId = `monolith-rim-${uid}`;
  const limeSpillId = `monolith-spill-${uid}`;
  const spineCoreId = `monolith-spine-${uid}`;
  const crownEdgeId = `monolith-crown-${uid}`;
  const plinthShadowId = `monolith-plinth-${uid}`;

  const sculptureMarkup = (
    <>
      {/* Pre-rendered ambient electric-lime containment aura (opacity + scale3d only) */}
      <div
        data-monolith-layer="atmosphere"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 top-4 bottom-8 will-change-[transform,opacity]"
      >
        <div
          style={playStyle}
          className={`h-full w-full rounded-full bg-[radial-gradient(ellipse_62%_56%_at_57%_48%,rgba(184,255,44,0.28)_0%,rgba(184,255,44,0.08)_42%,transparent_74%)] transition-opacity duration-500 will-change-[transform,opacity] ${motion.auraClassName}`}
        />
      </div>

      {/* Cinematic top-left key-light atmospheric wash */}
      <div
        data-monolith-layer="lighting"
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -left-10 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(226,232,240,0.09)_0%,rgba(148,163,184,0.02)_46%,transparent_72%)] will-change-[transform,opacity]"
      />

      {/* Monumental Asymmetric Obsidian Monolith (SVG + Compositor Glow) */}
      <div
        data-monolith-layer="body"
        className="relative z-10 w-[186px] sm:w-[228px] lg:w-[252px] aspect-[300/580] will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 300 580"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Primary brushed obsidian front-left oblique plane */}
            <linearGradient
              id={mainFaceGradId}
              x1="36"
              y1="38"
              x2="188"
              y2="546"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#19212c" />
              <stop offset="22%" stopColor="#10151e" />
              <stop offset="68%" stopColor="#070a0f" />
              <stop offset="100%" stopColor="#030406" />
            </linearGradient>

            {/* Left architectural chamfer bevel face */}
            <linearGradient
              id={shoulderBevelGradId}
              x1="28"
              y1="82"
              x2="48"
              y2="520"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#232d3b" />
              <stop offset="40%" stopColor="#111720" />
              <stop offset="100%" stopColor="#040608" />
            </linearGradient>

            {/* Recessed oblique right architectural wing */}
            <linearGradient
              id={bevelWingGradId}
              x1="176"
              y1="14"
              x2="264"
              y2="532"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0c1118" />
              <stop offset="45%" stopColor="#06080c" />
              <stop offset="100%" stopColor="#020304" />
            </linearGradient>

            {/* Directional overhead-left metallic key-light sweep */}
            <linearGradient
              id={directionalSheenId}
              x1="34"
              y1="62"
              x2="170"
              y2="340"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.16" />
              <stop offset="35%" stopColor="#94a3b8" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#050608" stopOpacity="0" />
            </linearGradient>

            {/* Crisp titanium-obsidian ridge rim highlight */}
            <linearGradient
              id={rimHighlightId}
              x1="38"
              y1="74"
              x2="176"
              y2="16"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#64748b" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#cbd5e1" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.2" />
            </linearGradient>

            {/* Controlled electric-lime directional edge spill onto obsidian face */}
            <linearGradient
              id={limeSpillId}
              x1="174"
              y1="276"
              x2="112"
              y2="276"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B8FF2C" stopOpacity="0.24" />
              <stop offset="36%" stopColor="#B8FF2C" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#B8FF2C" stopOpacity="0" />
            </linearGradient>

            {/* Internal vertical aperture core gradient */}
            <linearGradient
              id={spineCoreId}
              x1="0"
              y1="40"
              x2="0"
              y2="528"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B8FF2C" stopOpacity="0" />
              <stop offset="12%" stopColor="#B8FF2C" stopOpacity="0.92" />
              <stop offset="52%" stopColor="#DEFF99" stopOpacity="1" />
              <stop offset="88%" stopColor="#B8FF2C" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#B8FF2C" stopOpacity="0" />
            </linearGradient>

            {/* Crown diagonal rim highlight */}
            <linearGradient
              id={crownEdgeId}
              x1="44"
              y1="72"
              x2="254"
              y2="54"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B8FF2C" stopOpacity="0.06" />
              <stop offset="56%" stopColor="#B8FF2C" stopOpacity="0.88" />
              <stop offset="78%" stopColor="#B8FF2C" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#B8FF2C" stopOpacity="0.04" />
            </linearGradient>

            {/* Deep ambient shadow beneath cantilever base */}
            <linearGradient
              id={plinthShadowId}
              x1="150"
              y1="504"
              x2="150"
              y2="564"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#010203" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#020305" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle Cantilevered Void Shadow Beneath Artifact */}
          <polygon
            points="30,524 172,548 250,512 224,562 62,562"
            fill={`url(#${plinthShadowId})`}
          />

          {/* Left Outer Chamfered Shoulder Plane */}
          <polygon
            points="32,96 48,74 42,462 30,450"
            fill={`url(#${shoulderBevelGradId})`}
          />
          {/* Lower Left Cantilevered Plinth Step */}
          <polygon
            points="42,462 56,472 56,526 38,518"
            fill="#06080c"
            stroke="#1e293b"
            strokeOpacity="0.45"
            strokeWidth="0.75"
          />

          {/* Main Front-Left Asymmetric Obsidian Plane with Lower Architectural Step */}
          <polygon
            points="48,74 176,16 172,542 56,526 56,472 42,462"
            fill={`url(#${mainFaceGradId})`}
          />

          {/* Secondary Sculpted Upper-Left Facet Plane */}
          <polygon
            points="48,74 176,16 146,288 44,234"
            fill={`url(#${directionalSheenId})`}
          />

          {/* Right Oblique Recessed Wing */}
          <polygon
            points="176,16 258,58 244,506 172,542"
            fill={`url(#${bevelWingGradId})`}
          />

          {/* Deep Recessed Architectural Canyon Channel */}
          <polygon
            points="174,16 178,16 174,542 170,542"
            fill="#020305"
          />

          {/* Engineered Upper-Right Diagonal Relief Aperture */}
          <polygon
            points="175,134 252,154 250,186 174,168"
            fill="#020304"
            stroke="#1e293b"
            strokeOpacity="0.65"
            strokeWidth="0.8"
          />

          {/* Secondary Lower-Right Milled Relief Groove */}
          <polygon
            points="173,372 246,386 245,402 173,390"
            fill="#020304"
            stroke="#1e293b"
            strokeOpacity="0.5"
            strokeWidth="0.75"
          />

          {/* Lower Plinth Angled Chamfer Facet */}
          <polygon
            points="56,526 172,542 244,506 216,534 72,538"
            fill="#030406"
            stroke="#1e293b"
            strokeOpacity="0.42"
            strokeWidth="0.75"
          />

          {/* Precision Milled Datum Engravings */}
          <line
            x1="66"
            y1="382"
            x2="152"
            y2="386"
            stroke="#475569"
            strokeOpacity="0.32"
            strokeWidth="0.9"
          />
          <line
            x1="66"
            y1="391"
            x2="124"
            y2="394"
            stroke="#475569"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          />

          {/* GSAP-Targetable Directional Lighting & Edge Rim Layer */}
          <g
            data-monolith-layer="lighting"
            className="will-change-[transform,opacity]"
          >
            {/* Left Crown & Chamfer Metallic Rim */}
            <polyline
              points="32,96 48,74 176,16"
              stroke={`url(#${rimHighlightId})`}
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Vertical Shoulder Ridge Hairline */}
            <line
              x1="48"
              y1="74"
              x2="42"
              y2="462"
              stroke="#64748b"
              strokeOpacity="0.28"
              strokeWidth="0.85"
            />
            {/* Lower Cantilever Step Rim */}
            <polyline
              points="30,450 42,462 56,472 56,526 38,518"
              stroke="#475569"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            {/* Base Horizon Edge Highlight */}
            <polyline
              points="56,526 172,542 244,506"
              stroke="#334155"
              strokeOpacity="0.52"
              strokeWidth="0.9"
            />
            {/* Outer Right Wing Boundary Edge */}
            <polyline
              points="176,16 258,58 244,506 172,542"
              stroke="#334155"
              strokeOpacity="0.5"
              strokeWidth="0.95"
            />
          </g>

          {/* Controlled Breathing Electric-Lime Aperture Illumination Group */}
          <g data-monolith-layer="core" className="will-change-[transform,opacity]">
            <g
              style={playStyle}
              className={`transition-opacity duration-500 will-change-[transform,opacity] ${motion.seamClassName}`}
            >
              {/* Controlled electric-lime wash across front bevel adjacent to spine */}
              <polygon
                points="108,48 175,18 171,540 114,530"
                fill={`url(#${limeSpillId})`}
              />

              {/* Precision asymmetric crown refraction highlight */}
              <polyline
                points="54,71 176,16 250,54"
                stroke={`url(#${crownEdgeId})`}
                strokeWidth="1.45"
                strokeLinecap="round"
              />

              {/* Upper-right recessed relief electric-lime hairline glint */}
              <line
                x1="175"
                y1="135"
                x2="244"
                y2="152"
                stroke="#B8FF2C"
                strokeOpacity="0.44"
                strokeWidth="0.95"
              />

              {/* Lower-right recessed relief micro-glint */}
              <line
                x1="173"
                y1="373"
                x2="218"
                y2="381"
                stroke="#B8FF2C"
                strokeOpacity="0.24"
                strokeWidth="0.75"
              />

              {/* Soft internal aperture bloom (pure stroke, zero SVG blur filter) */}
              <line
                x1="175"
                y1="38"
                x2="171"
                y2="526"
                stroke="#B8FF2C"
                strokeOpacity="0.22"
                strokeWidth="7.5"
                strokeLinecap="round"
              />

              {/* Razor-sharp electric-lime core channel */}
              <line
                x1="175"
                y1="32"
                x2="171"
                y2="530"
                stroke={`url(#${spineCoreId})`}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>

        {/* Optional calibration footer ticks (disabled in intro) */}
        {showTelemetry && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-8 flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-slate-500/90"
          >
            <span>JC-01</span>
            <span className="tabular-nums text-[#B8FF2C]/85">
              {motion.spec.outputDraw}
            </span>
          </span>
        )}
      </div>

      {/* Asymmetric Grounded Chamber Reflection & Horizon Line */}
      <div
        data-monolith-layer="floor"
        className="relative z-0 -mt-4 flex w-[260px] sm:w-[320px] flex-col items-center will-change-[transform,opacity]"
      >
        <div
          aria-hidden="true"
          style={playStyle}
          className={`pointer-events-none h-11 w-full translate-x-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(184,255,44,0.32)_0%,rgba(184,255,44,0.08)_50%,transparent_76%)] transition-opacity duration-500 will-change-[transform,opacity] ${motion.floorClassName}`}
        />
        <div
          aria-hidden="true"
          className="h-[1px] w-4/5 bg-gradient-to-r from-transparent via-slate-700/75 to-transparent"
        />
      </div>
    </>
  );

  if (!interactive) {
    return (
      <div
        data-testid="monolith"
        data-power-state={powerState}
        data-paused={String(isPaused)}
        className={`relative flex w-full max-w-[380px] flex-col items-center justify-center py-4 select-none ${className}`}
      >
        {sculptureMarkup}
      </div>
    );
  }

  return (
    <div
      data-testid="monolith"
      data-power-state={powerState}
      data-paused={String(isPaused)}
      className={`relative flex w-full max-w-[380px] flex-col items-center justify-center py-6 sm:py-10 select-none ${className}`}
    >
      <button
        type="button"
        onClick={onCyclePower}
        aria-label={`Monolith power state: ${motion.spec.label}. Click to cycle power state.`}
        className="group relative flex cursor-pointer flex-col items-center justify-center rounded-md transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8FF2C]"
      >
        {sculptureMarkup}
      </button>
    </div>
  );
}
