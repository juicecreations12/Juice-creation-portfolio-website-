import {normalizeLeadSource, type LeadSource} from './contact';

export const ALLOWED_ANALYTICS_EVENTS = [
  'page_view',
  'project_inspect',
  'project_filter',
  'live_site_click',
  'whatsapp_click',
  'email_click',
  'social_click',
  'faq_toggle',
  'form_submit_success',
  'form_submit_fallback',
] as const;

export type AnalyticsEventName = (typeof ALLOWED_ANALYTICS_EVENTS)[number];

export interface AnalyticsTrackInput {
  event: AnalyticsEventName;
  source?: LeadSource;
  target?: string;
  route?: '/' | '/404';
}

export interface SanitizedAnalyticsPayload {
  event: AnalyticsEventName;
  source: LeadSource;
  target?: string;
  route: '/' | '/404';
  ts: number;
}

declare global {
  interface Window {
    plausible?: (
      eventName: string,
      options?: {props?: Record<string, string>},
    ) => void;
  }
}

function sanitizeShortToken(raw: unknown, maxLength = 64): string | undefined {
  if (typeof raw !== 'string') {
    return undefined;
  }
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
  if (!cleaned) {
    return undefined;
  }
  // Never transmit strings resembling an email address or long personal text
  if (cleaned.includes('@') || cleaned.includes('\n')) {
    return undefined;
  }
  return cleaned;
}

export function buildSafeAnalyticsPayload(
  raw: Omit<Partial<AnalyticsTrackInput>, 'event'> & {event?: unknown; ts?: unknown},
): SanitizedAnalyticsPayload | null {
  if (
    typeof raw.event !== 'string' ||
    !(ALLOWED_ANALYTICS_EVENTS as readonly string[]).includes(raw.event)
  ) {
    return null;
  }

  const route = raw.route === '/404' ? '/404' : '/';
  const source = normalizeLeadSource(raw.source);
  const target = sanitizeShortToken(raw.target);

  return {
    event: raw.event as AnalyticsEventName,
    source,
    ...(target ? {target} : {}),
    route,
    ts: Date.now(),
  };
}

let plausibleInitialized = false;

export function initPlausibleAnalytics(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (plausibleInitialized) {
    return true;
  }
  const domain = import.meta.env?.VITE_PLAUSIBLE_DOMAIN?.trim();
  if (!domain) {
    return false;
  }

  if (document.querySelector('script[data-plausible-hook="true"]')) {
    plausibleInitialized = true;
    return true;
  }

  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://plausible.io/js/script.tagged-events.js';
  script.setAttribute('data-domain', domain);
  script.setAttribute('data-plausible-hook', 'true');
  document.head.appendChild(script);
  plausibleInitialized = true;
  return true;
}

export function trackEvent(input: AnalyticsTrackInput): void {
  if (typeof window === 'undefined') {
    return;
  }

  const payload = buildSafeAnalyticsPayload(input);
  if (!payload) {
    return;
  }

  if (typeof window.plausible === 'function') {
    const props: Record<string, string> = {
      source: payload.source,
      route: payload.route,
      ...(payload.target ? {target: payload.target} : {}),
    };
    window.plausible(payload.event, {props});
  }

  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], {type: 'application/json'});
      const queued = navigator.sendBeacon('/api/analytics', blob);
      if (queued) {
        return;
      }
    }
    void fetch('/api/analytics', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Non-blocking analytics should never disrupt user navigation or actions
  }
}
