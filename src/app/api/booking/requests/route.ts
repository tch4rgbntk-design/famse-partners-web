import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { after } from 'next/server';
import { z } from 'zod';
import { bookingInput, bookingResult, databaseError } from '@/booking/contracts';
import { bookingReady, quoteParameters, rpc } from '@/booking/database';
import { bookingFailure, bookingResponse, readJson } from '@/booking/http';
import { processBookingMail } from '@/booking/mail';

const termsVersion = '2026-11-preview';

export async function POST(request: Request) {
  const input = bookingInput.safeParse(await readJson(request));
  if (!input.success) return bookingFailure({ error: 'invalid' });

  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!secret || !bookingReady()) return bookingFailure({ error: 'offline' });

  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()
    : null;
  const fingerprint = (scope: string, value: string) =>
    createHmac('sha256', secret).update(`${scope}:${value}`).digest('hex');

  const booking = input.data;
  try {
    const allowed = await rpc('booking_rate_limit', {
      p_ip: fingerprint('ip', ip && isIP(ip) ? ip : 'local'),
      p_email: fingerprint('email', booking.email),
    }, z.boolean(), 'server');
    if (!allowed) return bookingFailure({ error: 'rate' });

    const result = await rpc('submit_booking_request', {
      ...quoteParameters(booking),
      p_id: booking.id,
      p_hash: fingerprint('request', JSON.stringify(booking)),
      p_total_cents: booking.totalCents,
      p_name: booking.name,
      p_email: booking.email,
      p_phone: booking.phone,
      p_message: booking.message,
      p_locale: booking.locale,
      p_terms_version: termsVersion,
    }, z.union([bookingResult, databaseError]), 'server');

    if ('error' in result) return bookingFailure(result);
    after(async () => {
      try {
        await processBookingMail(result.id);
      } catch {
        console.error('[booking email] Queue processing failed');
      }
    });
    return bookingResponse(result, 201);
  } catch {
    return bookingFailure({ error: 'offline' });
  }
}
