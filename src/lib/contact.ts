export const OFFICIAL_CONTACT = {
  brandName: 'Juice Creation',
  siteUrl: 'https://juice-creation.netlify.app',
  whatsappNumberDisplay: '+2349126673337',
  whatsappNumberIntl: '2349126673337',
  email: 'juicecreation60@gmail.com',
  instagramHandle: '@juicecreationhq',
  instagramUrl: 'https://www.instagram.com/juicecreationhq/',
  xHandle: '@Juicecreationhq',
  xUrl: 'https://x.com/Juicecreationhq',
  laundryCoLiveUrl: 'https://juice-creations-client-website.vercel.app/',
  burntLiveUrl: 'https://burnt-concept-website.netlify.app/',
} as const;

export const LEAD_SOURCES = [
  'Form',
  'Modal',
  'Experiment',
  'FAQ',
  'Contact',
  'Footer',
  '404',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export function normalizeLeadSource(raw: unknown): LeadSource {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if ((LEAD_SOURCES as readonly string[]).includes(trimmed)) {
      return trimmed as LeadSource;
    }
  }
  return 'Form';
}

export const PROJECT_TYPE_OPTIONS = [
  'Digital Experience / Website',
  'Software & Product Development',
  'Creative Technology & Motion',
  'Concept / Prototype Exploration',
  'General Conversation',
] as const;

export const PROJECT_BUDGET_OPTIONS = [
  'Prefer to discuss',
  'Under $1,500',
  '$1,500 – $5,000',
  '$5,000 – $15,000',
  '$15,000+',
] as const;

export interface ContactFormInput {
  fullName: string;
  email: string;
  whatsappNumber: string;
  projectType: string;
  budget: string;
  description: string;
  attributionSource?: LeadSource;
  website?: string;
  formLoadedAt?: number;
}

export type ContactValidatedField =
  | 'fullName'
  | 'email'
  | 'whatsappNumber'
  | 'projectType'
  | 'budget'
  | 'description';

export type FieldValidationStatus = 'idle' | 'valid' | 'invalid';

export interface FieldEvaluation {
  status: FieldValidationStatus;
  error?: string;
  validLabel?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  fieldErrors: Partial<Record<keyof ContactFormInput, string>>;
  sanitized: {
    fullName: string;
    email: string;
    whatsappNumber: string;
    projectType: string;
    budget: string;
    description: string;
    attributionSource: LeadSource;
    website: string;
  };
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${OFFICIAL_CONTACT.whatsappNumberIntl}?text=${encoded}`;
}

export function buildMailtoUrl(subject: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject.trim()) {
    params.set('subject', subject.trim());
  }
  if (body && body.trim()) {
    params.set('body', body.trim());
  }
  const query = params.toString();
  return query
    ? `mailto:${OFFICIAL_CONTACT.email}?${query}`
    : `mailto:${OFFICIAL_CONTACT.email}`;
}

export function getPresetWhatsAppMessage(
  intent: 'general' | 'project' | 'experiment',
  subjectName?: string,
  source?: LeadSource,
): string {
  const sourceSuffix = source ? ` [Source: ${source}]` : '';
  switch (intent) {
    case 'project':
      return `Hello Juice Creation, I would like to enquire about a project${subjectName ? ` (${subjectName})` : ''}.${sourceSuffix}`;
    case 'experiment':
      return `Hello Juice Creation, I would like to learn more about ${subjectName ?? 'your studio experiments'}.${sourceSuffix}`;
    case 'general':
    default:
      return `Hello Juice Creation, I'd like to start a conversation about building a digital product or experience.${sourceSuffix}`;
  }
}

export function buildAttributedWhatsAppUrl(
  intent: 'general' | 'project' | 'experiment',
  source: LeadSource,
  subjectName?: string,
): string {
  return buildWhatsAppUrl(getPresetWhatsAppMessage(intent, subjectName, source));
}

export function buildAttributedMailtoUrl(
  subject: string,
  source: LeadSource,
  body?: string,
): string {
  const attributedBody = body?.trim()
    ? `${body.trim()}\n\nAttribution: ${source}`
    : `Hello Juice Creation,\n\nI would like to start a project conversation.\n\nAttribution: ${source}`;
  return buildMailtoUrl(subject, attributedBody);
}

export const NETLIFY_FORM_NAME = 'project-enquiry';

export function encodeNetlifyFormBody(
  data: ContactValidationResult['sanitized'],
): string {
  const params = new URLSearchParams();
  params.set('form-name', NETLIFY_FORM_NAME);
  params.set('website', data.website);
  params.set('attributionSource', data.attributionSource);
  params.set('fullName', data.fullName);
  params.set('email', data.email);
  params.set('whatsappNumber', data.whatsappNumber || 'Not provided');
  params.set('projectType', data.projectType);
  params.set('budget', data.budget || 'Prefer to discuss');
  params.set('description', data.description);
  return params.toString();
}

