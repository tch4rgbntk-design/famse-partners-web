import 'server-only';

import { z } from 'zod';
import { connection } from 'next/server';
import { availabilitySchema, catalogSchema, type QuoteInput } from './contracts';

function config(access: 'public' | 'server') {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (access === 'public' ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY : process.env.SUPABASE_SECRET_KEY)?.trim();
  return url && key ? { url, key } : null;
}

export const bookingReady = () => Boolean(config('server') && config('public'));

export async function rpc<T>(name: string, params: Record<string, unknown>, schema: z.ZodType<T>, access: 'public' | 'server') {
  const credentials = config(access);
  if (!credentials) throw new Error('Booking database is not configured');

  const response = await fetch(new URL(`/rest/v1/rpc/${name}`, credentials.url), {
    method: 'POST',
    headers: {
      apikey: credentials.key,
      'content-type': 'application/json',
      ...(credentials.key.startsWith('eyJ') ? { authorization: `Bearer ${credentials.key}` } : {}),
    },
    body: JSON.stringify(params),
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Booking database ${name} returned ${response.status}`);
  const text = await response.text();
  return schema.parse(text ? JSON.parse(text) : null);
}

export async function getCatalog(slug: string) {
  await connection();
  if (!config('public')) return null;
  try {
    return await rpc('booking_catalog', { p_slug: slug }, catalogSchema.nullable(), 'public');
  } catch {
    console.error('[booking] Catalog unavailable');
    return null;
  }
}

export const getAvailability = (slug: string, start: string, end: string) =>
  rpc('booking_availability', { p_slug: slug, p_start: start, p_end: end }, availabilitySchema, 'public');

export function quoteParameters(input: QuoteInput) {
  return {
    p_slug: input.slug,
    p_start: input.start,
    p_end: input.end,
    p_guests: input.guests,
    p_extras: input.extras,
  };
}
