import '@fontsource-variable/inter';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '../globals.css';

import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { pageLocale } from '@/i18n/page-locale';
import { routing } from '@/i18n/routing';

export type LocaleParams = { params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = pageLocale((await params).locale);

  const site = await getTranslations({ locale, namespace: 'Site' });
  const home = await getTranslations({ locale, namespace: 'Home' });
  return {
    title: { default: site('company'), template: `%s | ${site('company')}` },
    description: home('lead'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const locale = pageLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('Site');

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">{t('skip')}</a>
        <NextIntlClientProvider>
          <Header />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
