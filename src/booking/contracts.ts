import { z } from 'zod';

export const propertySlug = z.string().regex(/^[a-z0-9-]{1,64}$/);
export const date = z.iso.date();
const cents = z.number().int().nonnegative();
const unit = z.enum(['day', 'night']);
const time = z.string().regex(/^\d{2}:\d{2}$/);
const range = z.object({ startsOn: date, endsOn: date });
const namedPrice = z.object({ nameFi: z.string(), nameEn: z.string(), cents });
const extraCode = z.string().regex(/^[a-z0-9-]{1,48}$/);

export const availabilitySchema = z.array(range);
export const catalogSchema = z.object({
  slug: propertySlug,
  status: z.enum(['active', 'coming_soon']),
  capacity: z.number().int().min(1).max(100),
  unit,
  baseCents: cents,
  minimum: z.number().int().min(1),
  vatRate: z.number().min(0).max(100),
  pickupTime: time,
  returnTime: time,
  seasons: z.array(namedPrice.extend({ ...range.shape, minimum: z.number().int().min(1) })),
  extras: z.array(namedPrice.extend({
    code: extraCode,
    charge: z.enum(['per_booking', 'per_unit', 'per_person']),
  })),
});

export const quoteInput = z.strictObject({
  slug: propertySlug,
  start: date,
  end: date,
  guests: z.number().int().min(1).max(100),
  extras: z.array(extraCode).max(20).transform((values) => [...values].sort()),
});

export const bookingInput = quoteInput.extend({
  id: z.uuid(),
  totalCents: cents,
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254).toLowerCase(),
  phone: z.string().trim().min(5).max(32).regex(/^[+\d(). /-]+$/)
    .refine((phone) => phone.replace(/\D/g, '').length >= 5),
  message: z.string().trim().max(2000),
  terms: z.literal(true),
  locale: z.enum(['fi', 'en']),
  website: z.literal(''),
});

export const quoteSchema = z.object({
  unit,
  units: z.number().int().min(1),
  rentalCents: cents,
  extras: z.array(namedPrice.extend({ code: extraCode })),
  totalCents: cents,
  vatRate: z.number().min(0).max(100),
  vatCents: cents,
  pickupTime: time,
  returnTime: time,
});

export const databaseError = z.object({
  error: z.enum(['closed', 'dates', 'guests', 'extras', 'minimum', 'unavailable', 'priceChanged', 'requestMismatch']),
  minimum: z.number().int().optional(),
});

export const bookingResult = z.object({ id: z.uuid() });
export const emailBatch = z.array(z.object({
  id: z.uuid(), lease: z.uuid(), bookingId: z.uuid(),
  kind: z.enum(['owner_new', 'received', 'approved', 'rejected']),
  locale: z.enum(['fi', 'en']),
  guestName: z.string(), guestEmail: z.email(),
  nameFi: z.string(), nameEn: z.string(), startsOn: date, endsOn: date, totalCents: cents,
}));

export type QuoteInput = z.output<typeof quoteInput>;
export type Quote = z.infer<typeof quoteSchema>;
export type Catalog = z.infer<typeof catalogSchema>;
export type BlockedDate = z.infer<typeof range>;
export type BookingError = z.infer<typeof databaseError> | { error: 'invalid' | 'offline' | 'rate' };
export type BookingEmail = z.infer<typeof emailBatch>[number];
