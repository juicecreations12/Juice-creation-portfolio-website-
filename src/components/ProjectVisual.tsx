import {Monolith} from './Monolith';

interface ProjectVisualProps {
  projectId: string;
  className?: string;
}

export function ProjectVisual({projectId, className = ''}: ProjectVisualProps) {
  switch (projectId) {
    case 'aurex':
      return (
        <div
          className={`relative flex h-full min-h-[210px] w-full items-center justify-center overflow-hidden bg-[#06080c] ${className}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_65%_30%,rgba(226,232,240,0.09)_0%,rgba(15,23,42,0.14)_45%,transparent_80%)]"
          />
          <svg
            viewBox="0 0 420 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            data-parallax-visual
            className="h-full w-full max-w-[380px] transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
            aria-hidden="true"
          >
            {/* Editorial runway alignment axes */}
            <line x1="28" y1="42" x2="392" y2="42" stroke="#1e293b" strokeWidth="0.8" />
            <line x1="28" y1="218" x2="392" y2="218" stroke="#1e293b" strokeWidth="0.8" />
            <line x1="210" y1="18" x2="210" y2="242" stroke="#1e293b" strokeDasharray="3 4" strokeWidth="0.8" />

            {/* Sculptural monochrome lookbook planes */}
            <polygon
              points="132,34 210,24 198,224 114,212"
              fill="#0f151f"
              stroke="#334155"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
            <polygon
              points="210,24 294,48 278,214 198,224"
              fill="#080b10"
              stroke="#1e293b"
              strokeWidth="1"
            />
            {/* Draped architectural collar fold */}
            <path
              d="M162 66 L210 112 L254 74"
              stroke="#cbd5e1"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <path
              d="M150 132 Q210 162 268 128"
              stroke="#475569"
              strokeOpacity="0.5"
              strokeWidth="1"
            />
            {/* Restrained electric-lime tailoring registration mark */}
            <line
              x1="210"
              y1="112"
              x2="206"
              y2="204"
              stroke="#B8FF2C"
              strokeOpacity="0.72"
              strokeWidth="1.4"
            />
            <circle cx="210" cy="112" r="2.5" fill="#B8FF2C" fillOpacity="0.85" />
          </svg>
        </div>
      );

    case 'monolith':
      return (
        <div
          className={`relative flex h-full min-h-[220px] w-full items-center justify-center overflow-hidden bg-[#040507] ${className}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_48%,rgba(184,255,44,0.1)_0%,rgba(15,23,42,0.12)_48%,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-1/2 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-slate-800 to-transparent"
          />
          <div
            data-parallax-visual
            className="relative flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.04] will-change-transform"
          >
            <Monolith
              powerState="active"
              isPaused={false}
              interactive={false}
              showTelemetry={false}
              className="w-[140px] py-2 [&>div:nth-child(3)]:w-[106px] sm:[&>div:nth-child(3)]:w-[114px] [&>div:nth-child(4)]:w-[160px]"
            />
          </div>
        </div>
      );

    case 'nomad':
      return (
        <div
          className={`relative flex h-48 w-full items-center justify-center overflow-hidden bg-[#06080c] ${className}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(226,232,240,0.07)_0%,transparent_72%)]"
          />
          <svg
            viewBox="0 0 360 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            data-parallax-visual
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
            aria-hidden="true"
          >
            {/* Concentric seasonal menu & table rings */}
            <circle cx="180" cy="100" r="76" stroke="#1e293b" strokeWidth="1" />
            <circle cx="180" cy="100" r="54" stroke="#334155" strokeOpacity="0.65" strokeWidth="0.9" />
            <circle cx="180" cy="100" r="30" fill="#0b1018" stroke="#475569" strokeOpacity="0.6" strokeWidth="1" />
            <path
              d="M64 100 H296"
              stroke="#1e293b"
              strokeWidth="0.8"
            />
            <path
              d="M180 20 V180"
              stroke="#1e293b"
              strokeDasharray="2 4"
              strokeWidth="0.8"
            />
            {/* Course arc highlight */}
            <path
              d="M132 72 A54 54 0 0 1 228 72"
              stroke="#B8FF2C"
              strokeOpacity="0.72"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="180" cy="100" r="3" fill="#B8FF2C" fillOpacity="0.85" />
          </svg>
        </div>
      );

    case 'orbit':
      return (
        <div
          className={`relative flex h-48 w-full items-center justify-center overflow-hidden bg-[#06080c] ${className}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_65%_at_52%_50%,rgba(184,255,44,0.06)_0%,transparent_72%)]"
          />
          <svg
            viewBox="0 0 360 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            data-parallax-visual
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
            aria-hidden="true"
          >
            {/* Sprint grid baselines */}
            <line x1="42" y1="64" x2="318" y2="64" stroke="#1e293b" strokeWidth="0.75" />
            <line x1="42" y1="100" x2="318" y2="100" stroke="#1e293b" strokeWidth="0.75" />
            <line x1="42" y1="136" x2="318" y2="136" stroke="#1e293b" strokeWidth="0.75" />

            {/* Eccentric operational orbits */}
            <ellipse
              cx="180"
              cy="100"
              rx="108"
              ry="42"
              transform="rotate(-12 180 100)"
              stroke="#334155"
              strokeOpacity="0.75"
              strokeWidth="1"
            />
            <ellipse
              cx="180"
              cy="100"
              rx="66"
              ry="26"
              transform="rotate(14 180 100)"
              stroke="#475569"
              strokeOpacity="0.6"
              strokeWidth="0.9"
            />
            {/* Milestone nodes */}
            <circle cx="180" cy="100" r="6" fill="#0b0e13" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="266" cy="76" r="4" fill="#B8FF2C" />
            <circle cx="114" cy="116" r="3" fill="#64748b" />
          </svg>
        </div>
      );

    case 'atelier':
      return (
        <div
          className={`relative flex h-48 w-full items-center justify-center overflow-hidden bg-[#06080c] ${className}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(226,232,240,0.08)_0%,transparent_70%)]"
          />
          <svg
            viewBox="0 0 360 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            data-parallax-visual
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
            aria-hidden="true"
          >
            {/* Axonometric cantilevered architectural volume */}
            <polygon
              points="76,84 196,46 292,82 174,122"
              fill="#111824"
              stroke="#475569"
              strokeOpacity="0.7"
              strokeWidth="1"
            />
            <polygon
              points="76,84 174,122 174,158 76,120"
              fill="#0b1018"
              stroke="#334155"
              strokeWidth="0.9"
            />
            <polygon
              points="174,122 292,82 292,118 174,158"
              fill="#070a0f"
              stroke="#1e293b"
              strokeWidth="0.9"
            />
            {/* Recessed structural column & daylight trace */}
            <line x1="126" y1="138" x2="126" y2="176" stroke="#334155" strokeWidth="1.2" />
            <line x1="234" y1="136" x2="234" y2="176" stroke="#334155" strokeWidth="1.2" />
            <line
              x1="174"
              y1="122"
              x2="292"
              y2="82"
              stroke="#B8FF2C"
              strokeOpacity="0.75"
              strokeWidth="1.4"
            />
          </svg>
        </div>
      );

    case 'laundry-co':
      return (
        <div
          className={`relative flex h-full min-h-[220px] w-full items-center justify-center overflow-hidden bg-[#faf8f4] ${className}`}
        >
          <img
            src="/assets/aistudio/Screenshot_20261130-034555_1_c1a87d4c.png"
            alt="The Laundry Co. live website preview"
            width={720}
            height={401}
            loading="lazy"
            decoding="async"
            data-parallax-visual
            className="h-full w-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
          />
        </div>
      );

    case 'burnt':
      return (
        <div
          className={`relative flex h-[280px] w-full items-center justify-center overflow-hidden bg-[#111111] sm:h-[320px] ${className}`}
        >
          <img
            src="/assets/aistudio/Screenshot_20261206-233838_1_82e139f7.png"
            alt="BURNT. concept website preview — Not made to behave"
            width={720}
            height={958}
            loading="lazy"
            decoding="async"
            data-parallax-visual
            className="h-full w-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] will-change-transform"
          />
        </div>
      );

    default:
      return null;
  }
}
