import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSafeAnalyticsPayload} from './analytics';
import {handleAnalyticsEvent} from '../server/analyticsHandler';

test('sanitizes analytics payloads and strips PII-like targets', () => {
  const safe = buildSafeAnalyticsPayload({
    event: 'whatsapp_click',
    source: 'Modal',
    target: 'LAUNDRY CO.',
    route: '/',
  });
  assert.ok(safe);
  assert.equal(safe.event, 'whatsapp_click');
  assert.equal(safe.source, 'Modal');
  assert.equal(safe.target, 'LAUNDRY CO.');
  assert.equal(safe.route, '/');

  const emailStripped = buildSafeAnalyticsPayload({
    event: 'email_click',
    source: 'Footer',
    target: 'visitor@private-domain.com',
    route: '/',
  });
  assert.ok(emailStripped);
  assert.equal(emailStripped.target, undefined);

  const unsupported = buildSafeAnalyticsPayload({
    event: 'arbitrary_custom_spy_event',
  });
  assert.equal(unsupported, null);
});

test('server analytics handler validates allowlisted non-PII events', () => {
  const valid = handleAnalyticsEvent({
    event: 'form_submit_success',
    source: 'Form',
    target: 'Digital Experience / Website',
    route: '/',
  });
  assert.equal(valid.statusCode, 202);
  assert.equal(valid.body.ok, true);
  assert.equal(valid.body.recorded, true);

  const socialClick = handleAnalyticsEvent({
    event: 'social_click',
    source: 'Footer',
    target: 'instagram',
    route: '/',
  });
  assert.equal(socialClick.statusCode, 202);
  assert.equal(socialClick.body.ok, true);

  const xSocialClick = handleAnalyticsEvent({
    event: 'social_click',
    source: 'Contact',
    target: 'x',
    route: '/',
  });
  assert.equal(xSocialClick.statusCode, 202);
  assert.equal(xSocialClick.body.ok, true);

  const invalid = handleAnalyticsEvent({event: 'unknown_event'});
  assert.equal(invalid.statusCode, 400);
  assert.equal(invalid.body.ok, false);
});
