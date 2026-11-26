'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Mail } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import type { BookingError, Catalog, Quote } from '@/booking/contracts';
import { toDate } from '@/booking/dates';
import { site } from '@/content/site';
import { Link } from '@/i18n/navigation';
import { Calendar } from './calendar';
import { Price } from './price';

type Selection = { start: string; end: string };

async function postJson<T>(path: string, payload: unknown, signal?: AbortSignal) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  return await response.json() as T | BookingError;
}

export function BookingSection({ catalog, canBook, comingSoon, today, exampleOffset }: {
  catalog: Catalog | null;
  canBook: boolean;
  comingSoon: boolean;
  today: string;
  exampleOffset: number;
}) {
  const t = useTranslations('Calendar');
  const ui = useTranslations('Property');

  if (catalog && canBook && !comingSoon) return <BookingForm catalog={catalog} today={today} />;

  return (
    <div className="availability-grid">
      <Calendar today={today} slug={catalog?.slug} exampleOffset={!catalog ? exampleOffset : undefined} />
      <aside className="request-panel" aria-labelledby="request-title">
        <p className="eyebrow">{ui('booking')}</p>
        <h3 id="request-title">{t(comingSoon ? 'requestCabinTitle' : 'requestTitle')}</h3>
        <p className="muted">{t(comingSoon ? 'requestCabinText' : 'requestText')}</p>
        <a className="button button-outline" href={`mailto:${site.contactEmail}`}>
          <Mail size={18} aria-hidden="true" />{ui('getInTouch')}
        </a>
      </aside>
    </div>
  );
}

