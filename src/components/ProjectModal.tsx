import {useEffect, useRef} from 'react';
import {ArrowUpRight, ExternalLink, MessageCircle, X} from 'lucide-react';
import type {SelectedProject} from '../data/portfolioContent';
import {trackEvent} from '../lib/analytics';
import {buildAttributedWhatsAppUrl} from '../lib/contact';

interface ProjectModalProps {
  project: SelectedProject | null;
  onClose: () => void;
  onDiscussProject: (projectTitle: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onDiscussProject,
}: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) {
      return;
    }
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  const whatsappHref = buildAttributedWhatsAppUrl(
    'project',
    'Modal',
    project.title,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#020305]/85 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-xl border border-[#1a212b] bg-[#0b0e13] p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-300">
            <span className="tabular-nums text-[#B8FF2C]">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.classification}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-md border border-[#1a212b] bg-[#050608] text-slate-300 transition-colors duration-150 hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h3
          id="project-modal-title"
          className="mt-5 font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl"
        >
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[#B8FF2C]">
          {project.category}
        </p>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">
          {project.summary}
        </p>

        <div className="mt-6 border-t border-[#1a212b] pt-4 text-xs font-mono text-slate-400">
          {project.architectureNote}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent({
                  event: 'live_site_click',
                  source: 'Modal',
                  target: project.id,
                  route: '/',
                })
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#B8FF2C]/50 bg-[#B8FF2C]/10 px-4 py-2 text-xs font-semibold text-[#B8FF2C] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
            >
              <span>Visit Live Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent({
                event: 'whatsapp_click',
                source: 'Modal',
                target: project.id,
                route: '/',
              })
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1a212b] bg-[#050608] px-4 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-[#B8FF2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enquire on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => onDiscussProject(project.title)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#B8FF2C] px-4 py-2 text-xs font-semibold text-[#050608] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            <span>Start a Conversation</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
