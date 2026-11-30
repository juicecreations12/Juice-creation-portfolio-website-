import nodemailer from 'nodemailer';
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
      | 'forward_netlify'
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

export interface SmtpMailParams {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface HandleContactDependencies {
  rawBody: unknown;
  clientIp?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  sendSmtpImpl?: (params: SmtpMailParams) => Promise<void>;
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

async function defaultSendSmtp(params: SmtpMailParams): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: params.host,
    port: params.port,
    secure: params.port === 465,
    auth: {
      user: params.user,
      pass: params.pass,
    },
  });

  await transporter.sendMail({
    from: params.from,
    to: params.to,
    replyTo: params.replyTo,
    subject: params.subject,
    text: params.text,
  });
}

export async function handleContactSubmission({
  rawBody,
  clientIp = 'unknown',
  env = process.env,
  fetchImpl = fetch,
  sendSmtpImpl = defaultSendSmtp,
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

  const sanitized = validation.sanitized;
  const recipientEmail =
    env.CONTACT_RECIPIENT_EMAIL?.trim() || OFFICIAL_CONTACT.email;
  const subject = `New Project Enquiry — ${sanitized.projectType} (${sanitized.fullName})`;
  const summaryText = formatEnquirySummaryText(sanitized);

  const resendApiKey = env.RESEND_API_KEY?.trim() ?? '';
  const smtpUser = env.SMTP_USER?.trim() ?? '';
  const smtpPass = env.SMTP_PASS?.trim() ?? '';

  if (resendApiKey) {
    const fromAddress =
      env.CONTACT_FROM_EMAIL?.trim() ||
      'Juice Creation Studio <onboarding@resend.dev>';

    try {
      const response = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipientEmail],
          reply_to: sanitized.email,
          subject,
          text: summaryText,
        }),
      });

      if (!response.ok) {
        return {
          statusCode: 502,
          body: {
            ok: false,
            status: 'upstream_error',
            error: `Automated email delivery failed. Please click Send via Email below to send your brief directly to ${recipientEmail}.`,
          },
        };
      }

      return {
        statusCode: 200,
        body: {
          ok: true,
          status: 'delivered',
          message: `Enquiry sent to ${recipientEmail}. Juice Creation will respond shortly.`,
        },
      };
    } catch {
      return {
        statusCode: 502,
        body: {
          ok: false,
          status: 'upstream_error',
          error: `Unable to reach the email delivery service right now. Please click Send via Email below to send your brief directly to ${recipientEmail}.`,
        },
      };
    }
  }

  if (smtpUser && smtpPass) {
    const smtpHost = env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const parsedPort = Number(env.SMTP_PORT?.trim() || '465');
    const smtpPort = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
    const fromAddress =
      env.CONTACT_FROM_EMAIL?.trim() || `"Juice Creation Studio" <${smtpUser}>`;

    try {
      await sendSmtpImpl({
        host: smtpHost,
        port: smtpPort,
        user: smtpUser,
        pass: smtpPass,
        from: fromAddress,
        to: recipientEmail,
        replyTo: sanitized.email,
        subject,
        text: summaryText,
      });

      return {
        statusCode: 200,
        body: {
          ok: true,
          status: 'delivered',
          message: `Enquiry sent to ${recipientEmail}. Juice Creation will respond shortly.`,
        },
      };
    } catch {
      return {
        statusCode: 502,
        body: {
          ok: false,
          status: 'upstream_error',
          error: `Automated email delivery failed. Please click Send via Email below to send your brief directly to ${recipientEmail}.`,
        },
      };
    }
  }

  return {
    statusCode: 202,
    body: {
      ok: true,
      status: 'forward_netlify',
      message: 'Verified for Netlify Forms submission.',
    },
  };
}
