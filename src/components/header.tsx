'use client';

import { Globe2, Menu, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Brand } from './brand';

const navLinks = [
  ['motorhome', '/motorhome'],
  ['cabin', '/cabin'],
  ['contact', '/contact'],
] as const;

export function Header() {
  const pathname = usePathname();
  return <HeaderNavigation key={pathname} pathname={pathname} />;
}

function HeaderNavigation({ pathname }: { pathname: ReturnType<typeof usePathname> }) {
  const t = useTranslations('Site');
  const locale = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header
      className={`site-header ${pathname === '/' ? 'site-header-home' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="container-wide header-inner">
        <Link className="brand-link" href="/" aria-label={`${t('company')} · ${t('home')}`}>
          <Brand />
        </Link>
        <button
          type="button"
          className="icon-button menu-toggle"
          ref={menuButton}
          aria-label={t(menuOpen ? 'menuClose' : 'menuOpen')}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        </button>
        <nav
          className={`site-nav ${menuOpen ? 'is-open' : ''}`}
          id="site-navigation"
          aria-label={t('navigation')}
        >
          {navLinks.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {t(label)}
            </Link>
          ))}
          <div className="language-options" role="group" aria-label={t('languages')}>
            <Globe2 aria-hidden="true" size={16} strokeWidth={1.5} />
            {routing.locales.map((language) => (
              <Link
                key={language}
                href={pathname}
                locale={language}
                hrefLang={language}
                aria-current={language === locale ? 'true' : undefined}
                aria-label={t(language === 'fi' ? 'languageFi' : 'languageEn')}
                onClick={() => setMenuOpen(false)}
              >
                <span lang={language}>{language.toUpperCase()}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
