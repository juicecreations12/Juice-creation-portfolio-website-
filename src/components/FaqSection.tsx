import {useState} from 'react';
import {ArrowDown, MessageCircle, Plus} from 'lucide-react';
import type {FaqItem} from '../data/portfolioContent';
import {trackEvent} from '../lib/analytics';
import {buildAttributedWhatsAppUrl} from '../lib/contact';

interface FaqSectionProps {
  items: readonly FaqItem[];
  onStartConversation: () => void;
}

export function FaqSection({items, onStartConversation}: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const handleToggle = (id: string) => {
    setOpenId((current) => {
      const next = current === id ? null : id;
      trackEvent({
        event: 'faq_toggle',
        source: 'FAQ',
        target: id,
        route: '/',
      });
      return next;
    });
  };

  return (
    <section
      id="faq"
      data-reveal
      className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b]"
    >
      <span
        data-scroll-divider
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <div data-reveal-stagger className="space-y-5 lg:col-span-5">
          <div>
            <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
              COMMON ENQUIRIES. CLEAR ANSWERS.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Key details on scope, process, timelines, and starting a project
              with Juice Creation before you submit your brief.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartConversation}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#B8FF2C]/40 bg-[#B8FF2C]/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#B8FF2C] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
            >
              <span>Go to Enquiry Form</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <a
              href={buildAttributedWhatsAppUrl('general', 'FAQ')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent({
                  event: 'whatsapp_click',
                  source: 'FAQ',
                  target: 'faq_cta',
                  route: '/',
                })
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1a212b] bg-[#0b0e13] px-4 py-2 text-xs font-semibold tracking-wider text-slate-200 uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `faq-trigger-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                data-faq-item
                className={`relative overflow-hidden rounded-xl border transition-colors duration-150 ${
                  isOpen
                    ? 'border-[#283546] bg-[#0b0e13]'
                    : 'border-[#1a212b] bg-[#080a0f] hover:border-[#243040]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-[#B8FF2C] transition-opacity duration-200 ${
                    isOpen ? 'opacity-85' : 'opacity-0'
                  }`}
                />

                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B8FF2C]"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-[#B8FF2C]">
                        {item.index}
                      </span>
                      <span className="text-sm font-medium text-slate-100 sm:text-base">
                        {item.question}
                      </span>
                    </div>

                    <Plus
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-45 text-[#B8FF2C]'
                          : 'rotate-0 text-slate-400'
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="border-t border-[#1a212b]/80 px-5 pt-3 pb-4 pl-12 text-sm leading-relaxed text-slate-300"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
