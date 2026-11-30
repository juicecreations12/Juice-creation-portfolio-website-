import {
  formatEnquirySummaryText,
  OFFICIAL_CONTACT,
  validateContactInput,
  type ContactFormInput,
} from '../lib/contact';

export interface ContactSubmissionResult {
  statusCode: number;
  body: {
    ok: boolean;
    status:
      | 'delivered'
      | 'validation_error'
      | 'spam_rejected'
      | 'rate_limited'
      | 'not_configured'
      | 'upstream_error';
    message?: string;
    error?: string;
    fieldErrors?: Partial<Record<keyof ContactFormInput, string>>;
    missingEnvVars?: string[];
  };
}

export interface HandleContactDependencies {
  rawBody: unknown;
  clientIp?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: number;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MIN_DWELL_MS = 1200;
const ipSubmissionLog = new Map<string, number[]>();

export function resetRateLimiterForTests(): void {
  ipSubmissionLog.clear();
}

function isRateLimited(ip: string, now: number): boolean {
  if (ipSubmissionLog.size > 1000) {
    for (const [trackedIp, timestamps] of ipSubmissionLog.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        ipSubmissionLog.delete(trackedIp);
      } else {
        ipSubmissionLog.set(trackedIp, fresh);
      }
    }
  }

  const recent = (ipSubmissionLog.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    ipSubmissionLog.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipSubmissionLog.set(ip, recent);
  return false;
}

function normalizeRecipientNumber(raw: string | undefined): string {
  const cleaned = (raw ?? OFFICIAL_CONTACT.whatsappNumberIntl).replace(/\D/g, '');
  return cleaned || OFFICIAL_CONTACT.whatsappNumberIntl;
}

export async function handleContactSubmission({
  rawBody,
  clientIp = 'unknown',
  env = process.env,
  fetchImpl = fetch,
  now = Date.now(),
}: HandleContactDependencies): Promise<ContactSubmissionResult> {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        status: 'validation_error',
        error: 'Invalid request payload.',
      },
    };
  }

  const input = rawBody as Partial<ContactFormInput>;

  // Honeypot spam trap
  if (typeof input.website === 'string' && input.website.trim().length > 0) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        status: 'spam_rejected',
        error: 'Unable to process this submission.',
      },
    };
  }

  // Minimum dwell-time spam check
  if (
    typeof input.formLoadedAt === 'number' &&
    Number.isFinite(input.formLoadedAt) &&
    now - input.formLoadedAt < MIN_DWELL_MS
  ) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        status: 'spam_rejected',
        error: 'Please take a moment to complete the form before submitting.',
      },
    };
  }

  if (isRateLimited(clientIp, now)) {
    return {
      statusCode: 429,
      body: {
        ok: false,
        status: 'rate_limited',
        error: 'Too many submissions in a short period. Please try again shortly.',
      },
    };
  }

  const validation = validateContactInput(input);
  if (!validation.valid) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        status: 'validation_error',
        error: 'Please review the highlighted fields.',
        fieldErrors: validation.fieldErrors,
      },
    };
  }

  const accessToken = env.WHATSAPP_ACCESS_TOKEN?.trim() ?? '';
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? '';
  const recipientRaw = env.WHATSAPP_RECIPIENT_NUMBER?.trim() ?? '';

  const missingEnvVars: string[] = [];
  if (!accessToken) {
    missingEnvVars.push('WHATSAPP_ACCESS_TOKEN');
  }
  if (!phoneNumberId) {
    missingEnvVars.push('WHATSAPP_PHONE_NUMBER_ID');
  }
  if (!recipientRaw) {
    missingEnvVars.push('WHATSAPP_RECIPIENT_NUMBER');
  }

  if (missingEnvVars.length > 0) {
    return {
      statusCode: 503,
      body: {
        ok: false,
        status: 'not_configured',
        error:
          'Automated WhatsApp server notifications are awaiting WhatsApp Business Platform API credentials.',
        missingEnvVars,
      },
    };
  }

  const recipient = normalizeRecipientNumber(recipientRaw);
  const templateName =
    env.WHATSAPP_TEMPLATE_NAME?.trim() || 'juice_creation_enquiry';
  const templateLang = env.WHATSAPP_TEMPLATE_LANG?.trim() || 'en_US';
  const useTextMode = env.WHATSAPP_USE_TEXT_MODE === 'true';

  const sanitized = validation.sanitized;

  const cloudPayload = useTextMode
    ? {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: 'text',
        text: {
          preview_url: false,
          body: formatEnquirySummaryText(sanitized),
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: {code: templateLang},
          components: [
            {
              type: 'body',
              parameters: [
                {type: 'text', text: sanitized.fullName},
                {type: 'text', text: sanitized.email},
                {
                  type: 'text',
                  text: sanitized.whatsappNumber || 'Not provided',
                },
                {
                  type: 'text',
                  text: `${sanitized.projectType} [Source: ${sanitized.attributionSource}]`,
                },
                {type: 'text', text: sanitized.budget || 'Prefer to discuss'},
                {type: 'text', text: sanitized.description},
              ],
            },
          ],
        },
      };

  const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;

  try {
    const response = await fetchImpl(graphUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cloudPayload),
    });

    if (!response.ok) {
      return {
        statusCode: 502,
        body: {
          ok: false,
          status: 'upstream_error',
          error:
            'Could not deliver the WhatsApp notification via Cloud API. Please send directly via WhatsApp or email.',
        },
      };
    }

    return {
      statusCode: 200,
      body: {
        ok: true,
        status: 'delivered',
        message:
          'Enquiry delivered. Juice Creation has received your project brief.',
      },
    };
  } catch {
    return {
      statusCode: 502,
      body: {
        ok: false,
        status: 'upstream_error',
        error:
          'Unable to reach the WhatsApp notification service right now. Please send directly via WhatsApp or email.',
      },
    };
  }
}
