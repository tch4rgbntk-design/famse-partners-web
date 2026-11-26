import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { site } from '@/content/site';
import { Brand } from './brand';

export function Footer() {
  const t = useTranslations('Site');

  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-main">
          <div>
            <Link className="brand-link" href="/" aria-label={`${t('company')} · ${t('home')}`}>
              <Brand />
            </Link>
            <p className="footer-line">{t('footerLine')}</p>
          </div>
          <nav className="footer-nav" aria-label={t('footerNavigation')}>
            <div>
              <p className="eyebrow">{t('properties')}</p>
              <Link href="/motorhome">{t('motorhome')}</Link>
              <Link href="/cabin">{t('cabin')}</Link>
            </div>
            <div>
              <p className="eyebrow">{t('information')}</p>
              <Link href="/contact">{t('contact')}</Link>
              <Link href="/rental-terms">{t('terms')}</Link>
              <Link href="/privacy">{t('privacy')}</Link>
            </div>
          </nav>
          <div className="footer-contact">
            <p className="eyebrow">{t('contact')}</p>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {t('company')}</span>
          <span>{t('businessId')}</span>
        </div>
      </div>
    </footer>
  );
}
