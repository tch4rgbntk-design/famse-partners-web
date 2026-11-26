import { useFormatter, useTranslations } from 'next-intl';

export function Price({ amount, unit }: {
  amount: number;
  unit: 'day' | 'night' | 'perBooking' | 'perPerson';
}) {
  const t = useTranslations('Property');
  const format = useFormatter();

  return (
    <span className="price">
      {format.number(amount, {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })}
      <span className="price-unit"> / {t(unit)}</span>
    </span>
  );
}
