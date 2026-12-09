import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from 'next/link';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getDossierCopy } from '@/content/dossier-conformita';
import RisorsaAttribuzione from '@/components/risorse/RisorsaAttribuzione';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { ResPage, ResTop, ResLong } from '@/components/risorse/v8/ResKit';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock, regionalCountryBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';

/**
 * Dossier di conformità GeoTapp ("prova del lavoro, non sorveglianza").
 * Contenuto lungo per-locale in src/content/dossier-conformita/{locale}.ts
 * (fallback su 'it'). Route: /[locale]/risorse/dossier-conformita/.
 *
 * Vestito "direzione L", slug .lp-risorsa-strumento: testata (.ph) + corpo
 * lungo con la tipografia da articolo già pronta in l-mockup.css (.art .body),
 * dato che questa pagina è un dossier testuale e non un tool interattivo.
 */

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

function safeLocale(locale: string): AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
}

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = await getDossierCopy(safeLocale(locale));
  return {
    title: { absolute: copy.metaTitle },
    description: copy.metaDesc,
    alternates: buildLocaleAlternates(locale, '/risorse/dossier-conformita/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/risorse/dossier-conformita/'),
      type: 'website',
      title: copy.metaTitle,
      description: copy.metaDesc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: copy.metaTitle }],
    },
  };
}

export default async function DossierConformitaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = safeLocale(locale);
  const copy = await getDossierCopy(resolvedLocale);
  const d = getDictionary(resolvedLocale);

  const toc = [
    ...copy.sections.map((sec, i) => ({ id: `s${i + 1}`, label: sec.heading })),
    { id: 'fonti', label: copy.sourcesTitle },
  ];

  return (
    <ResPage locale={resolvedLocale}>
      <ResTop locale={resolvedLocale} n={4} occ={copy.badge} title={copy.h1} sum={copy.subtitle} />
      {/* corpo del dossier: testo lungo con indice laterale */}
      <ResLong locale={resolvedLocale} toc={toc} current="/risorse/dossier-conformita/">
        {copy.sections.map((section, i) => (
          <Fragment key={i}>
            <h2 id={`s${i + 1}`}><span className="n">{String(i + 1).padStart(2, '0')}</span>{section.heading}</h2>
            {section.paragraphs.map((p, j) => (
              <p key={j} className={i === 0 && j === 0 ? 'dc' : undefined}>{p}</p>
            ))}
          </Fragment>
        ))}

        <h2 id="fonti">{copy.sourcesTitle}</h2>
        <ul className="pl">
          {copy.sources.map((src, i) => (
            <li key={i}>{src}</li>
          ))}
        </ul>
        <p className="rs-note">{copy.lastUpdated}</p>

        <RisorsaAttribuzione
          variant="v8"
          pageUrl={`https://geotapp.com${localizePath('/risorse/dossier-conformita/', resolvedLocale)}`}
          pageTitle={copy.h1}
          contactHref={localizePath('/contact', resolvedLocale)}
          labels={d.attribuzione}
          anno={2026}
        />
      </ResLong>
      {copy.faq && <RisorsaFaq title={copy.faq.title} items={copy.faq.items} />}
      <RegionalNote variant="v8" block={isRegionLocale(resolvedLocale) ? regionalToolBlock('dossier', resolvedLocale) : null} />
    </ResPage>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
