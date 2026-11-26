import { Building2, Mail } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { site } from '@/content/site';

export async function ContactPage() {
  const [t, ui] = await Promise.all([getTranslations('Contact'), getTranslations('Site')]);

  return (
    <div className="container-wide simple-page">
      <header className="simple-heading">
        <p className="eyebrow">{ui('company')}</p>
        <h1>{t('title')}</h1>
        <p className="muted">{t('lead')}</p>
      </header>
      <div className="contact-grid">
        <section className="surface-panel">
          <Mail className="panel-icon" size={25} strokeWidth={1.5} aria-hidden="true" />
          <h2>{t('emailLabel')}</h2>
          <a className="inline-link" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          <p className="muted">{t('emailText')}</p>
          <a className="button button-gold" href={`mailto:${site.contactEmail}`}>{t('send')}</a>
        </section>
        <section className="surface-panel">
          <Building2 className="panel-icon" size={25} strokeWidth={1.5} aria-hidden="true" />
          <h2>{t('businessLabel')}</h2>
          <p>{ui('company')}</p>
          <p className="muted">{ui('businessId')}</p>
        </section>
      </div>
    </div>
  );
}
