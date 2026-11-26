const helsinkiDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function todayInHelsinki(now = new Date()) {
  const parts = helsinkiDate.formatToParts(now);
  return ['year', 'month', 'day'].map((key) => parts.find((p) => p.type === key)?.value).join('-');
}

export const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
export const utcDate = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day));

export function lastBookingDay(today: string) {
  const date = toDate(today);
  const year = date.getUTCFullYear() + 2;
  const month = date.getUTCMonth();
  const last = utcDate(year, month + 1, 0).getUTCDate();
  return isoDate(utcDate(year, month, Math.min(last, date.getUTCDate())));
}
