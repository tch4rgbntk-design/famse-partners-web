import { Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function Brand() {
  const t = useTranslations('Site');

  return (
    <span className="brand">
      <Compass aria-hidden="true" size={35} strokeWidth={1} />
      <span className="brand-type">
        <span>{t('brand')}</span>
        <span>{t('brandSuffix')}</span>
      </span>
    </span>
  );
}
