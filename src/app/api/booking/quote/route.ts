import { z } from 'zod';
import { databaseError, quoteInput, quoteSchema } from '@/booking/contracts';
import { bookingReady, quoteParameters, rpc } from '@/booking/database';
import { bookingFailure, bookingResponse, readJson } from '@/booking/http';

export async function POST(request: Request) {
  const input = quoteInput.safeParse(await readJson(request));
  if (!input.success) return bookingFailure({ error: 'invalid' });
  if (!bookingReady()) return bookingFailure({ error: 'offline' });

  try {
    const result = await rpc('booking_quote', quoteParameters(input.data), z.union([quoteSchema, databaseError]), 'server');
    return 'error' in result ? bookingFailure(result) : bookingResponse(result);
  } catch {
    return bookingFailure({ error: 'offline' });
  }
}
