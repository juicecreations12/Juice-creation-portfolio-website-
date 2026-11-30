import {handleAnalyticsEvent} from '../../src/server/analyticsHandler';

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {status: 204});
  }

  if (request.method !== 'POST') {
    return Response.json(
      {ok: false, recorded: false, error: 'Method not allowed.'},
      {status: 405, headers: {'Cache-Control': 'no-store'}},
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      {ok: false, recorded: false, error: 'Invalid JSON request body.'},
      {status: 400, headers: {'Cache-Control': 'no-store'}},
    );
  }

  const result = handleAnalyticsEvent(rawBody);
  return Response.json(result.body, {
    status: result.statusCode,
    headers: {'Cache-Control': 'no-store'},
  });
}
