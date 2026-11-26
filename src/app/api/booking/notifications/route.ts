import { timingSafeEqual } from 'node:crypto';
import { bookingFailure, bookingResponse } from '@/booking/http';
import { processBookingMail } from '@/booking/mail';

export async function POST(request: Request) {
  const secret = process.env.BOOKING_JOB_SECRET?.trim();
  if (!secret || secret.length < 32) return bookingResponse({ error: 'offline' }, 404);
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return bookingResponse({ error: 'unauthorized' }, 401);
  }
  try {
    return bookingResponse(await processBookingMail());
  } catch {
    return bookingFailure({ error: 'offline' });
  }
}