export function formatEnquirySummaryText(
  data: ContactValidationResult['sanitized'],
): string {
  const lines = [
    'New Juice Creation Enquiry',
    `Source: ${data.attributionSource}`,
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `WhatsApp: ${data.whatsappNumber || 'Not provided'}`,
    `Project Type: ${data.projectType}`,
    `Budget: ${data.budget || 'Prefer to discuss'}`,
    `Description: ${data.description}`,
  ];
  return lines.join('\n');
}

function stripControlChars(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]{7,20}$/;

export function evaluateContactField(
  field: ContactValidatedField,
  rawValue: string,
  options: {touched?: boolean; submitted?: boolean} = {},
): FieldEvaluation {
  const value = stripControlChars(rawValue);
  const showErrors = Boolean(options.touched || options.submitted);

  switch (field) {
    case 'fullName': {
      if (!value) {
        return showErrors
          ? {
              status: 'invalid',
              error: 'Please enter your full name (at least 2 characters).',
            }
          : {status: 'idle'};
      }
      if (value.length >= 2 && value.length <= 120) {
        return {status: 'valid', validLabel: 'Looks good'};
      }
      return showErrors
        ? {
            status: 'invalid',
            error: 'Please enter your full name (at least 2 characters).',
          }
        : {status: 'idle'};
    }

    case 'email': {
      if (!value) {
        return showErrors
          ? {status: 'invalid', error: 'Please enter a valid email address.'}
          : {status: 'idle'};
      }
      if (value.length <= 180 && EMAIL_PATTERN.test(value)) {
        return {status: 'valid', validLabel: 'Valid email'};
      }
      return showErrors
        ? {status: 'invalid', error: 'Please enter a valid email address.'}
        : {status: 'idle'};
    }

    case 'whatsappNumber': {
      if (!value) {
        return {status: 'idle'};
      }
      if (PHONE_PATTERN.test(value)) {
        return {status: 'valid', validLabel: 'Valid'};
      }
      return showErrors
        ? {
            status: 'invalid',
            error: 'Please enter a valid WhatsApp number or leave it blank.',
          }
        : {status: 'idle'};
    }

    case 'projectType': {
      if (!value) {
        return showErrors
          ? {status: 'invalid', error: 'Please select a project type.'}
          : {status: 'idle'};
      }
      if (value.length <= 100) {
        return {status: 'valid', validLabel: 'Selected'};
      }
      return {status: 'invalid', error: 'Please select a project type.'};
    }

    case 'budget': {
      if (!value) {
        return {status: 'idle'};
      }
      if (value.length <= 80) {
        return {status: 'valid', validLabel: 'Budget noted'};
      }
      return {status: 'invalid', error: 'Please choose a valid budget range.'};
    }

    case 'description': {
      if (!value) {
        return showErrors
          ? {
              status: 'invalid',
              error: 'Please describe your project or idea (at least 10 characters).',
            }
          : {status: 'idle'};
      }
      if (value.length >= 10 && value.length <= 2500) {
        return {status: 'valid', validLabel: `${value.length} chars · Ready`};
      }
      return showErrors
        ? {
            status: 'invalid',
            error: 'Please describe your project or idea (at least 10 characters).',
          }
        : {status: 'idle'};
    }
  }
}

export function validateContactInput(
  raw: Partial<ContactFormInput>,
): ContactValidationResult {
  const fullName = stripControlChars(raw.fullName);
  const email = stripControlChars(raw.email);
  const whatsappNumber = stripControlChars(raw.whatsappNumber);
  const projectType = stripControlChars(raw.projectType);
  const budget = stripControlChars(raw.budget);
  const description = stripControlChars(raw.description);
  const website = stripControlChars(raw.website);
  const attributionSource = normalizeLeadSource(raw.attributionSource);

  const fieldErrors: Partial<Record<keyof ContactFormInput, string>> = {};

  if (fullName.length < 2 || fullName.length > 120) {
    fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!email || email.length > 180 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (whatsappNumber && !PHONE_PATTERN.test(whatsappNumber)) {
    fieldErrors.whatsappNumber =
      'Please enter a valid WhatsApp number or leave it blank.';
  }

  if (!projectType || projectType.length > 100) {
    fieldErrors.projectType = 'Please select a project type.';
  }

  if (budget.length > 80) {
    fieldErrors.budget = 'Please choose a valid budget range.';
  }

  if (description.length < 10 || description.length > 2500) {
    fieldErrors.description =
      'Please describe your project or idea (at least 10 characters).';
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    sanitized: {
      fullName,
      email,
      whatsappNumber,
      projectType,
      budget,
      description,
      attributionSource,
      website,
    },
  };
}
