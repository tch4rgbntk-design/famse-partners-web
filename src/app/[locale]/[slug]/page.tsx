import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ContactPage } from '@/components/contact-page';
import { LegalPage } from '@/components/legal-page';
import { PropertyPage } from '@/components/property-page';
import { properties } from '@/content/site';
import { pageLocale } from '@/i18n/page-locale';
import { routing, type Locale } from '@/i18n/routing';

const pages = [
  ...Object.values(properties).map((property) => ({ kind: 'property', route: property.route, property }) as const),
  { kind: 'contact', route: '/contact', content: 'Contact' },
  { kind: 'legal', route: '/rental-terms', content: 'RentalTerms' },
  { kind: 'legal', route: '/privacy', content: 'Privacy' },
] as const;

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = pageLocale(params.locale);
  return pages.map(({ route }) => ({ slug: routing.pathnames[route][locale].slice(1) }));
}

function getPage(locale: Locale, slug: string) {
  const page = pages.find(({ route }) => routing.pathnames[route][locale] === `/${slug}`);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale: language, slug } = await params;
  const locale = pageLocale(language);
  const page = getPage(locale, slug);

  if (page.kind === 'property') {
    const t = await getTranslations({ locale, namespace: page.property.content });
    return { title: t('name'), description: t('card') };
  }

  const t = await getTranslations({ locale, namespace: page.content });
  return { title: t('title'), description: t('lead') };
}

export default async function Page({ params }: PageProps) {
  const { locale: language, slug } = await params;
  const locale = pageLocale(language);
  const page = getPage(locale, slug);
  setRequestLocale(locale);

  switch (page.kind) {
    case 'property':
      return <PropertyPage property={page.property} />;
    case 'contact':
      return <ContactPage />;
    case 'legal':
      return <LegalPage namespace={page.content} />;
  }
}
