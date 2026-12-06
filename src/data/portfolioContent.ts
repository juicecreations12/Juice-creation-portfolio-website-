import {OFFICIAL_CONTACT} from '../lib/contact';

export type ProjectClassification = 'Concept Project' | 'Real Client Project';

export interface SelectedProject {
  id: string;
  index: string;
  title: string;
  category: string;
  classification: ProjectClassification;
  summary: string;
  architectureNote: string;
  year: string;
  layoutVariant: 'hero-wide' | 'chamber' | 'compact' | 'client-feature' | 'concept-feature';
  liveUrl?: string;
}

export interface ExperimentItem {
  id: string;
  index: string;
  title: string;
  description: string;
  focus: string;
  stageLabel: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
}

export interface SocialLinkItem {
  label: string;
  handle?: string;
  href: string | null;
  configured: boolean;
}

export const NAV_ITEMS = [
  {label: 'Home', href: '#home'},
  {label: 'About', href: '#about'},
  {label: 'Work', href: '#work'},
  {label: 'Experiments', href: '#experiments'},
  {label: 'Contact', href: '#contact'},
] as const;

export const SELECTED_PROJECTS: readonly SelectedProject[] = [
  {
    id: 'laundry-co',
    index: '01',
    title: 'LAUNDRY CO.',
    category: 'Client Website',
    classification: 'Real Client Project',
    summary:
      'Production commercial web platform engineered for clarity, rapid service booking, and mobile reliability.',
    architectureNote: 'Production build · Service booking architecture',
    year: '2026',
    layoutVariant: 'client-feature',
    liveUrl: OFFICIAL_CONTACT.laundryCoLiveUrl,
  },
  {
    id: 'burnt',
    index: '02',
    title: 'BURNT.',
    category: 'Brand Experience Concept',
    classification: 'Concept Project',
    summary:
      'An experimental fast-food burger brand experience featuring bold typography, an interactive burger builder, and a cinematic intro.',
    architectureNote: 'Concept build · Interactive builder & motion',
    year: '2026',
    layoutVariant: 'concept-feature',
    liveUrl: OFFICIAL_CONTACT.burntLiveUrl,
  },
];

export const EXPERIMENTS: readonly ExperimentItem[] = [
  {
    id: 'autox',
    index: '01',
    title: 'AUTOX',
    description:
      'A business automation assistant designed to simplify everyday business operations.',
    focus: 'Workflow Automation',
    stageLabel: 'Ongoing Experiment · Concept Stage',
  },
  {
    id: 'juice-mart',
    index: '02',
    title: 'JUICE MART',
    description:
      'An emerging digital marketplace concept connecting buyers and sellers.',
    focus: 'Digital Commerce',
    stageLabel: 'Emerging Concept · Active Exploration',
  },
];

export const CAPABILITIES: readonly CapabilityItem[] = [
  {
    number: '01',
    title: 'DIGITAL EXPERIENCES',
    description:
      'Websites and interfaces designed around usability, visual identity and meaningful interactions.',
  },
  {
    number: '02',
    title: 'SOFTWARE & PRODUCT DEVELOPMENT',
    description:
      'Building digital products and software solutions that address real-world problems.',
  },
  {
    number: '03',
    title: 'CREATIVE TECHNOLOGY',
    description:
      'Combining technology, experimentation and design to create distinctive digital experiences.',
  },
  {
    number: '04',
    title: 'DIGITAL PRODUCT THINKING',
    description:
      'Turning ideas into structured, functional and scalable digital products.',
  },
];

export interface FaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'project-types',
    index: '01',
    question: 'What types of projects does Juice Creation take on?',
    answer:
      'We design and build websites, interactive digital experiences, custom web software, product MVPs, and creative technology concepts — from commercial client platforms to experimental interfaces.',
  },
  {
    id: 'studio-process',
    index: '02',
    question: 'How does your process move from an idea to launch?',
    answer:
      'Projects progress through four focused stages: scope and problem alignment, visual and architectural design, iterative engineering with live previews, and production deployment with mobile verification.',
  },
  {
    id: 'before-reaching-out',
    index: '03',
    question: 'Do I need a complete specification or fixed budget before reaching out?',
    answer:
      'No. Sharing the problem you want to solve, your goal, and any rough timeline is enough to start. You can leave the budget as "Prefer to discuss" in the form below or message us directly on WhatsApp.',
  },
  {
    id: 'timelines-pricing',
    index: '04',
    question: 'How are project timelines and pricing structured?',
    answer:
      'Timelines and estimates depend on project scope and technical complexity. After an initial conversation, we outline deliverables, milestones, and a transparent project estimate before work begins.',
  },
  {
    id: 'mobile-performance',
    index: '05',
    question: 'Are builds optimized for mobile devices and everyday performance?',
    answer:
      'Yes. Every website and product is built mobile-first with responsive layouts, accessible controls, and lightweight motion tuned for smooth performance across smartphones and desktops.',
  },
  {
    id: 'fastest-contact',
    index: '06',
    question: 'What is the fastest way to start a conversation?',
    answer:
      'Submit the project enquiry form below with your brief, message us directly on WhatsApp (+2349126673337), or email juicecreation60@gmail.com.',
  },
];

export const FOOTER_NAV = [
  {label: 'Home', href: '#home'},
  {label: 'Work', href: '#work'},
  {label: 'About', href: '#about'},
  {label: 'FAQ', href: '#faq'},
  {label: 'Contact', href: '#contact'},
] as const;

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    label: 'Instagram',
    handle: OFFICIAL_CONTACT.instagramHandle,
    href: OFFICIAL_CONTACT.instagramUrl,
    configured: true,
  },
  {
    label: 'X',
    handle: OFFICIAL_CONTACT.xHandle,
    href: OFFICIAL_CONTACT.xUrl,
    configured: true,
  },
] as const;
