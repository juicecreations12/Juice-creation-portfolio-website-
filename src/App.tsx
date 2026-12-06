import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {FaqSection} from './components/FaqSection';
import {OpeningSequence} from './components/OpeningSequence';
import {ProjectVisual} from './components/ProjectVisual';
import {
  CAPABILITIES,
  EXPERIMENTS,
  FAQ_ITEMS,
  FOOTER_NAV,
  NAV_ITEMS,
  SELECTED_PROJECTS,
  SOCIAL_LINKS,
  type ProjectClassification,
  type SelectedProject,
} from './data/portfolioContent';
import {initPlausibleAnalytics, trackEvent} from './lib/analytics';
import {
  buildAttributedMailtoUrl,
  buildAttributedWhatsAppUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
  encodeNetlifyFormBody,
  evaluateContactField,
  formatEnquirySummaryText,
  NETLIFY_FORM_NAME,
  OFFICIAL_CONTACT,
  PROJECT_BUDGET_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  validateContactInput,
  type ContactFormInput,
  type ContactValidatedField,
  type FieldEvaluation,
  type LeadSource,
} from './lib/contact';
import {ensureGsapRegistered, ScrollTrigger} from './lib/gsap';
import {shouldSkipIntro} from './lib/introSequence';

const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({default: m.ProjectModal})),
);
const NotFoundView = lazy(() =>
  import('./components/NotFoundView').then((m) => ({default: m.NotFoundView})),
);

type WorkFilter = 'All' | ProjectClassification;

function isHomePathname(pathname: string): boolean {
  const normalized = pathname.trim() || '/';
  return normalized === '/' || normalized === '/index.html';
}

function getFieldControlBorderClass(status: FieldEvaluation['status']): string {
  switch (status) {
    case 'valid':
      return 'border-[#B8FF2C]/70 bg-[#0d1410]/45 focus:border-[#B8FF2C]';
    case 'invalid':
      return 'border-rose-500/85 bg-[#0b0e13] focus:border-rose-400';
    case 'idle':
    default:
      return 'border-[#1a212b] bg-[#0b0e13] focus:border-[#B8FF2C]';
  }
}

