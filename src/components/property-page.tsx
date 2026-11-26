import { CalendarDays, Caravan, Check, MapPin, UsersRound } from 'lucide-react';
import { getFormatter, getLocale, getNow, getTranslations } from 'next-intl/server';
import { bookingReady, getCatalog } from '@/booking/database';
import { todayInHelsinki, toDate } from '@/booking/dates';
import { Link } from '@/i18n/navigation';
import type { PublicProperty } from '@/content/site';
import { BookingSection } from './booking-section';
import { Gallery } from './gallery';
import { Price } from './price';
import { Reveal } from './reveal';
import { ScenicImage } from './scenic-image';

const equipment = ['item1', 'item2', 'item3', 'item4', 'item5', 'item6'] as const;

export async function PropertyPage({ property }: { property: PublicProperty }) {
  const [t, ui, calendar, photos, now, catalog, format, locale] = await Promise.all([
    getTranslations(property.content),
    getTranslations('Property'),
    getTranslations('Calendar'),
    getTranslations('Images'),
    getNow(),
    getCatalog(property.slug),
    getFormatter(),
    getLocale(),
  ]);
  const { pricing, status } = property;
  const unit = catalog?.unit ?? pricing.unit;
  const isCabin = unit === 'night';
  const comingSoon = catalog ? catalog.status === 'coming_soon' : status === 'coming-soon';
  const FeatureIcon = isCabin ? MapPin : Caravan;
  const unitCount = isCabin ? 'nights' : 'units';
  const cover = property.gallery[0];
  const basePrice = catalog ? catalog.baseCents / 100 : pricing.basePrice;
  const priceLabel = ui(catalog ? 'livePrice' : 'samplePrice');
  const seasons = catalog?.seasons.map((season) => ({
    name: locale === 'fi' ? season.nameFi : season.nameEn,
    date: format.dateTimeRange(toDate(season.startsOn), new Date(toDate(season.endsOn).getTime() - 86400000),
      { dateStyle: 'short', timeZone: 'UTC' }),
    price: season.cents / 100,
    minimum: season.minimum,
  })) ?? [{ name: ui(pricing.season.name), date: '', price: pricing.season.price, minimum: pricing.season.minimum }];
  const extras = catalog?.extras.map((extra) => ({
    name: locale === 'fi' ? extra.nameFi : extra.nameEn,
    key: extra.code,
    price: extra.cents / 100,
    unit: extra.charge === 'per_unit' ? unit : extra.charge === 'per_booking' ? 'perBooking' as const : 'perPerson' as const,
  })) ?? pricing.extras.map((extra) => ({ ...extra, key: extra.name, name: ui(extra.name) }));

  return (
    <>
      <section className="property-hero container-wide" aria-labelledby="property-title">
        <div className="property-hero-content">
          <div className="property-hero-labels">
            <p className="eyebrow">{t('label')}</p>
            {comingSoon && <span className="badge">{ui('comingSoon')}</span>}
          </div>
          <h1 id="property-title">{t('name')}</h1>
          <p className="property-tagline">{t('tagline')}</p>
          <ul className="property-facts">
            <li><UsersRound aria-hidden="true" size={20} /> {ui('guests', { count: catalog?.capacity ?? property.capacity })}</li>
            <li><FeatureIcon aria-hidden="true" size={20} /> {t('feature')}</li>
          </ul>
          <div className="property-hero-bottom">
            <a className="button button-gold" href="#availability">
              <CalendarDays size={18} aria-hidden="true" />{ui('seeCalendar')}
            </a>
            <div>
              <p className="price-label">{priceLabel}</p>
              <Price amount={basePrice} unit={unit} />
            </div>
          </div>
        </div>
        <figure className="property-hero-photo">
          <ScenicImage image={cover} alt={photos(cover)} sizes="(min-width: 1280px) 650px, (min-width: 900px) 55vw, 92vw" priority />
          <figcaption className="photo-caption">{ui('illustration')}</figcaption>
        </figure>
      </section>

      <div className="container-wide">
        <section className="property-section property-overview" aria-labelledby="overview-title">
          <Reveal>
            <p className="eyebrow">{ui('details')}</p>
            <h2 id="overview-title">{t('overview')}</h2>
          </Reveal>
          <p className="muted">{t('description')}</p>
        </section>

        <section className="property-section" aria-labelledby="gallery-title">
          <h2 id="gallery-title">{ui('gallery')}</h2>
          <Gallery items={property.gallery} />
        </section>

        <section className="property-section" aria-labelledby="equipment-title">
          <Reveal className="section-summary">
            <h2 id="equipment-title">{ui('equipment')}</h2>
            <p className="muted">{t('equipmentNote')}</p>
          </Reveal>
          <ul className="equipment-grid">
            {equipment.map((key) => (
              <li key={key}><Check size={18} aria-hidden="true" />{t(key)}</li>
            ))}
          </ul>
        </section>

        <section className="property-section" aria-labelledby="pricing-title">
          <Reveal className="section-summary">
            <h2 id="pricing-title">{ui('pricing')}</h2>
            <p className="muted">{catalog
              ? ui('livePricing', { rate: format.number(catalog.vatRate) })
              : ui('samplePricing')}</p>
          </Reveal>
          <div className="pricing-grid">
            <dl className="price-panel">
              <div><dt>{ui('basePrice')}</dt><dd><Price amount={basePrice} unit={unit} /></dd></div>
              <div><dt>{ui('minStay')}</dt><dd>{ui(unitCount, { count: catalog?.minimum ?? pricing.minimum })}</dd></div>
              <div><dt>{ui(isCabin ? 'checkIn' : 'pickup')}</dt><dd>{catalog?.pickupTime ?? pricing.startsAt}</dd></div>
              <div><dt>{ui(isCabin ? 'checkOut' : 'return')}</dt><dd>{catalog?.returnTime ?? pricing.endsAt}</dd></div>
            </dl>
            <div className="price-panel">
              <h3>{ui(catalog ? 'seasons' : 'sampleSeason')}</h3>
              {seasons.length ? seasons.map((season) => (
                <dl key={season.date || season.name}>
                  <div><dt>{season.name} {season.date && <small>{season.date}</small>}</dt><dd><Price amount={season.price} unit={unit} /></dd></div>
                  <div><dt>{ui('minStay')}</dt><dd>{ui(unitCount, { count: season.minimum })}</dd></div>
                </dl>
              )) : <p className="muted">{ui('noSeasons')}</p>}
            </div>
            <div className="price-panel">
              <h3>{ui('extras')}</h3>
              {extras.length ? <dl>
                {extras.map((extra) => (
                  <div key={extra.key}><dt>{extra.name}</dt><dd><Price amount={extra.price} unit={extra.unit} /></dd></div>
                ))}
              </dl> : <p className="muted">{ui('noExtras')}</p>}
            </div>
          </div>
        </section>

        <section className="property-section terms-summary" aria-labelledby="terms-title">
          <div className="section-summary">
            <h2 id="terms-title">{ui('terms')}</h2>
            <p className="muted">{t('termsText')}</p>
          </div>
          <Link className="button button-outline" href="/rental-terms">{ui('termsLink')}</Link>
        </section>

        <section className="property-section" id="availability" aria-labelledby="calendar-title">
          <div className="section-summary">
            <h2 id="calendar-title">{calendar('heading')}</h2>
            <p className="muted">{calendar(comingSoon ? 'cabinNote' : catalog ? 'liveNote' : 'note')}</p>
          </div>
          <BookingSection catalog={catalog} canBook={bookingReady()} comingSoon={comingSoon}
            today={todayInHelsinki(now)} exampleOffset={property.calendarOffset} />
        </section>
      </div>
    </>
  );
}
