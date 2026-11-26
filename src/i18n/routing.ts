import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fi', 'en'],
  defaultLocale: 'fi',
  localePrefix: 'always',
  localeDetection: false,
  localeCookie: false,
  pathnames: {
    '/': '/',
    '/motorhome': { fi: '/matkailuauto', en: '/motorhome' },
    '/cabin': { fi: '/mokki', en: '/cabin' },
    '/contact': { fi: '/yhteys', en: '/contact' },
    '/rental-terms': { fi: '/vuokrausehdot', en: '/rental-terms' },
    '/privacy': { fi: '/tietosuoja', en: '/privacy' },
  },
});

export type Locale = (typeof routing.locales)[number];
