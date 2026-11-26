import { z } from 'zod';
import { date, propertySlug } from '@/booking/contracts';
import { getAvailability } from '@/booking/database';
import { bookingFailure, bookingResponse } from '@/booking/http';

const params = z.object({ slug: propertySlug, start: date, end: date });

export async function GET(request: Request) {
  const result = params.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!result.success) return bookingFailure({ error: 'invalid' });
  const { slug, start, end } = result.data;
  const days = (Date.parse(end) - Date.parse(start)) / 86400000;
  if (days < 1 || days > 93) return bookingFailure({ error: 'dates' });
  try {
    return bookingResponse(await getAvailability(slug, start, end));
  } catch {
    return bookingFailure({ error: 'offline' });
  }
}
