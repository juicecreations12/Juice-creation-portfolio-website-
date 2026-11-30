import {useEffect} from 'react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Monolith} from './Monolith';

interface NotFoundViewProps {
  requestedPath: string;
  onReturnHome: () => void;
  onGoToContact: () => void;
}

export function NotFoundView({
  requestedPath,
  onReturnHome,
  onGoToContact,
}: NotFoundViewProps) {
  useEffect(() => {
    const previousTitle = document.title;
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    const previousRobots = robotsMeta?.content ?? 'index, follow';

    document.title = 'Page Not Found (404) — Juice Creation';
    if (robotsMeta) {
      robotsMeta.content = 'noindex, follow';
    }

    return () => {
      document.title = previousTitle;
      if (robotsMeta) {
        robotsMeta.content = previousRobots;
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] text-slate-100 flex flex-col justify-between">
      <header className="border-b border-[#1a212b] bg-[#050608]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onReturnHome();
            }}
            className="font-display text-base font-semibold tracking-[0.08em] text-slate-100 uppercase whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            JUICE CREATION
          </a>

          <button
            type="button"
            onClick={onGoToContact}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#B8FF2C]/40 bg-[#B8FF2C]/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#B8FF2C] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            <span>CONTACT STUDIO</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 sm:px-6">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-xs tracking-wider text-[#B8FF2C] uppercase">
              404 // ROUTE NOT FOUND
            </p>

            <h1 className="font-display text-4xl font-semibold tracking-tight text-balance text-slate-50 sm:text-5xl">
              THAT COORDINATE DOES NOT EXIST.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300">
              The route{' '}
              <code className="rounded border border-[#1a212b] bg-[#0b0e13] px-1.5 py-0.5 font-mono text-xs text-slate-200">
                {requestedPath}
              </code>{' '}
              is outside the active Juice Creation showcase. Return to the main
              experience or start a direct project conversation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#B8FF2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#050608] uppercase whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Return Home</span>
              </button>

              <button
                type="button"
                onClick={onGoToContact}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#1a212b] bg-[#0b0e13] px-5 py-2.5 text-xs font-semibold tracking-wider text-slate-200 uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
              >
                <span>Contact</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <Monolith
              powerState="standby"
              isPaused={false}
              interactive={false}
              showTelemetry={false}
              className="scale-90 py-0"
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1a212b] bg-[#050608] py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs font-mono text-slate-400 sm:px-6">
          <span>JUICE CREATION // FUTURE IN MOTION.</span>
          <span>HTTP 404</span>
        </div>
      </footer>
    </div>
  );
}
