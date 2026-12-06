import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAttributedMailtoUrl,
  buildAttributedWhatsAppUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
  encodeNetlifyFormBody,
  evaluateContactField,
  formatEnquirySummaryText,
  NETLIFY_FORM_NAME,
  normalizeLeadSource,
  OFFICIAL_CONTACT,
  validateContactInput,
} from './contact';

test('builds official WhatsApp and mailto links with encoded prefilled text', () => {
  const waUrl = buildWhatsAppUrl('Hello Juice Creation');
  assert.equal(
    waUrl,
    `https://wa.me/${OFFICIAL_CONTACT.whatsappNumberIntl}?text=Hello%20Juice%20Creation`,
  );

  const mailUrl = buildMailtoUrl('Project Enquiry', 'Line 1');
  assert.match(mailUrl, /^mailto:juicecreation60@gmail\.com\?/);
  assert.match(mailUrl, /subject=Project\+Enquiry/);
  assert.equal(OFFICIAL_CONTACT.instagramUrl, 'https://www.instagram.com/juicecreationhq/');
  assert.equal(OFFICIAL_CONTACT.xUrl, 'https://x.com/Juicecreationhq');
  assert.equal(OFFICIAL_CONTACT.xHandle, '@Juicecreationhq');
  assert.equal(OFFICIAL_CONTACT.burntLiveUrl, 'https://burnt-concept-website.netlify.app/');
});

test('builds privacy-safe attributed WhatsApp and mailto links without PII', () => {
  const modalWa = buildAttributedWhatsAppUrl('project', 'Modal', 'LAUNDRY CO.');
  assert.match(modalWa, /Source%3A%20Modal/);

  const expWa = buildAttributedWhatsAppUrl('experiment', 'Experiment', 'AUTOX');
  assert.match(expWa, /Source%3A%20Experiment/);

  const mailUrl = buildAttributedMailtoUrl('Project Enquiry', 'Footer');
  assert.match(mailUrl, /Attribution%3A\+Footer/);
  assert.equal(normalizeLeadSource('Modal'), 'Modal');
  assert.equal(normalizeLeadSource('unknown-tag'), 'Form');
});

test('validates fields in real time before submit without scolding untouched empty inputs', () => {
  assert.equal(evaluateContactField('fullName', '').status, 'idle');
  assert.equal(evaluateContactField('fullName', 'J').status, 'idle');
  assert.equal(evaluateContactField('fullName', 'Ju').status, 'valid');
  assert.equal(
    evaluateContactField('fullName', 'J', {touched: true}).status,
    'invalid',
  );

  assert.equal(evaluateContactField('email', 'ada@').status, 'idle');
  assert.equal(evaluateContactField('email', 'ada@example.com').status, 'valid');
  assert.equal(
    evaluateContactField('email', 'ada@invalid', {touched: true}).status,
    'invalid',
  );

  assert.equal(evaluateContactField('whatsappNumber', '').status, 'idle');
  assert.equal(
    evaluateContactField('whatsappNumber', '+234 912 667 3337').status,
    'valid',
  );
  assert.equal(
    evaluateContactField('whatsappNumber', 'abc', {touched: true}).status,
    'invalid',
  );

  assert.equal(
    evaluateContactField('projectType', 'Digital Experience / Website').status,
    'valid',
  );
  assert.equal(evaluateContactField('description', 'Short').status, 'idle');
  assert.equal(
    evaluateContactField('description', 'Ready to build our new platform.').status,
    'valid',
  );
});

test('validates required contact fields and optional WhatsApp number cleanly', () => {
  const valid = validateContactInput({
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    whatsappNumber: '+234 912 667 3337',
    projectType: 'Digital Experience / Website',
    budget: '$1,500 – $5,000',
    description: 'Building an architectural showcase website for our studio.',
    attributionSource: 'Modal',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.fieldErrors, {});
  assert.equal(valid.sanitized.attributionSource, 'Modal');

  const validWithoutOptional = validateContactInput({
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    whatsappNumber: '',
    projectType: 'General Conversation',
    budget: '',
    description: 'We need a custom software tool for internal operations.',
  });
  assert.equal(validWithoutOptional.valid, true);

  const invalid = validateContactInput({
    fullName: 'A',
    email: 'not-an-email',
    whatsappNumber: 'abc',
    projectType: '',
    budget: '',
    description: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.fieldErrors.fullName);
  assert.ok(invalid.fieldErrors.email);
  assert.ok(invalid.fieldErrors.whatsappNumber);
  assert.ok(invalid.fieldErrors.projectType);
  assert.ok(invalid.fieldErrors.description);
});

test('formats clean plain-text enquiry summary with attribution source', () => {
  const text = formatEnquirySummaryText({
    fullName: 'Tunde',
    email: 'tunde@example.com',
    whatsappNumber: '',
    projectType: 'Creative Technology & Motion',
    budget: 'Prefer to discuss',
    description: 'Interactive launch experience.',
    attributionSource: 'Experiment',
    website: '',
  });
  assert.match(text, /Source: Experiment/);
  assert.match(text, /Name: Tunde/);
  assert.match(text, /WhatsApp: Not provided/);
});

test('encodes URL-encoded payload matching public/__forms.html for Netlify Forms', () => {
  const encoded = encodeNetlifyFormBody({
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    whatsappNumber: '',
    projectType: 'Digital Experience / Website',
    budget: '',
    description: 'Interactive studio build.',
    attributionSource: 'Modal',
    website: '',
  });
  const params = new URLSearchParams(encoded);
  assert.equal(params.get('form-name'), NETLIFY_FORM_NAME);
  assert.equal(params.get('attributionSource'), 'Modal');
  assert.equal(params.get('fullName'), 'Ada Lovelace');
  assert.equal(params.get('whatsappNumber'), 'Not provided');
  assert.equal(params.get('budget'), 'Prefer to discuss');
});
