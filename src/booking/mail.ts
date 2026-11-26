import 'server-only';

import { z } from 'zod';
import { emailContent } from '@/content/booking-email';
import { site } from '@/content/site';
import { emailBatch, type BookingEmail } from './contracts';
import { rpc } from './database';
import { toDate } from './dates';

function prepareEmail(item: BookingEmail) {
  const copy = emailContent[item.locale];
  const property = item.locale === 'fi' ? item.nameFi : item.nameEn;
  const locale = item.locale === 'fi' ? 'fi-FI' : 'en-GB';
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(item.totalCents / 100);
  const owner = item.kind === 'owner_new';
  const recipient = owner ? process.env.BOOKING_NOTIFICATION_EMAIL?.trim() || site.contactEmail : item.guestEmail;
  const appUrl = process.env.APP_URL?.trim() || 'http://127.0.0.1:3000';
  const body = [
    copy.opening[item.kind],
    '',
    `${copy.property}: ${property}`,
    `${copy.dates}: ${date.format(toDate(item.startsOn))} – ${date.format(toDate(item.endsOn))}`,
    `${copy.total}: ${price}`,
    `${copy.reference}: ${item.bookingId}`,
  ];
  if (owner) {
    body.push(`${copy.guest}: ${item.guestName} <${item.guestEmail}>`, '',
      `${copy.admin}: ${new URL(`/admin/bookings/${item.bookingId}`, appUrl).href}`);
  }
  return { to: [recipient], subject: `${copy.subject[item.kind]} | ${property}`, text: body.join('\n') };
}

async function sendEmail(item: BookingEmail) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    console.info('[booking email preview]', { kind: item.kind, locale: item.locale, bookingId: item.bookingId });
    return;
  }
  const from = process.env.EMAIL_FROM?.trim();
  if (!from) throw new Error('Email sender is missing');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      'idempotency-key': `booking-mail/${item.id}`,
    },
    body: JSON.stringify({ from, ...prepareEmail(item) }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}

export async function processBookingMail(booking?: string) {
  const items = await rpc('claim_booking_mail', { p_booking: booking ?? null }, emailBatch, 'server');
  const delivered = await Promise.all(items.map(async (item) => {
    let sent = false;
    try {
      await sendEmail(item);
      sent = true;
    } catch {
      console.error('[booking email] Delivery queued for retry', { kind: item.kind, bookingId: item.bookingId });
    }
    await rpc('finish_booking_mail', { p_id: item.id, p_lease: item.lease, p_sent: sent }, z.null(), 'server');
    return sent;
  }));
  return { sent: delivered.filter(Boolean).length, queued: delivered.filter((ok) => !ok).length };
}
