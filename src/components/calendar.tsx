'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import type { BlockedDate } from '@/booking/contracts';
import { isoDate, lastBookingDay, toDate, utcDate } from '@/booking/dates';

type Selection = { start: string; end: string };

export function Calendar({ today, slug, exampleOffset, selection, onSelect, revision = 0 }: {
  today: string;
  slug?: string;
  exampleOffset?: number;
  selection?: Selection;
  onSelect?: (date: string) => void;
  revision?: number;
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [availability, setAvailability] = useState<{ key: string; dates?: BlockedDate[] }>();
  const t = useTranslations('Calendar');
  const format = useFormatter();
  const current = toDate(today);
  const monthStart = utcDate(current.getUTCFullYear(), current.getUTCMonth() + monthOffset, 1);
  const month = monthStart.getUTCMonth();
  const year = monthStart.getUTCFullYear();
  const days = utcDate(year, month + 1, 0).getUTCDate();
  const firstColumn = (monthStart.getUTCDay() + 6) % 7;
  const monthLabel = format.dateTime(monthStart, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const weekCount = Math.ceil((firstColumn + days) / 7);
  const endLimit = lastBookingDay(today);
  const start = isoDate(monthStart);
  const end = isoDate(utcDate(year, month + 1, 1));
  const key = `${slug}/${start}/${revision}`;
  const loaded = availability?.key === key;
  const blocks = loaded ? availability.dates : undefined;

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ slug, start, end });
    fetch(`/api/booking/availability?${query}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('availability');
        const dates: BlockedDate[] = await response.json();
        if (!controller.signal.aborted) setAvailability({ key, dates });
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailability({ key });
      });
    return () => controller.abort();
  }, [slug, start, end, key]);

  return (
    <div className="calendar-frame">
      <div className="calendar-top">
        <button type="button" className="icon-button" aria-label={t('previous')} disabled={monthOffset <= 0} onClick={() => setMonthOffset(monthOffset - 1)}>
          <ChevronLeft size={21} aria-hidden="true" />
        </button>
        <p aria-live="polite" aria-atomic="true">{monthLabel}</p>
        <button type="button" className="icon-button" aria-label={t('next')} disabled={monthOffset >= 24} onClick={() => setMonthOffset(monthOffset + 1)}>
          <ChevronRight size={21} aria-hidden="true" />
        </button>
      </div>
      <table className="calendar-table" aria-label={monthLabel} aria-busy={Boolean(slug && !loaded)}>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, column) => {
              const weekday = utcDate(2027, 0, 4 + column);
              return (
                <th scope="col" key={column}>
                  <span aria-hidden="true">{format.dateTime(weekday, { weekday: 'short', timeZone: 'UTC' })}</span>
                  <span className="sr-only">{format.dateTime(weekday, { weekday: 'long', timeZone: 'UTC' })}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weekCount }, (_, row) => (
            <tr key={row}>
              {Array.from({ length: 7 }, (_, column) => {
                const day = row * 7 + column - firstColumn + 1;
                if (day < 1 || day > days) return <td key={column} />;

                const date = utcDate(year, month, day);
                const value = isoDate(date);
                const block = blocks?.find((entry) => entry.startsOn <= value && entry.endsOn > value);
                const choosingEnd = Boolean(selection?.start && !selection.end && value > selection.start);
                const edge = value === selection?.start || value === selection?.end;
                const inside = Boolean(selection?.start && selection.end && value > selection.start && value < selection.end);
                const expired = value < today || value > endLimit;
                const booked = Boolean(block) || (!slug && exampleOffset !== undefined && (day + month + exampleOffset) % 12 >= 8);
                const disabled = expired || !blocks || (Boolean(block) && !(choosingEnd && value === block?.startsOn)) ||
                  (value === endLimit && !choosingEnd);
                const status = edge ? 'selected' : expired ? 'past' : booked ? 'unavailable' : slug && !blocks ? 'unknown' : 'available';
                const label = t('dayStatus', { date: format.dateTime(date, { dateStyle: 'full', timeZone: 'UTC' }), status: t(status) });
                const className = [
                  'calendar-day',
                  booked || expired ? 'calendar-unavailable' : '',
                  inside ? 'calendar-range' : '',
                  edge ? 'calendar-selected' : '',
                ].filter(Boolean).join(' ');

                return (
                  <td key={column}>
                    {onSelect ? (
                      <button type="button" className={className} aria-label={label} aria-pressed={edge}
                        disabled={disabled} onClick={() => onSelect(value)}>{day}</button>
                    ) : (
                      <span className={className}>
                        <span aria-hidden="true">{day}</span><span className="sr-only">{label}</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="calendar-legend">
        <span><i className="legend-swatch" aria-hidden="true" />{t('legendAvailable')}</span>
        <span><i className="legend-swatch calendar-unavailable" aria-hidden="true" />{t('legendUnavailable')}</span>
      </div>
      {slug && !blocks && <p className="calendar-feedback" role="status">{t(loaded ? 'loadError' : 'loading')}</p>}
    </div>
  );
}
