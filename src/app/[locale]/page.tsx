import { CalendarDays, Caravan, ChevronDown, Mail, MapPin, Send, UsersRound } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Catalog } from '@/booking/contracts';
import { bookingReady, getCatalog } from '@/booking/database';
import { Price } from '@/components/price';
import { Reveal } from '@/components/reveal';
import { ScenicImage } from '@/components/scenic-image';
import { properties, type PublicProperty } from '@/content/site';
import { Link } from '@/i18n/navigation';
import { pageLocale } from '@/i18n/page-locale';
import type { LocaleParams } from './layout';

const steps = [
  ['stepDates', 'stepDatesText', CalendarDays],
  ['stepRequest', 'stepRequestText', Send],
  ['stepConfirm', 'stepConfirmText', Mail],
] as const;

async function PropertyCard({ property, catalog }: { property: PublicProperty; catalog: Catalog | null }) {
  const t = await getTranslations(property.content);
  const ui = await getTranslations('Property');
  const photos = await getTranslations('Images');
  const cover = property.gallery[0];
  const comingSoon = catalog ? catalog.status === 'coming_soon' : property.status === 'coming-soon';
  const FeatureIcon = property.pricing.unit === 'day' ? Caravan : MapPin;

  return (
    <article className="property-card">
      <figure className="card-picture">
        <ScenicImage image={cover} alt={photos(cover)} sizes="(min-width: 1280px) 550px, (min-width: 768px) 46vw, 92vw" />
        <figcaption className="photo-caption">{ui('illustration')}</figcaption>
      </figure>
      <div className="card-content">
        <div className="card-meta">
          <p className="eyebrow">{t('label')}</p>
          {comingSoon && <span className="badge">{ui('comingSoon')}</span>}
        </div>
        <h3>{t('name')}</h3>
        <p className="muted">{t('card')}</p>
        <ul className="card-facts" aria-label={ui('details')}>
          <li><UsersRound aria-hidden="true" size={17} /> {ui('guests', { count: catalog?.capacity ?? property.capacity })}</li>
          <li><FeatureIcon aria-hidden="true" size={17} /> {t('feature')}</li>
        </ul>
        <div className="card-bottom">
          <div>
            <p className="price-label">{ui(catalog ? 'livePrice' : 'samplePrice')}</p>
            <Price amount={catalog ? catalog.baseCents / 100 : property.pricing.basePrice} unit={catalog?.unit ?? property.pricing.unit} />
          </div>
          <Link className="button button-outline card-cta" href={property.route} aria-label={`${ui('seeDetails')} · ${t('name')}`}>
            {ui('seeDetails')}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage({ params }: LocaleParams) {
  const locale = pageLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations('Home');
  const cards = await Promise.all(Object.values(properties).map(async (property) => ({
    property, catalog: await getCatalog(property.slug),
  })));
  const hasLiveBooking = bookingReady() && cards.some(({ catalog }) => catalog?.status === 'active');

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-image" aria-hidden="true">
          <ScenicImage image="hero" alt="" sizes="100vw" priority />
        </div>
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow hero-eyebrow">{t('category')}</p>
          <h1 id="hero-title">{t('title')}<br /><em>{t('titleAccent')}</em></h1>
          <p className="hero-lead">{t('lead')}</p>
          <a className="button button-gold" href="#kohteet">{t('explore')}</a>
        </div>
        <ChevronDown aria-hidden="true" className="hero-marker" size={21} strokeWidth={1.25} />
      </section>

      <section className="section-block container-wide" id="kohteet" aria-labelledby="properties-title">
        <Reveal className="section-intro">
          <p className="eyebrow">{t('companyIntro')}</p>
          <h2 id="properties-title">{t('destinations')}</h2>
          <p className="muted">{t('intro')}</p>
        </Reveal>
        <div className="property-grid">
          {cards.map(({ property, catalog }) => (
            <Reveal key={property.route}>
              <PropertyCard property={property} catalog={catalog} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="booking-steps section-block" aria-labelledby="process-title">
        <div className="container-wide">
          <Reveal className="section-intro">
            <p className="eyebrow">{t('processLabel')}</p>
            <h2 id="process-title">{t('processTitle')}</h2>
          </Reveal>
          <ol className="steps-grid">
            {steps.map(([title, text, Icon]) => (
              <li key={title}>
                <Reveal>
                  <span className="step-icon"><Icon aria-hidden="true" strokeWidth={1.5} size={23} /></span>
                  <h3>{t(title)}</h3>
                  <p className="muted">{t(text)}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          {!hasLiveBooking && <p className="process-note">{t('processNote')}</p>}
        </div>
      </section>

      <section className="contact-strip" aria-labelledby="contact-title">
        <Reveal className="container-wide contact-strip-inner">
          <div>
            <p className="eyebrow">{t('contactLabel')}</p>
            <h2 id="contact-title">{t('contactTitle')}</h2>
            <p className="muted">{t('contactText')}</p>
          </div>
          <Link className="button button-gold" href="/contact">{t('contactButton')}</Link>
        </Reveal>
      </section>
    </>
  );
}
