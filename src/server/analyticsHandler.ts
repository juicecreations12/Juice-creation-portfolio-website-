import {buildSafeAnalyticsPayload} from '../lib/analytics';

export interface AnalyticsHandlerResult {
  statusCode: number;
  body: {
    ok: boolean;
    recorded: boolean;
    error?: string;
  };
}

export function handleAnalyticsEvent(rawBody: unknown): AnalyticsHandlerResult {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      statusCode: 400,
      body: {ok: false, recorded: false, error: 'Invalid analytics payload.'},
    };
  }

  const sanitized = buildSafeAnalyticsPayload(
    rawBody as Record<string, unknown>,
  );
  if (!sanitized) {
    return {
      statusCode: 400,
      body: {ok: false, recorded: false, error: 'Unsupported analytics event.'},
    };
  }

  // Strictly aggregate-safe non-PII validation only; never logs personal visitor details
  return {
    statusCode: 202,
    body: {ok: true, recorded: true},
  };
}