function getInitialIntroActive(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  return !shouldSkipIntro(window.location.search, prefersReduced);
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const isKnownHomeRoute = isHomePathname(currentPath);

  const [introActive, setIntroActive] = useState<boolean>(() =>
    isHomePathname(typeof window !== 'undefined' ? window.location.pathname : '/')
      ? getInitialIntroActive()
      : false,
  );
  const [workFilter, setWorkFilter] = useState<WorkFilter>('All');
  const [showAllWorks, setShowAllWorks] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] =
    useState<SelectedProject | null>(null);

  const [conversationOpen, setConversationOpen] = useState<boolean>(true);
  const [attributionSource, setAttributionSource] = useState<LeadSource>('Form');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  const [projectType, setProjectType] = useState<string>('');
  const [budget, setBudget] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [honeypotWebsite, setHoneypotWebsite] = useState<string>('');
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<ContactValidatedField, boolean>>
  >({});
  const [hasSubmittedAttempt, setHasSubmittedAttempt] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormInput, string>>
  >({});
  const [submitState, setSubmitState] = useState<
    'idle' | 'loading' | 'delivered' | 'not_configured' | 'error'
  >('idle');
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [fallbackSummary, setFallbackSummary] = useState<string | null>(null);
  const [fallbackSubject, setFallbackSubject] = useState<string>('Project Enquiry');

  const [activeSection, setActiveSection] = useState<string>('#home');

  const mainRef = useRef<HTMLElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const formLoadedAtRef = useRef<number>(Date.now());

  const fieldEvaluations = useMemo(() => {
    const getEval = (field: ContactValidatedField, value: string) =>
      evaluateContactField(field, value, {
        touched: Boolean(touchedFields[field]),
        submitted: hasSubmittedAttempt,
      });

    return {
      fullName: getEval('fullName', fullName),
      email: getEval('email', email),
      whatsappNumber: getEval('whatsappNumber', whatsappNumber),
      projectType: getEval('projectType', projectType),
      budget: getEval('budget', budget),
      description: getEval('description', description),
    };
  }, [
    fullName,
    email,
    whatsappNumber,
    projectType,
    budget,
    description,
    touchedFields,
    hasSubmittedAttempt,
  ]);

  const requiredReadyCount = useMemo(() => {
    let count = 0;
    if (fieldEvaluations.fullName.status === 'valid') count += 1;
    if (fieldEvaluations.email.status === 'valid') count += 1;
    if (fieldEvaluations.projectType.status === 'valid') count += 1;
    if (fieldEvaluations.description.status === 'valid') count += 1;
    return count;
  }, [fieldEvaluations]);

  useEffect(() => {
    initPlausibleAnalytics();
    trackEvent({
      event: 'page_view',
      route: isKnownHomeRoute ? '/' : '/404',
      source: isKnownHomeRoute ? 'Form' : '404',
    });
  }, [isKnownHomeRoute]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const filteredProjects = useMemo(() => {
    if (workFilter === 'All') {
      return SELECTED_PROJECTS;
    }
    return SELECTED_PROJECTS.filter(
      (project) => project.classification === workFilter,
    );
  }, [workFilter]);

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroCopyRef.current) {
      return;
    }
    const gsap = ensureGsapRegistered();
    const heroItems = heroCopyRef.current.querySelectorAll('[data-hero-stagger]');
    if (heroItems.length > 0) {
      gsap.fromTo(
        heroItems,
        {opacity: 0.25, y: 14},
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }
  }, []);

  useEffect(() => {
    if (!isKnownHomeRoute) {
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gsap = ensureGsapRegistered();
    if (prefersReduced || !mainRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      if (!introActive && heroCopyRef.current) {
        const heroItems = heroCopyRef.current.querySelectorAll('[data-hero-stagger]');
        if (heroItems.length > 0) {
          gsap.fromTo(
            heroItems,
            {opacity: 0.3, y: 12},
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        }
      }

      const revealBlocks = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      revealBlocks.forEach((block) => {
        const staggerItems = block.querySelectorAll<HTMLElement>('[data-reveal-stagger]');
        if (staggerItems.length > 0) {
          gsap.fromTo(
            staggerItems,
            {opacity: 0.22, y: 16},
            {
              opacity: 1,
              y: 0,
              duration: 0.62,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: block,
                start: 'top 88%',
                once: true,
              },
            },
          );
        } else {
          gsap.fromTo(
            block,
            {opacity: 0.25, y: 18},
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: block,
                start: 'top 88%',
                once: true,
              },
            },
          );
        }
      });

      const workGrid = mainRef.current?.querySelector('[data-work-grid]');
      const projectCards = gsap.utils.toArray<HTMLElement>('[data-project-card]');
      if (workGrid && projectCards.length > 0) {
        gsap.fromTo(
          projectCards,
          {opacity: 0.25, y: 20},
          {
            opacity: 1,
            y: 0,
            duration: 0.58,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: workGrid,
              start: 'top 88%',
              once: true,
            },
          },
        );
      }

      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        const parallaxTargets = gsap.utils.toArray<HTMLElement>('[data-parallax-visual]');
        parallaxTargets.forEach((target) => {
          gsap.fromTo(
            target,
            {yPercent: -3},
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: target,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            },
          );
        });
      });

      // Global scroll progress hairline in sticky header
      if (scrollProgressRef.current) {
        gsap.fromTo(
          scrollProgressRef.current,
          {scaleX: 0},
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: mainRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.25,
            },
          },
        );
      }

      // Hero departure scrub as visitor descends into the studio sections
      const heroSection = mainRef.current?.querySelector<HTMLElement>('[data-hero-section]');
      const heroBackdrop = mainRef.current?.querySelector<HTMLElement>('[data-hero-backdrop]');
      if (heroSection && heroBackdrop) {
        gsap.fromTo(
          heroBackdrop,
          {yPercent: 0, opacity: 1},
          {
            yPercent: 14,
            opacity: 0.4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          },
        );
      }
      if (heroSection && heroCopyRef.current) {
        gsap.fromTo(
          heroCopyRef.current,
          {y: 0, opacity: 1},
          {
            y: -18,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: '20% top',
              end: 'bottom top',
              scrub: 0.45,
            },
          },
        );
      }

      // Architectural section hairline dividers
      const sectionDividers = gsap.utils.toArray<HTMLElement>('[data-scroll-divider]');
      sectionDividers.forEach((divider) => {
        gsap.fromTo(
          divider,
          {scaleX: 0, opacity: 0.35},
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: divider,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // Capabilities grid staggered cards + left accent rail draw
      const capabilityCards = gsap.utils.toArray<HTMLElement>('[data-capability-card]');
      if (capabilityCards.length > 0) {
        gsap.fromTo(
          capabilityCards,
          {opacity: 0.22, y: 20},
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: capabilityCards[0],
              start: 'top 86%',
              once: true,
            },
          },
        );
      }
      const capabilityRails = gsap.utils.toArray<HTMLElement>('[data-capability-rail]');
      capabilityRails.forEach((rail, idx) => {
        gsap.fromTo(
          rail,
          {scaleY: 0, opacity: 0.4},
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.6,
            delay: idx * 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: rail,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      // FAQ accordion items staggered entrance
      const faqItems = gsap.utils.toArray<HTMLElement>('[data-faq-item]');
      if (faqItems.length > 0) {
        gsap.fromTo(
          faqItems,
          {opacity: 0.22, y: 16},
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: faqItems[0],
              start: 'top 86%',
              once: true,
            },
          },
        );
      }

      // Contact panel elevation reveal
      const contactPanel = mainRef.current?.querySelector<HTMLElement>('[data-contact-panel]');
      if (contactPanel) {
        gsap.fromTo(
          contactPanel,
          {opacity: 0.25, y: 22},
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: contactPanel,
              start: 'top 88%',
              once: true,
            },
          },
        );
      }

      // Active navigation section tracking
      const trackedSections: Array<{selector: string; href: string}> = [
        {selector: '[data-hero-section]', href: '#home'},
        {selector: '#about', href: '#about'},
        {selector: '#work', href: '#work'},
        {selector: '#experiments', href: '#experiments'},
        {selector: '#contact', href: '#contact'},
      ];
      trackedSections.forEach(({selector, href}) => {
        const el = mainRef.current?.querySelector<HTMLElement>(selector);
        if (!el) {
          return;
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(href),
          onEnterBack: () => setActiveSection(href),
        });
      });

      ScrollTrigger.refresh();
    }, mainRef);

    return () => ctx.revert();
  }, [introActive, isKnownHomeRoute]);

  const handleStartConversation = (
    prefillSubject?: string,
    prefillType?: string,
    source: LeadSource = 'Contact',
  ) => {
    setConversationOpen(true);
    setAttributionSource(source);
    setSubmitState('idle');
    setSubmitMessage(null);
    setFieldErrors({});
    setFallbackSummary(null);
    if (prefillType) {
      setProjectType(prefillType);
      setTouchedFields((prev) => ({...prev, projectType: true}));
    }
    if (prefillSubject) {
      setDescription(`Inquiry regarding ${prefillSubject}: `);
    }
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({behavior: 'smooth'});
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 350);
  };

  const handleReturnHomeFrom404 = useCallback(() => {
    window.history.pushState(null, '', '/');
    setCurrentPath('/');
    setIntroActive(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleContactFrom404 = useCallback(() => {
    window.history.pushState(null, '', '/#contact');
    setCurrentPath('/');
    setIntroActive(false);
    setAttributionSource('404');
    window.setTimeout(() => {
      const contactEl = document.getElementById('contact');
      contactEl?.scrollIntoView({behavior: 'smooth'});
      nameInputRef.current?.focus();
    }, 120);
  }, []);

  const markFieldTouched = (field: ContactValidatedField) => {
    setTouchedFields((prev) => (prev[field] ? prev : {...prev, [field]: true}));
  };

  const clearFieldError = (field: keyof ContactFormInput) => {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = {...prev};
      delete next[field];
      return next;
    });
  };

  const handleSubmitConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === 'loading') {
      return;
    }
    setHasSubmittedAttempt(true);

    const payload: ContactFormInput = {
      fullName,
      email,
      whatsappNumber,
      projectType,
      budget,
      description,
      attributionSource,
      website: honeypotWebsite,
      formLoadedAt: formLoadedAtRef.current,
    };

    const validation = validateContactInput(payload);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      setSubmitState('error');
      setSubmitMessage('Please review the highlighted fields before submitting.');
      setFallbackSummary(null);
      return;
    }

    const summaryText = formatEnquirySummaryText(validation.sanitized);
    const emailSubject = `Project Enquiry — ${validation.sanitized.projectType}`;

    setFieldErrors({});
    setSubmitState('loading');
    setSubmitMessage(null);
    setFallbackSummary(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        status?: string;
        message?: string;
        error?: string;
        fieldErrors?: Partial<Record<keyof ContactFormInput, string>>;
      } | null;

      const shouldForwardToNetlify =
        (response.ok && data?.ok && data.status === 'forward_netlify') ||
        (response.status !== 400 &&
          response.status !== 429 &&
          response.status !== 502 &&
          response.status !== 503 &&
          data === null);

      if (shouldForwardToNetlify) {
        const netlifyResponse = await fetch('/__forms.html', {
          method: 'POST',
          headers: {'Content-Type': 'application/x-www-form-urlencoded'},
          body: encodeNetlifyFormBody(validation.sanitized),
        });

        const previewUnavailable =
          netlifyResponse.headers.get('x-juice-netlify-forms-unavailable') ===
          'true';

        if (netlifyResponse.ok && !previewUnavailable) {
          trackEvent({
            event: 'form_submit_success',
            source: attributionSource,
            target: validation.sanitized.projectType,
            route: '/',
          });
          setSubmitState('delivered');
          setSubmitMessage(
            `Enquiry submitted via Netlify Forms. Juice Creation will be notified at ${OFFICIAL_CONTACT.email} and respond shortly.`,
          );
          setFullName('');
          setEmail('');
          setWhatsappNumber('');
          setProjectType('');
          setBudget('');
          setDescription('');
          setHoneypotWebsite('');
          setTouchedFields({});
          setHasSubmittedAttempt(false);
          setAttributionSource('Form');
          formLoadedAtRef.current = Date.now();
          return;
        }

        const netlifyErrorData = (await netlifyResponse.json().catch(() => null)) as {
          error?: string;
        } | null;

        setFallbackSummary(summaryText);
        setFallbackSubject(emailSubject);
        trackEvent({
          event: 'form_submit_fallback',
          source: attributionSource,
          target: 'not_configured',
          route: '/',
        });
        setSubmitState('not_configured');
        setSubmitMessage(
          netlifyErrorData?.error ??
            `Netlify Forms captures submissions automatically once deployed to Netlify. In this preview environment, click Send via Email below to send your brief directly to ${OFFICIAL_CONTACT.email}.`,
        );
        return;
      }

      if (response.ok && data?.ok && data.status === 'delivered') {
        trackEvent({
          event: 'form_submit_success',
          source: attributionSource,
          target: validation.sanitized.projectType,
          route: '/',
        });
        setSubmitState('delivered');
        setSubmitMessage(
          data.message ??
            `Enquiry sent to ${OFFICIAL_CONTACT.email}. Juice Creation will respond shortly.`,
        );
        setFullName('');
        setEmail('');
        setWhatsappNumber('');
        setProjectType('');
        setBudget('');
        setDescription('');
        setHoneypotWebsite('');
        setTouchedFields({});
        setHasSubmittedAttempt(false);
        setAttributionSource('Form');
        formLoadedAtRef.current = Date.now();
        return;
      }

      if (data?.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }

      setFallbackSummary(summaryText);
      setFallbackSubject(emailSubject);

      if (response.status === 503 || data?.status === 'not_configured') {
        trackEvent({
          event: 'form_submit_fallback',
          source: attributionSource,
          target: 'not_configured',
          route: '/',
        });
        setSubmitState('not_configured');
        setSubmitMessage(
          data?.error ??
            `Netlify Forms captures submissions automatically once deployed to Netlify. In this preview environment, click Send via Email below to send your brief directly to ${OFFICIAL_CONTACT.email}.`,
        );
        return;
      }

      trackEvent({
        event: 'form_submit_fallback',
        source: attributionSource,
        target: 'error',
        route: '/',
      });
      setSubmitState('error');
      setSubmitMessage(
        data?.error ??
          `We could not submit your enquiry automatically. Please click Send via Email below to email ${OFFICIAL_CONTACT.email} directly.`,
      );
    } catch {
      trackEvent({
        event: 'form_submit_fallback',
        source: attributionSource,
        target: 'error',
        route: '/',
      });
      setFallbackSummary(summaryText);
      setFallbackSubject(emailSubject);
      setSubmitState('error');
      setSubmitMessage(
        'Network error while reaching the enquiry endpoint. Please send your brief directly via WhatsApp or Email below.',
      );
    }
  };

  const handleToggleAllProjects = () => {
    setShowAllWorks((current) => {
      const next = !current;
      if (!next) {
        setWorkFilter('All');
      }
      return next;
    });
  };

  const handleOpenProject = (project: SelectedProject) => {
    setSelectedProject(project);
    trackEvent({
      event: 'project_inspect',
      source: 'Form',
      target: project.id,
      route: '/',
    });
  };

  if (!isKnownHomeRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#050608] text-slate-100" />
        }
      >
        <NotFoundView
          requestedPath={currentPath}
          onReturnHome={handleReturnHomeFrom404}
          onGoToContact={handleContactFrom404}
        />
      </Suspense>
    );
  }

  return (
    <div
      data-intro-active={String(introActive)}
      className="min-h-screen bg-[#050608] text-slate-100"
    >
      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#B8FF2C] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#050608] focus:outline-none"
      >
        Skip to main content
      </a>
      <OpeningSequence isOpen={introActive} onComplete={handleIntroComplete} />

      {/* Top Navigation — 3-Zone Contract */}
      <header className="sticky top-0 z-30 border-b border-[#1a212b] bg-[#050608]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#home"
            className="font-display text-base font-semibold tracking-[0.08em] text-slate-100 uppercase whitespace-nowrap shrink-0 sm:text-lg"
          >
            JUICE CREATION
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8FF2C] ${
                    isActive
                      ? 'text-[#B8FF2C]'
                      : 'text-slate-300 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleStartConversation(undefined, undefined, 'Contact')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#B8FF2C]/40 bg-[#B8FF2C]/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#B8FF2C] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
          >
            <span>LET&apos;S TALK</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Scroll progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        >
          <div
            ref={scrollProgressRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#B8FF2C]/60 via-[#B8FF2C] to-[#B8FF2C]/80"
          />
        </div>
      </header>

      <main ref={mainRef} id="home">
        {/* HERO */}
        <section
          data-hero-section
          className="relative snap-start scroll-mt-[68px] overflow-hidden"
        >
          {/* Atmospheric architectural lighting wash continuing from the Monolith opening */}
          <div data-hero-backdrop aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_78%_30%,rgba(184,255,44,0.07)_0%,rgba(15,23,42,0.16)_42%,transparent_76%)]" />
            <div className="absolute inset-y-0 left-1/2 hidden w-[1px] bg-gradient-to-b from-transparent via-[#1a212b]/70 to-transparent lg:block" />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:pt-24 lg:pb-24">
            <div ref={heroCopyRef} className="max-w-3xl space-y-6">
              <p
                data-hero-stagger
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono tracking-wider text-slate-400"
              >
                <span className="whitespace-nowrap text-slate-200">
                  JUICE CREATION
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="whitespace-nowrap text-[#B8FF2C]">
                  Future in motion.
                </span>
              </p>

              <h1
                data-hero-stagger
                className="font-display text-4xl font-semibold tracking-tight text-balance text-slate-50 sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]"
              >
                WE BUILD WHAT&apos;S NEXT.
              </h1>

              <p
                data-hero-stagger
                className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
              >
                We design and build digital experiences, software and products
                that move ideas forward.
              </p>

              <div
                data-hero-stagger
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <a
                  href="#work"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#B8FF2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#050608] uppercase whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                >
                  <span>EXPLORE OUR WORK</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleStartConversation(undefined, undefined, 'Contact')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#1a212b] bg-[#0b0e13] px-5 py-2.5 text-xs font-semibold tracking-wider text-slate-200 uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                >
                  <span>LET&apos;S TALK</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* BRAND PHILOSOPHY (About) */}
        <section
          id="about"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b] bg-[#07090d]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div data-reveal-stagger className="lg:col-span-5">
              <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                Brand Philosophy
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
                WE DON&apos;T JUST FOLLOW THE FUTURE. WE BUILD TOWARDS IT.
              </h2>
            </div>

            <div
              data-reveal-stagger
              className="space-y-4 text-base leading-relaxed text-slate-300 lg:col-span-7"
            >
              <p>
                Juice Creation is a technology-driven creative brand focused on
                building digital products, software and technology-based
                solutions to real-world problems.
              </p>
              <p className="text-slate-400">
                We believe in turning ideas into meaningful digital experiences
                through technology, creativity and intentional design.
              </p>
            </div>
          </div>
        </section>

        {/* SELECTED WORK */}
        <section
          id="work"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div data-reveal-stagger className="max-w-2xl">
                <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                  Selected Work
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
                  SELECTED WORKS. DISTINCTIVE THINKING.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                  A collection of digital experiences, concepts and products
                  built through experimentation, design and technology.
                </p>
              </div>

              <button
                type="button"
                onClick={handleToggleAllProjects}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 self-start rounded-md border border-[#B8FF2C]/40 bg-[#B8FF2C]/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#B8FF2C] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C] md:self-auto"
              >
                <span>EXPLORE ALL PROJECTS</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {showAllWorks && (
              <div
                role="group"
                aria-label="Filter selected works"
                className="mt-8 inline-flex flex-wrap gap-1 rounded-lg border border-[#1a212b] bg-[#0b0e13] p-1"
              >
                {(
                  ['All', 'Concept Project', 'Real Client Project'] as const
                ).map((filterOption) => {
                  const active = workFilter === filterOption;
                  return (
                    <button
                      key={filterOption}
                      type="button"
                      onClick={() => {
                        setWorkFilter(filterOption);
                        trackEvent({
                          event: 'project_filter',
                          source: 'Form',
                          target: filterOption,
                          route: '/',
                        });
                      }}
                      aria-pressed={active}
                      className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C] ${
                        active
                          ? 'bg-[#B8FF2C] text-[#050608]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {filterOption}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              data-work-grid
              className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12"
            >
              {filteredProjects.map((project) => {
                const isClient = project.classification === 'Real Client Project';
                const isHeroWide = project.layoutVariant === 'hero-wide';
                const isChamber = project.layoutVariant === 'chamber';
                const isFeatureRow =
                  project.layoutVariant === 'client-feature' ||
                  project.layoutVariant === 'concept-feature';

                const spanClass = isHeroWide
                  ? 'md:col-span-2 lg:col-span-7'
                  : isChamber
                    ? 'md:col-span-2 lg:col-span-5'
                    : isFeatureRow
                      ? 'md:col-span-2 lg:col-span-12'
                      : 'lg:col-span-4';

                return (
                  <article
                    key={project.id}
                    data-project-card
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-300 ease-out hover:-translate-y-1 ${spanClass} ${
                      isClient
                        ? 'border-[#283546] bg-[#0d1219] hover:border-[#B8FF2C]/70'
                        : 'border-[#1a212b] bg-[#0b0e13] hover:border-[#B8FF2C]/45'
                    }`}
                  >
                    {isClient && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1px] bg-gradient-to-r from-[#B8FF2C]/80 via-[#B8FF2C]/30 to-transparent"
                      />
                    )}

                    {isHeroWide || isFeatureRow ? (
                      <div className="grid h-full w-full grid-cols-1 sm:grid-cols-12">
                        <button
                          type="button"
                          onClick={() => handleOpenProject(project)}
                          aria-label={`Inspect ${project.title} visual details`}
                          className={`order-1 cursor-pointer border-b border-[#1a212b] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C] sm:order-2 sm:col-span-6 sm:border-b-0 sm:border-l ${
                            isClient ? 'border-[#1e2938]' : 'border-[#1a212b]'
                          }`}
                        >
                          <ProjectVisual projectId={project.id} />
                        </button>

                        <div className="order-2 flex flex-col justify-between p-6 sm:order-1 sm:col-span-6 sm:p-7">
                          <button
                            type="button"
                            onClick={() => handleOpenProject(project)}
                            className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-mono">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="tabular-nums text-[#B8FF2C]">
                                  {project.index}
                                </span>
                                <span className="text-slate-400" aria-hidden="true">
                                  ·
                                </span>
                                <span
                                  className={
                                    isClient
                                      ? 'font-semibold text-[#B8FF2C]'
                                      : 'text-slate-400'
                                  }
                                >
                                  {project.classification}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-slate-300 transition-colors duration-150 group-hover:text-[#B8FF2C] shrink-0">
                                <span>View</span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>

                            <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-slate-50">
                              {project.title}
                            </h3>
                            <p className="mt-1 text-sm font-medium text-slate-300">
                              {project.category}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-400">
                              {project.summary}
                            </p>
                          </button>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1a212b] pt-4 text-xs font-mono text-slate-400">
                            <span>{project.architectureNote}</span>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  trackEvent({
                                    event: 'live_site_click',
                                    source: 'Form',
                                    target: project.id,
                                    route: '/',
                                  })
                                }
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#B8FF2C]/45 bg-[#B8FF2C]/10 px-3 py-1.5 font-sans text-xs font-semibold text-[#B8FF2C] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#B8FF2C]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                              >
                                <span>Visit Live Site</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenProject(project)}
                        className="flex h-full w-full cursor-pointer flex-col justify-between text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                      >
                        <div className="w-full border-b border-[#1a212b]">
                          <ProjectVisual projectId={project.id} />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs font-mono">
                              <div className="flex items-center gap-2">
                                <span className="tabular-nums text-[#B8FF2C]">
                                  {project.index}
                                </span>
                                <span className="text-slate-400" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-slate-400">
                                  {project.classification}
                                </span>
                              </div>
                              <ArrowUpRight
                                className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B8FF2C]"
                                aria-hidden="true"
                              />
                            </div>

                            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-slate-50">
                              {project.title}
                            </h3>
                            <p className="mt-1 text-sm font-medium text-slate-300">
                              {project.category}
                            </p>
                            <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                              {project.summary}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-[#1a212b] pt-4 text-xs font-mono text-slate-400">
                            <span className="truncate">{project.architectureNote}</span>
                          </div>
                        </div>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* EXPERIMENTS & PRODUCTS */}
        <section
          id="experiments"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b] bg-[#07090d]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div data-reveal-stagger className="max-w-2xl">
              <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                Experiments &amp; Products
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
                IDEAS THAT DESERVE TO EXIST.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                We explore possibilities beyond conventional digital
                experiences.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                From independent experiments to products designed around real
                problems, this is where ideas become something tangible.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {EXPERIMENTS.map((experiment) => (
                <article
                  key={experiment.id}
                  data-reveal-stagger
                  className="flex flex-col justify-between rounded-xl border border-dashed border-[#243040] bg-[#0b0e13] p-6 sm:p-8"
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-[#B8FF2C]">
                          {experiment.index}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-300">
                          {experiment.stageLabel}
                        </span>
                      </div>
                      <span>{experiment.focus}</span>
                    </div>

                    <h3 className="font-display text-xl font-semibold tracking-tight text-slate-50">
                      {experiment.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {experiment.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1a212b] pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        handleStartConversation(
                          experiment.title,
                          'Concept / Prototype Exploration',
                          'Experiment',
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs font-medium text-[#B8FF2C] whitespace-nowrap shrink-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                    >
                      <span>Inquire about {experiment.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <a
                      href={buildAttributedWhatsAppUrl(
                        'experiment',
                        'Experiment',
                        experiment.title,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent({
                          event: 'whatsapp_click',
                          source: 'Experiment',
                          target: experiment.id,
                          route: '/',
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#1a212b] bg-[#050608] px-3 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-[#B8FF2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CAPABILITIES */}
        <section
          id="capabilities"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div data-reveal-stagger className="max-w-2xl">
              <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                Capabilities
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
                WHAT WE BRING TO THE TABLE.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {CAPABILITIES.map((capability) => (
                <article
                  key={capability.number}
                  data-capability-card
                  className="relative overflow-hidden rounded-xl border border-[#1a212b] bg-[#0b0e13] p-6"
                >
                  <span
                    data-capability-rail
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-4 left-0 w-[2px] origin-top bg-gradient-to-b from-[#B8FF2C]/80 via-[#B8FF2C]/35 to-transparent"
                  />
                  <p className="font-mono text-xs tabular-nums text-[#B8FF2C]">
                    {capability.number} — {capability.title}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {capability.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PHILOSOPHY */}
        <section
          id="philosophy"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b] bg-[#07090d]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div data-reveal-stagger className="lg:col-span-5">
              <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                Philosophy
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-3xl">
                THINK BEYOND WHAT EXISTS.
              </h2>
            </div>

            <div
              data-reveal-stagger
              className="space-y-4 text-base leading-relaxed text-slate-300 lg:col-span-7"
            >
              <p>
                We believe technology should do more than simply function. It
                should create possibilities, solve problems and move people
                forward.
              </p>
              <p className="text-slate-400">
                We experiment, question conventions and build with intention.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FaqSection
          items={FAQ_ITEMS}
          onStartConversation={() =>
            handleStartConversation(undefined, undefined, 'FAQ')
          }
        />

        {/* CONTACT */}
        <section
          id="contact"
          data-reveal
          className="relative snap-start scroll-mt-[68px] border-t border-[#1a212b] bg-[#07090d]"
        >
          <span
            data-scroll-divider
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#B8FF2C]/65 via-[#B8FF2C]/20 to-transparent"
          />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div
              data-contact-panel
              className="rounded-xl border border-[#1a212b] bg-[#0b0e13] p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-6 lg:col-span-5">
                  <div className="space-y-4">
                    <p className="text-xs font-mono tracking-wider text-[#B8FF2C] uppercase">
                      Contact
                    </p>
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-balance text-slate-50 sm:text-4xl">
                      HAVE SOMETHING IN MIND?
                    </h2>
                    <p className="text-base leading-relaxed text-slate-300">
                      An idea, a problem worth solving or a project worth
                      building? Let&apos;s make something meaningful.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildAttributedWhatsAppUrl('general', 'Contact')}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent({
                          event: 'whatsapp_click',
                          source: 'Contact',
                          target: 'contact_primary',
                          route: '/',
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#B8FF2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#050608] uppercase whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>CHAT ON WHATSAPP</span>
                    </a>

                    <a
                      href={buildAttributedMailtoUrl(
                        'Project Enquiry — Juice Creation',
                        'Contact',
                      )}
                      onClick={() =>
                        trackEvent({
                          event: 'email_click',
                          source: 'Contact',
                          target: 'contact_primary',
                          route: '/',
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1a212b] bg-[#050608] px-5 py-2.5 text-xs font-semibold tracking-wider text-slate-200 uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>EMAIL STUDIO</span>
                    </a>
                  </div>

                  <div className="space-y-3 border-t border-[#1a212b] pt-5 text-xs font-mono text-slate-300">
                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] text-slate-400 uppercase">
                        Direct WhatsApp
                      </span>
                      <a
                        href={buildAttributedWhatsAppUrl('general', 'Contact')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent({
                            event: 'whatsapp_click',
                            source: 'Contact',
                            target: 'contact_number',
                            route: '/',
                          })
                        }
                        className="w-fit text-[#B8FF2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                      >
                        {OFFICIAL_CONTACT.whatsappNumberDisplay}
                      </a>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] text-slate-400 uppercase">
                        Direct Email
                      </span>
                      <a
                        href={buildAttributedMailtoUrl(
                          'Project Enquiry — Juice Creation',
                          'Contact',
                        )}
                        onClick={() =>
                          trackEvent({
                            event: 'email_click',
                            source: 'Contact',
                            target: 'contact_email',
                            route: '/',
                          })
                        }
                        className="w-fit text-slate-200 hover:text-[#B8FF2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                      >
                        {OFFICIAL_CONTACT.email}
                      </a>
                    </div>

                    <div className="flex flex-col gap-1 pt-1">
                      <span className="text-[11px] text-slate-400 uppercase">
                        Social Channels
                      </span>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
                        {SOCIAL_LINKS.map((social) =>
                          social.configured && social.href ? (
                            <a
                              key={social.label}
                              href={social.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent({
                                  event: 'social_click',
                                  source: 'Contact',
                                  target: social.label.toLowerCase(),
                                  route: '/',
                                })
                              }
                              className="inline-flex items-center gap-1 text-slate-200 hover:text-[#B8FF2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                            >
                              <span>
                                {social.label}
                                {social.handle ? ` (${social.handle})` : ''}
                              </span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <span key={social.label} className="text-slate-400">
                              {social.label} (URL pending)
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Project Enquiry Form */}
                <div className="lg:col-span-7">
                  {conversationOpen ? (
                    <form
                      name={NETLIFY_FORM_NAME}
                      method="POST"
                      data-netlify="true"
                      netlify-honeypot="website"
                      onSubmit={handleSubmitConversation}
                      noValidate
                      aria-label="Project enquiry form"
                      className="space-y-4 rounded-lg border border-[#1a212b] bg-[#050608] p-5 sm:p-6"
                    >
                      <input type="hidden" name="form-name" value={NETLIFY_FORM_NAME} />
                      <input
                        type="hidden"
                        name="attributionSource"
                        value={attributionSource}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a212b] pb-3 text-[11px] font-mono">
                        <span className="text-slate-300 uppercase">
                          Project Brief · Source:{' '}
                          <span className="text-[#B8FF2C]">{attributionSource}</span>
                        </span>
                        <span
                          aria-live="polite"
                          className={
                            requiredReadyCount === 4
                              ? 'text-[#B8FF2C]'
                              : 'text-slate-400'
                          }
                        >
                          {requiredReadyCount}/4 required verified
                        </span>
                      </div>

                      {/* Honeypot spam protection field */}
                      <div className="sr-only" aria-hidden="true">
                        <label htmlFor="contact-website">Website</label>
                        <input
                          id="contact-website"
                          name="website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={honeypotWebsite}
                          onChange={(e) => setHoneypotWebsite(e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="contact-name"
                              className="block text-xs font-medium text-slate-300"
                            >
                              Full name <span className="text-[#B8FF2C]">*</span>
                            </label>
                            {fieldEvaluations.fullName.status === 'valid' && (
                              <span
                                data-field-valid="fullName"
                                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>{fieldEvaluations.fullName.validLabel}</span>
                              </span>
                            )}
                          </div>
                          <div className="relative mt-1.5">
                            <input
                              ref={nameInputRef}
                              id="contact-name"
                              name="fullName"
                              type="text"
                              required
                              autoComplete="name"
                              value={fullName}
                              onChange={(e) => {
                                setFullName(e.target.value);
                                clearFieldError('fullName');
                              }}
                              onBlur={() => markFieldTouched('fullName')}
                              data-validation-state={fieldEvaluations.fullName.status}
                              aria-invalid={Boolean(
                                fieldErrors.fullName ||
                                  fieldEvaluations.fullName.status === 'invalid',
                              )}
                              aria-describedby={
                                fieldErrors.fullName ||
                                fieldEvaluations.fullName.error
                                  ? 'contact-name-error'
                                  : undefined
                              }
                              placeholder="Your full name"
                              className={`min-h-[44px] w-full rounded-md border px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                                fieldErrors.fullName
                                  ? 'invalid'
                                  : fieldEvaluations.fullName.status,
                              )}`}
                            />
                            {fieldEvaluations.fullName.status === 'valid' && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#B8FF2C]/15 text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                            {(fieldErrors.fullName ||
                              fieldEvaluations.fullName.status === 'invalid') && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-rose-400"
                              >
                                <AlertCircle className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                          {(fieldErrors.fullName ||
                            fieldEvaluations.fullName.error) && (
                            <p
                              id="contact-name-error"
                              role="alert"
                              className="mt-1.5 text-xs text-rose-400"
                            >
                              {fieldErrors.fullName ??
                                fieldEvaluations.fullName.error}
                            </p>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="contact-email"
                              className="block text-xs font-medium text-slate-300"
                            >
                              Email address <span className="text-[#B8FF2C]">*</span>
                            </label>
                            {fieldEvaluations.email.status === 'valid' && (
                              <span
                                data-field-valid="email"
                                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>{fieldEvaluations.email.validLabel}</span>
                              </span>
                            )}
                          </div>
                          <div className="relative mt-1.5">
                            <input
                              id="contact-email"
                              name="email"
                              type="email"
                              required
                              autoComplete="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                clearFieldError('email');
                              }}
                              onBlur={() => markFieldTouched('email')}
                              data-validation-state={fieldEvaluations.email.status}
                              aria-invalid={Boolean(
                                fieldErrors.email ||
                                  fieldEvaluations.email.status === 'invalid',
                              )}
                              aria-describedby={
                                fieldErrors.email || fieldEvaluations.email.error
                                  ? 'contact-email-error'
                                  : undefined
                              }
                              placeholder="you@company.com"
                              className={`min-h-[44px] w-full rounded-md border px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                                fieldErrors.email
                                  ? 'invalid'
                                  : fieldEvaluations.email.status,
                              )}`}
                            />
                            {fieldEvaluations.email.status === 'valid' && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#B8FF2C]/15 text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                            {(fieldErrors.email ||
                              fieldEvaluations.email.status === 'invalid') && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-rose-400"
                              >
                                <AlertCircle className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                          {(fieldErrors.email || fieldEvaluations.email.error) && (
                            <p
                              id="contact-email-error"
                              role="alert"
                              className="mt-1.5 text-xs text-rose-400"
                            >
                              {fieldErrors.email ?? fieldEvaluations.email.error}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <div className="flex min-h-[20px] items-center justify-between gap-2">
                            <label
                              htmlFor="contact-whatsapp"
                              className="block whitespace-nowrap text-xs font-medium text-slate-300"
                            >
                              WhatsApp{' '}
                              <span className="text-slate-400">(optional)</span>
                            </label>
                            {fieldEvaluations.whatsappNumber.status === 'valid' && (
                              <span
                                data-field-valid="whatsappNumber"
                                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>
                                  {fieldEvaluations.whatsappNumber.validLabel}
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="relative mt-1.5">
                            <input
                              id="contact-whatsapp"
                              name="whatsappNumber"
                              type="tel"
                              autoComplete="tel"
                              value={whatsappNumber}
                              onChange={(e) => {
                                setWhatsappNumber(e.target.value);
                                clearFieldError('whatsappNumber');
                              }}
                              onBlur={() => markFieldTouched('whatsappNumber')}
                              data-validation-state={
                                fieldEvaluations.whatsappNumber.status
                              }
                              aria-invalid={Boolean(
                                fieldErrors.whatsappNumber ||
                                  fieldEvaluations.whatsappNumber.status ===
                                    'invalid',
                              )}
                              aria-describedby={
                                fieldErrors.whatsappNumber ||
                                fieldEvaluations.whatsappNumber.error
                                  ? 'contact-whatsapp-error'
                                  : undefined
                              }
                              placeholder="+234 912 667 3337"
                              className={`min-h-[44px] w-full rounded-md border px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                                fieldErrors.whatsappNumber
                                  ? 'invalid'
                                  : fieldEvaluations.whatsappNumber.status,
                              )}`}
                            />
                            {fieldEvaluations.whatsappNumber.status === 'valid' && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#B8FF2C]/15 text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                            {(fieldErrors.whatsappNumber ||
                              fieldEvaluations.whatsappNumber.status ===
                                'invalid') && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-3 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-rose-400"
                              >
                                <AlertCircle className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                          {(fieldErrors.whatsappNumber ||
                            fieldEvaluations.whatsappNumber.error) && (
                            <p
                              id="contact-whatsapp-error"
                              role="alert"
                              className="mt-1.5 text-xs text-rose-400"
                            >
                              {fieldErrors.whatsappNumber ??
                                fieldEvaluations.whatsappNumber.error}
                            </p>
                          )}
                        </div>

                        <div>
                          <div className="flex min-h-[20px] items-center justify-between gap-2">
                            <label
                              htmlFor="contact-project-type"
                              className="block whitespace-nowrap text-xs font-medium text-slate-300"
                            >
                              Project type <span className="text-[#B8FF2C]">*</span>
                            </label>
                            {fieldEvaluations.projectType.status === 'valid' && (
                              <span
                                data-field-valid="projectType"
                                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] text-[#B8FF2C]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>{fieldEvaluations.projectType.validLabel}</span>
                              </span>
                            )}
                          </div>
                          <div className="relative mt-1.5">
                            <select
                              id="contact-project-type"
                              name="projectType"
                              required
                              value={projectType}
                              onChange={(e) => {
                                setProjectType(e.target.value);
                                markFieldTouched('projectType');
                                clearFieldError('projectType');
                              }}
                              onBlur={() => markFieldTouched('projectType')}
                              data-validation-state={
                                fieldEvaluations.projectType.status
                              }
                              aria-invalid={Boolean(
                                fieldErrors.projectType ||
                                  fieldEvaluations.projectType.status === 'invalid',
                              )}
                              aria-describedby={
                                fieldErrors.projectType ||
                                fieldEvaluations.projectType.error
                                  ? 'contact-project-type-error'
                                  : undefined
                              }
                              className={`min-h-[44px] w-full rounded-md border px-3.5 py-2.5 text-sm text-slate-100 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                                fieldErrors.projectType
                                  ? 'invalid'
                                  : fieldEvaluations.projectType.status,
                              )}`}
                            >
                              <option value="">Select project type</option>
                              {PROJECT_TYPE_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                          {(fieldErrors.projectType ||
                            fieldEvaluations.projectType.error) && (
                            <p
                              id="contact-project-type-error"
                              role="alert"
                              className="mt-1.5 text-xs text-rose-400"
                            >
                              {fieldErrors.projectType ??
                                fieldEvaluations.projectType.error}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="contact-budget"
                            className="block text-xs font-medium text-slate-300"
                          >
                            Project budget{' '}
                            <span className="text-slate-400">(optional)</span>
                          </label>
                          {fieldEvaluations.budget.status === 'valid' && (
                            <span
                              data-field-valid="budget"
                              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B8FF2C]"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>{fieldEvaluations.budget.validLabel}</span>
                            </span>
                          )}
                        </div>
                        <select
                          id="contact-budget"
                          name="budget"
                          value={budget}
                          onChange={(e) => {
                            setBudget(e.target.value);
                            markFieldTouched('budget');
                            clearFieldError('budget');
                          }}
                          data-validation-state={fieldEvaluations.budget.status}
                          aria-invalid={Boolean(fieldErrors.budget)}
                          aria-describedby={
                            fieldErrors.budget ? 'contact-budget-error' : undefined
                          }
                          className={`mt-1.5 min-h-[44px] w-full rounded-md border px-3.5 py-2.5 text-sm text-slate-100 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                            fieldErrors.budget
                              ? 'invalid'
                              : fieldEvaluations.budget.status,
                          )}`}
                        >
                          <option value="">Prefer to discuss</option>
                          {PROJECT_BUDGET_OPTIONS.filter(
                            (option) => option !== 'Prefer to discuss',
                          ).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.budget && (
                          <p
                            id="contact-budget-error"
                            role="alert"
                            className="mt-1.5 text-xs text-rose-400"
                          >
                            {fieldErrors.budget}
                          </p>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="contact-brief"
                            className="block text-xs font-medium text-slate-300"
                          >
                            Project description{' '}
                            <span className="text-[#B8FF2C]">*</span>
                          </label>
                          {fieldEvaluations.description.status === 'valid' ? (
                            <span
                              data-field-valid="description"
                              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B8FF2C]"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>{fieldEvaluations.description.validLabel}</span>
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-400">
                              {description.trim().length}/10+ chars
                            </span>
                          )}
                        </div>
                        <div className="relative mt-1.5">
                          <textarea
                            id="contact-brief"
                            name="description"
                            required
                            rows={4}
                            value={description}
                            onChange={(e) => {
                              setDescription(e.target.value);
                              clearFieldError('description');
                            }}
                            onBlur={() => markFieldTouched('description')}
                            data-validation-state={
                              fieldEvaluations.description.status
                            }
                            aria-invalid={Boolean(
                              fieldErrors.description ||
                                fieldEvaluations.description.status === 'invalid',
                            )}
                            aria-describedby={
                              fieldErrors.description ||
                              fieldEvaluations.description.error
                                ? 'contact-brief-error'
                                : undefined
                            }
                            placeholder="Tell us about your project, goals, and timeline."
                            className={`w-full rounded-md border px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${getFieldControlBorderClass(
                              fieldErrors.description
                                ? 'invalid'
                                : fieldEvaluations.description.status,
                            )}`}
                          />
                          {fieldEvaluations.description.status === 'valid' && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#B8FF2C]/15 text-[#B8FF2C]"
                            >
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        {(fieldErrors.description ||
                          fieldEvaluations.description.error) && (
                          <p
                            id="contact-brief-error"
                            role="alert"
                            className="mt-1.5 text-xs text-rose-400"
                          >
                            {fieldErrors.description ??
                              fieldEvaluations.description.error}
                          </p>
                        )}
                      </div>

                      {submitState === 'delivered' && submitMessage && (
                        <div
                          role="status"
                          className="flex items-start gap-2.5 rounded-md border border-[#B8FF2C]/40 bg-[#B8FF2C]/10 p-3.5 text-xs text-[#B8FF2C]"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{submitMessage}</span>
                        </div>
                      )}

                      {(submitState === 'error' || submitState === 'not_configured') &&
                        submitMessage && (
                          <div
                            role="alert"
                            className="space-y-3 rounded-md border border-amber-500/40 bg-amber-950/25 p-3.5 text-xs text-amber-200"
                          >
                            <div className="flex items-start gap-2.5">
                              <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                                aria-hidden="true"
                              />
                              <span>{submitMessage}</span>
                            </div>

                            {fallbackSummary && (
                              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <a
                                  href={buildMailtoUrl(fallbackSubject, fallbackSummary)}
                                  onClick={() =>
                                    trackEvent({
                                      event: 'email_click',
                                      source: attributionSource,
                                      target: 'form_fallback',
                                      route: '/',
                                    })
                                  }
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#B8FF2C] px-3.5 py-2 text-xs font-semibold text-[#050608] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Send via Email</span>
                                </a>

                                <a
                                  href={buildWhatsAppUrl(fallbackSummary)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() =>
                                    trackEvent({
                                      event: 'whatsapp_click',
                                      source: attributionSource,
                                      target: 'form_fallback',
                                      route: '/',
                                    })
                                  }
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#283546] bg-[#0b0e13] px-3.5 py-2 text-xs font-medium text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#B8FF2C]/50 hover:text-[#B8FF2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                                >
                                  <MessageCircle
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Send via WhatsApp</span>
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                      <div className="flex items-start gap-2.5 rounded-md border border-[#1a212b] bg-[#080a0f] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                        <ShieldCheck
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#B8FF2C]"
                          aria-hidden="true"
                        />
                        <p>
                          <strong className="font-medium text-slate-200">
                            Privacy notice:
                          </strong>{' '}
                          Your details are validated server-side and used solely to
                          respond to your enquiry. We do not use advertising
                          cookies or store private brief contents in analytics.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="text-[11px] font-mono text-slate-400">
                          Netlify Forms ready · Notifies {OFFICIAL_CONTACT.email}
                        </span>

                        <button
                          type="submit"
                          disabled={submitState === 'loading'}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#B8FF2C] px-5 py-2 text-xs font-semibold tracking-wider text-[#050608] uppercase whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                        >
                          {submitState === 'loading' ? (
                            <>
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                              <span>Sending Enquiry...</span>
                            </>
                          ) : (
                            <>
                              <span>Send Enquiry</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex h-full flex-col justify-between rounded-lg border border-[#1a212b] bg-[#050608] p-6">
                      <p className="font-mono text-xs tracking-wider text-slate-300 uppercase">
                        Juice Creation Studio
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-slate-300">
                        Open a direct brief to discuss digital experiences,
                        software builds, or experimental product collaborations.
                      </p>
                      <div className="mt-6 flex items-center justify-between border-t border-[#1a212b] pt-4 text-xs font-mono text-slate-300">
                        <span>Future in motion.</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleStartConversation(undefined, undefined, 'Contact')
                          }
                          className="cursor-pointer text-[#B8FF2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                        >
                          Open Brief
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="snap-end border-t border-[#1a212b] bg-[#050608] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-2.5 md:col-span-5">
              <p className="font-display text-base font-semibold tracking-[0.08em] text-slate-100 uppercase">
                JUICE CREATION
              </p>
              <p className="text-xs font-mono text-[#B8FF2C]">
                Future in motion.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-slate-400">
                Building digital experiences, products and technology-driven
                solutions.
              </p>
            </div>

            <div className="space-y-3 md:col-span-3">
              <p className="text-xs font-mono tracking-wider text-slate-400 uppercase">
                Navigation
              </p>
              <nav aria-label="Footer navigation" className="flex flex-col gap-2 text-sm text-slate-300">
                {FOOTER_NAV.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="w-fit transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-3 md:col-span-4">
              <p className="text-xs font-mono tracking-wider text-slate-400 uppercase">
                Direct &amp; Social
              </p>
              <div className="flex flex-col gap-2.5 text-sm text-slate-300">
                <a
                  href={buildAttributedWhatsAppUrl('general', 'Footer')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent({
                      event: 'whatsapp_click',
                      source: 'Footer',
                      target: 'footer_whatsapp',
                      route: '/',
                    })
                  }
                  className="inline-flex w-fit items-center gap-2 text-[#B8FF2C] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp ({OFFICIAL_CONTACT.whatsappNumberDisplay})</span>
                </a>

                <a
                  href={buildAttributedMailtoUrl(
                    'Project Enquiry — Juice Creation',
                    'Footer',
                  )}
                  onClick={() =>
                    trackEvent({
                      event: 'email_click',
                      source: 'Footer',
                      target: 'footer_email',
                      route: '/',
                    })
                  }
                  className="inline-flex w-fit items-center gap-2 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{OFFICIAL_CONTACT.email}</span>
                </a>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-mono text-slate-400">
                  {SOCIAL_LINKS.map((item) =>
                    item.configured && item.href ? (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent({
                            event: 'social_click',
                            source: 'Footer',
                            target: item.label.toLowerCase(),
                            route: '/',
                          })
                        }
                        className="inline-flex items-center gap-1 text-slate-200 transition-colors duration-150 hover:text-[#B8FF2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8FF2C]"
                      >
                        <span>
                          {item.label}
                          {item.handle ? ` (${item.handle})` : ''}
                        </span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span key={item.label}>{item.label} (handle pending)</span>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[#1a212b] pt-6 text-xs text-slate-400">
            © 2026 Juice Creation. All rights reserved.
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onDiscussProject={(projectTitle) => {
            setSelectedProject(null);
            handleStartConversation(projectTitle, undefined, 'Modal');
          }}
        />
      </Suspense>
    </div>
  );
}
