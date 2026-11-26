import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

const loadMessages = {
  fi: () => import('@/messages/fi.json'),
  en: () => import('@/messages/en.json'),
};

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await loadMessages[locale]()).default,
    timeZone: 'Europe/Helsinki',
  };
});
