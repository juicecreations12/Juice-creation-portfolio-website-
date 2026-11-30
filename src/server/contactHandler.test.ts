import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleContactSubmission,
  resetRateLimiterForTests,
  type SmtpMailParams,
} from './contactHandler';

const VALID_BODY = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  whatsappNumber: '+2349126673337',
  projectType: 'Digital Experience / Website',
  budget: '$1,500 – $5,000',
  description: 'Looking to build an interactive studio website.',
  attributionSource: 'Form',
  website: '',
  formLoadedAt: 1000,
};

test('returns 202 forward_netlify after server validation and anti-spam checks when Netlify Forms handles delivery', async () => {
  resetRateLimiterForTests();
  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.4',
    env: {},
    now: 5000,
  });
  assert.equal(result.statusCode, 202);
  assert.equal(result.body.ok, true);
  assert.equal(result.body.status, 'forward_netlify');
});

test('rejects honeypot spam and instant bot submissions', async () => {
  resetRateLimiterForTests();
  const honeypot = await handleContactSubmission({
    rawBody: {...VALID_BODY, website: 'https://spam.example'},
    clientIp: '1.2.3.5',
    env: {},
    now: 5000,
  });
  assert.equal(honeypot.statusCode, 400);
  assert.equal(honeypot.body.status, 'spam_rejected');

  const tooFast = await handleContactSubmission({
    rawBody: {...VALID_BODY, formLoadedAt: 4800},
    clientIp: '1.2.3.6',
    env: {},
    now: 5000,
  });
  assert.equal(tooFast.statusCode, 400);
  assert.equal(tooFast.body.status, 'spam_rejected');
});

test('enforces per-IP rate limiting', async () => {
  resetRateLimiterForTests();
  for (let i = 0; i < 5; i += 1) {
    const res = await handleContactSubmission({
      rawBody: VALID_BODY,
      clientIp: '1.2.3.7',
      env: {},
      now: 5000 + i,
    });
    assert.equal(res.statusCode, 202);
  }
  const limited = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.7',
    env: {},
    now: 6000,
  });
  assert.equal(limited.statusCode, 429);
  assert.equal(limited.body.status, 'rate_limited');
});

test('routes submission via Resend HTTP API to juicecreation60@gmail.com when RESEND_API_KEY is set', async () => {
  resetRateLimiterForTests();
  let capturedUrl = '';
  let capturedAuth = '';
  const capturedPayloads: Array<Record<string, unknown>> = [];

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    const headers = init?.headers as Record<string, string>;
    capturedAuth = headers.Authorization;
    capturedPayloads.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response(JSON.stringify({id: 'email_test_123'}), {
      status: 200,
      headers: {'Content-Type': 'application/json'},
    });
  };

  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.8',
    env: {
      RESEND_API_KEY: 're_test_key',
    },
    fetchImpl: mockFetch,
    now: 5000,
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.ok, true);
  assert.equal(result.body.status, 'delivered');
  assert.equal(capturedUrl, 'https://api.resend.com/emails');
  assert.equal(capturedAuth, 'Bearer re_test_key');
  assert.deepEqual(capturedPayloads[0]?.to, ['juicecreation60@gmail.com']);
  assert.equal(capturedPayloads[0]?.reply_to, 'ada@example.com');
  assert.match(String(capturedPayloads[0]?.text), /Source: Form/);
});

test('routes submission via SMTP to juicecreation60@gmail.com when SMTP credentials are set', async () => {
  resetRateLimiterForTests();
  const captured: SmtpMailParams[] = [];

  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.10',
    env: {
      SMTP_USER: 'juicecreation60@gmail.com',
      SMTP_PASS: 'app-password-secret',
    },
    sendSmtpImpl: async (params) => {
      captured.push(params);
    },
    now: 5000,
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.ok, true);
  assert.equal(result.body.status, 'delivered');
  assert.equal(captured.length, 1);
  assert.equal(captured[0]?.host, 'smtp.gmail.com');
  assert.equal(captured[0]?.port, 465);
  assert.equal(captured[0]?.to, 'juicecreation60@gmail.com');
  assert.equal(captured[0]?.replyTo, 'ada@example.com');
  assert.match(captured[0]?.text ?? '', /Ada Lovelace/);
});

test('returns 502 upstream_error without leaking API keys or passwords on provider failure', async () => {
  resetRateLimiterForTests();
  const mockFetch: typeof fetch = async () =>
    new Response('{"message":"Invalid API key"}', {status: 401});

  const resendFail = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.9',
    env: {
      RESEND_API_KEY: 're_secret_token_value',
    },
    fetchImpl: mockFetch,
    now: 5000,
  });

  assert.equal(resendFail.statusCode, 502);
  assert.equal(resendFail.body.ok, false);
  assert.equal(resendFail.body.status, 'upstream_error');
  assert.doesNotMatch(JSON.stringify(resendFail.body), /re_secret_token_value/);

  const smtpFail = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.11',
    env: {
      SMTP_USER: 'juicecreation60@gmail.com',
      SMTP_PASS: 'super-secret-smtp-pass',
    },
    sendSmtpImpl: async () => {
      throw new Error('Auth failed for super-secret-smtp-pass');
    },
    now: 5000,
  });

  assert.equal(smtpFail.statusCode, 502);
  assert.equal(smtpFail.body.ok, false);
  assert.equal(smtpFail.body.status, 'upstream_error');
  assert.doesNotMatch(JSON.stringify(smtpFail.body), /super-secret-smtp-pass/);
});
