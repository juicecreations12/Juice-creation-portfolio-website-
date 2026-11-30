import {handleContactSubmission} from '../../src/server/contactHandler';

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {status: 204});
  }

  if (request.method !== 'POST') {
    return Response.json(
      {ok: false, status: 'validation_error', error: 'Method not allowed.'},
      {status: 405},
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      {ok: false, status: 'validation_error', error: 'Invalid JSON request body.'},
      {status: 400},
    );
  }

  const clientIp =
    request.headers.get('x-nf-client-connection-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown';

  const result = await handleContactSubmission({
    rawBody,
    clientIp,
    env: process.env,
    fetchImpl: fetch,
  });

  return Response.json(result.body, {status: result.statusCode});
}