function BookingForm({ catalog, today }: { catalog: Catalog; today: string }) {
  const t = useTranslations('Booking');
  const errors = useTranslations('BookingErrors');
  const format = useFormatter();
  const locale = useLocale();
  const [selection, setSelection] = useState<Selection>({ start: '', end: '' });
  const [guests, setGuests] = useState(1);
  const [extras, setExtras] = useState<string[]>([]);
  const [quoteState, setQuoteState] = useState<{ key: string; result: Quote | BookingError }>();
  const [formError, setFormError] = useState<BookingError>();
  const [bookingId, setBookingId] = useState('');
  const [sending, setSending] = useState(false);
  const [revision, setRevision] = useState(0);
  const retry = useRef<{ payload: string; id: string } | null>(null);
  const status = useRef<HTMLDivElement>(null);
  const { start, end } = selection;
  const quoteKey = JSON.stringify({ slug: catalog.slug, start, end, guests, extras });
  const activeQuote = quoteState?.key === `${quoteKey}/${revision}` ? quoteState.result : undefined;
  const quote = activeQuote && !('error' in activeQuote) ? activeQuote : undefined;
  const date = (value: string) => format.dateTime(toDate(value), { dateStyle: 'medium', timeZone: 'UTC' });
  const currency = (value: number) => format.number(value / 100, { style: 'currency', currency: 'EUR' });
  const errorText = (problem: BookingError) => errors(problem.error, { count: 'minimum' in problem ? (problem.minimum ?? 0) : 0 });

  useEffect(() => {
    if (!start || !end || bookingId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      postJson<Quote>('/api/booking/quote', JSON.parse(quoteKey), controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setQuoteState({ key: `${quoteKey}/${revision}`, result });
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setQuoteState({ key: `${quoteKey}/${revision}`, result: { error: 'offline' } });
          }
        });
    }, 160);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [start, end, bookingId, quoteKey, revision]);

  useEffect(() => {
    if (bookingId) status.current?.focus();
  }, [bookingId]);

  function selectDate(value: string) {
    setFormError(undefined);
    setSelection((previous) => !previous.start || previous.end || value <= previous.start
      ? { start: value, end: '' }
      : { start: previous.start, end: value });
  }

  function toggleExtra(code: string) {
    setFormError(undefined);
    setExtras((selected) => selected.includes(code) ? selected.filter((value) => value !== code) : [...selected, code].sort());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quote || sending) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      ...JSON.parse(quoteKey),
      totalCents: quote.totalCents,
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      message: String(data.get('message') ?? ''),
      website: String(data.get('website') ?? ''),
      terms: data.get('terms') === 'on',
      locale,
    };
    const serialized = JSON.stringify(payload);
    if (retry.current?.payload !== serialized) retry.current = { payload: serialized, id: crypto.randomUUID() };

    setSending(true);
    setFormError(undefined);
    try {
      const result = await postJson<{ id: string }>('/api/booking/requests', { ...payload, id: retry.current.id });
      if ('error' in result) {
        setFormError(result);
        if (result.error === 'unavailable' || result.error === 'priceChanged') setRevision((value) => value + 1);
        return;
      }
      setBookingId(result.id);
      setSelection({ start: '', end: '' });
      setRevision((value) => value + 1);
    } catch {
      setFormError({ error: 'offline' });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="availability-grid booking-grid">
      <div className="booking-calendar">
        {!bookingId && (
          <p className="calendar-instruction" aria-live="polite">
            {t(end ? 'selectionReady' : start ? 'chooseEnd' : 'chooseStart')}
          </p>
        )}
        <Calendar today={today} slug={catalog.slug} selection={selection} revision={revision}
          onSelect={bookingId || sending ? undefined : selectDate} />
      </div>

      {bookingId ? (
        <div className="request-panel booking-success" tabIndex={-1} ref={status} aria-labelledby="request-title" role="status">
          <Check className="panel-icon" aria-hidden="true" />
          <h3 id="request-title">{t('received')}</h3>
          <p className="muted">{t('receivedBody')}</p>
          <p className="booking-reference">{t('reference', { id: bookingId })}</p>
        </div>
      ) : (
        <form className="request-panel booking-form" aria-labelledby="request-title" onSubmit={submit}>
          <h3 id="request-title">{t('title')}</h3>
          <p className="muted">{t('intro')}</p>
          <div className="booking-fields">
            <div><span>{t('starts')}</span><strong>{start ? date(start) : t('unselected')}</strong></div>
            <div><span>{t('ends')}</span><strong>{end ? date(end) : t('unselected')}</strong></div>
          </div>
          <fieldset disabled={sending}>
            <label className="booking-field">
              {t('guests')}
              <select value={guests} onChange={(event) => { setFormError(undefined); setGuests(Number(event.target.value)); }}>
                {Array.from({ length: catalog.capacity }, (_, index) => index + 1).map((count) =>
                  <option key={count} value={count}>{count}</option>
                )}
              </select>
            </label>
            {catalog.extras.length > 0 && (
              <fieldset className="booking-extras">
                <legend>{t('extras')}</legend>
                {catalog.extras.map((extra) => (
                  <label className="booking-check" key={extra.code}>
                    <input type="checkbox" checked={extras.includes(extra.code)} onChange={() => toggleExtra(extra.code)} />
                    <span>{locale === 'fi' ? extra.nameFi : extra.nameEn}</span>
                    <Price amount={extra.cents / 100} unit={extra.charge === 'per_unit'
                      ? catalog.unit : extra.charge === 'per_booking' ? 'perBooking' : 'perPerson'} />
                  </label>
                ))}
              </fieldset>
            )}
            <div className="booking-quote" aria-live="polite" aria-atomic="true">
              {!start || !end ? <p>{t('quoteHelp')}</p> : !activeQuote ? <p>{t('calculating')}</p> :
                'error' in activeQuote ? (
                  <>
                    <p className="booking-error">{errorText(activeQuote)}</p>
                    {activeQuote.error === 'offline' && (
                      <button className="button button-outline" type="button" onClick={() => setRevision((value) => value + 1)}>
                        {t('retryQuote')}
                      </button>
                    )}
                  </>
                ) :
                <dl>
                  <div><dt>{t(activeQuote.unit === 'day' ? 'rentalDays' : 'rentalNights', { count: activeQuote.units })}</dt><dd>{currency(activeQuote.rentalCents)}</dd></div>
                  {activeQuote.extras.map((extra) => (
                    <div key={extra.code}><dt>{locale === 'fi' ? extra.nameFi : extra.nameEn}</dt><dd>{currency(extra.cents)}</dd></div>
                  ))}
                  <div className="booking-total"><dt>{t('total')}</dt><dd>{currency(activeQuote.totalCents)}</dd></div>
                  <div><dt>{t('vat', { rate: format.number(activeQuote.vatRate) })}</dt><dd>{currency(activeQuote.vatCents)}</dd></div>
                </dl>}
            </div>
            <div className="booking-contact-fields">
              <label className="booking-field">{t('name')}<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
              <label className="booking-field">{t('email')}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
              <label className="booking-field">{t('phone')}<input name="phone" type="tel" autoComplete="tel" minLength={5} maxLength={32} required /></label>
              <label className="booking-field">{t('message')}<textarea name="message" rows={3} maxLength={2000} /></label>
            </div>
            <div className="booking-trap" aria-hidden="true">
              <label>{t('website')}<input name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <label className="booking-check booking-terms">
              <input name="terms" type="checkbox" required />
              <span>{t.rich('terms', {
                terms: (text) => <Link href="/rental-terms" className="inline-link" target="_blank" rel="noopener">{text}</Link>,
              })}</span>
            </label>
          </fieldset>
          {formError && <p className="booking-error" role="alert">{errorText(formError)}</p>}
          <button type="submit" className="button button-gold" disabled={!quote || sending}>
            {t(sending ? 'sending' : 'send')}
          </button>
        </form>
      )}
    </div>
  );
}
