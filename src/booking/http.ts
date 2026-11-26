import { type BookingError } from './contracts';

export async function readJson(request: Request) {
  const type = request.headers.get('content-type')?.split(';', 1)[0].trim();
  if (type !== 'application/json' || !request.body) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let body = '';
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) return JSON.parse(body + decoder.decode()) as unknown;
      size += chunk.value.length;
      if (size > 8192) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function bookingResponse(data: unknown, status = 200, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('cache-control', 'no-store');
  return Response.json(data, { status, headers: responseHeaders });
}

export function bookingFailure(error: BookingError) {
  const status = {
    invalid: 400, offline: 503, rate: 429, closed: 409, dates: 422, guests: 422,
    extras: 422, minimum: 422, unavailable: 409, priceChanged: 409, requestMismatch: 409,
  }[error.error];
  return bookingResponse(error, status, status === 429 ? { 'retry-after': '3600' } : undefined);
}
