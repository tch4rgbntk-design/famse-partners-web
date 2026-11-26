import { getTranslations } from 'next-intl/server';
import { site } from '@/content/site';

const sections = [
  ['section1', 'text1'],
  ['section2', 'text2'],
  ['section3', 'text3'],
  ['section4', 'text4'],
] as const;

export async function LegalPage({ namespace }: { namespace: 'RentalTerms' | 'Privacy' }) {
  const t = await getTranslations(namespace);
  const ui = await getTranslations('Site');

  return (
    <article className="container-narrow simple-page legal-page">
      <header className="simple-heading">
        <p className="eyebrow">{ui('company')}</p>
        <h1>{t('title')}</h1>
        <p className="badge">{t('draft')}</p>
        <p className="muted">{t('lead')}</p>
      </header>
      {sections.map(([heading, content]) => (
        <section key={heading}>
          <h2>{t(heading)}</h2>
          <p className="muted">{t(content)}</p>
        </section>
      ))}
      <a className="inline-link" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
    </article>
  );
}
