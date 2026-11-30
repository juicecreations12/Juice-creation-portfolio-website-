import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleContactSubmission,
  resetRateLimiterForTests,
} from './contactHandler';

const VALID_BODY = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  whatsappNumber: '+2349126673337',
  projectType: 'Digital Experience / Website',
  budget: '$1,500 – $5,000',
  description: 'Looking to build an interactive studio website.',
  website: '',
  formLoadedAt: 1000,
};

test('returns 503 not_configured without faking success when credentials are missing', async () => {
  resetRateLimiterForTests();
  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.4',
    env: {},
    now: 5000,
  });
  assert.equal(result.statusCode, 503);
  assert.equal(result.body.ok, false);
  assert.equal(result.body.status, 'not_configured');
  assert.deepEqual(result.body.missingEnvVars, [
    'WHATSAPP_ACCESS_TOKEN',
    'WHATSAPP_PHONE_NUMBER_ID',
    'WHATSAPP_RECIPIENT_NUMBER',
  ]);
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
    assert.equal(res.statusCode, 503);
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

test('sends template message to WhatsApp Cloud API when credentials are configured', async () => {
  resetRateLimiterForTests();
  let capturedUrl = '';
  let capturedAuth = '';
  const capturedPayloads: Array<Record<string, unknown>> = [];

  const mockFetch: typeof fetch = async (input, init) => {
    capturedUrl = String(input);
    const headers = init?.headers as Record<string, string>;
    capturedAuth = headers.Authorization;
    capturedPayloads.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response(JSON.stringify({messages: [{id: 'wamid.test'}]}), {
      status: 200,
      headers: {'Content-Type': 'application/json'},
    });
  };

  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.8',
    env: {
      WHATSAPP_ACCESS_TOKEN: 'test-token',
      WHATSAPP_PHONE_NUMBER_ID: '1234567890',
      WHATSAPP_RECIPIENT_NUMBER: '2349126673337',
      WHATSAPP_TEMPLATE_NAME: 'juice_creation_enquiry',
      WHATSAPP_TEMPLATE_LANG: 'en_US',
    },
    fetchImpl: mockFetch,
    now: 5000,
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.ok, true);
  assert.equal(result.body.status, 'delivered');
  assert.equal(
    capturedUrl,
    'https://graph.facebook.com/v21.0/1234567890/messages',
  );
  assert.equal(capturedAuth, 'Bearer test-token');
  assert.equal(capturedPayloads[0]?.type, 'template');
  assert.equal(capturedPayloads[0]?.to, '2349126673337');
});

test('returns 502 upstream_error without leaking tokens when Cloud API fails', async () => {
  resetRateLimiterForTests();
  const mockFetch: typeof fetch = async () =>
    new Response('{"error":{"message":"Invalid OAuth token"}}', {status: 401});

  const result = await handleContactSubmission({
    rawBody: VALID_BODY,
    clientIp: '1.2.3.9',
    env: {
      WHATSAPP_ACCESS_TOKEN: 'secret-token-value',
      WHATSAPP_PHONE_NUMBER_ID: '1234567890',
      WHATSAPP_RECIPIENT_NUMBER: '2349126673337',
    },
    fetchImpl: mockFetch,
    now: 5000,
  });

  assert.equal(result.statusCode, 502);
  assert.equal(result.body.ok, false);
  assert.equal(result.body.status, 'upstream_error');
  assert.doesNotMatch(JSON.stringify(result.body), /secret-token-value/);
});
