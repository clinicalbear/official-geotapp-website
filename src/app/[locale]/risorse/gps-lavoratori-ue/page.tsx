import type { Metadata } from 'next';
import Link from 'next/link';
import LinkGeneratore from '@/components/risorse/LinkGeneratore';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getAllStati } from '@/lib/risorse/gps-lavoratori-ue';
import {
  buildBreadcrumbItems,
  buildBreadcrumbJsonLd,
} from '@/lib/risorse/gps-lavoratori-ue/jsonLd';
import SelettorePaesiClient, {
  type PaeseSelettore,
} from '@/components/risorse/SelettorePaesiClient';
import EmbedCodeBox from '@/components/risorse/EmbedCodeBox';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { ResPage, ResTop, ResSec, ResBtn } from '@/components/risorse/v8/ResKit';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock, regionalCountryBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';

/**
 * Pagina-selettore (landing dello strumento) della risorsa "GPS sui lavoratori in UE".
 *
 * Route: /[locale]/risorse/gps-lavoratori-ue/ . Mostra la mappa cliccabile + un
 * <select> di fallback; ogni paese punta allo slug LOCALIZZATO della sua scheda.
 *
 * Vestito "direzione L" (docs/redesign-sito-2026-07/esplorazione/risorsa-paese.html),
 * slug .lp-risorsa-paese: la mappa e i dati per paese (SelettorePaesiClient,
 * EuropaMappa) restano intatti, cambia solo la cornice attorno.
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
  const dict = getDictionary(safeLocale(locale)).risorseGps;
  return {
    title: { absolute: dict.metaTitleSelettore },
    description: dict.metaDescSelettore,
    alternates: buildLocaleAlternates(locale, '/risorse/gps-lavoratori-ue/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/risorse/gps-lavoratori-ue/'),
      type: 'website',
      title: dict.metaTitleSelettore,
      description: dict.metaDescSelettore,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: dict.metaTitleSelettore }],
    },
  };
}

export default async function SelettorePaesiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = safeLocale(locale);
  const fullDict = getDictionary(resolvedLocale);
  const dict = fullDict.risorseGps;

  const countries: PaeseSelettore[] = getAllStati(resolvedLocale).map((s) => ({
    slugCanonico: s.slugCanonico,
    codiceISO: s.codiceISO,
    nome: s.nome,
    bandiera: s.bandiera,
    stato: s.stato,
    href: localizePath(
      `/risorse/gps-lavoratori-ue/${s.slugCanonico}/`,
      resolvedLocale,
    ),
  }));

  // Structured data: BreadcrumbList (Home -> Strumento).
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    buildBreadcrumbItems(resolvedLocale, dict.h1Selettore),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ResPage locale={resolvedLocale}>
        <ResTop
          locale={resolvedLocale}
          n={2}
          title={dict.h1Selettore}
          sum={dict.introSelettore}
          acts={<ResBtn href="#selettore">{dict.scegliPaese}</ResBtn>}
        />

        {/* mappa + selettore: intatti, solo rivestiti */}
        <ResSec id="selettore">
          <SelettorePaesiClient
            variant="v8"
            countries={countries}
            dict={dict}
            h1={dict.h1Selettore}
          />
        </ResSec>

        {/* regole comuni a tutta l'Europa: il GDPR si applica identico ovunque, le
            schede-paese sono cio' che ci sta sopra (art. 88 GDPR). */}
        <ResSec line id="regole-comuni">
          <div className="rs-sech">
            <h2 className="rs-h2">{dict.regoleComuni.titolo}</h2>
            <p>{dict.regoleComuni.intro}</p>
          </div>
          <ul className="eu-rules">
            {dict.regoleComuni.regole.map((regola) => (
              <li key={regola.titolo}>
                <strong>{regola.titolo}</strong>
                <p>{regola.testo}</p>
              </li>
            ))}
          </ul>
          <p className="rs-note" style={{ marginTop: 24 }}>{dict.regoleComuni.nota}</p>
        </ResSec>

        <ResSec>
          <EmbedCodeBox
            variant="v8"
            embedUrl={`https://geotapp.com/embed/${resolvedLocale}/gps-lavoratori-ue/`}
            pageUrl={`https://geotapp.com${localizePath('/risorse/gps-lavoratori-ue/', resolvedLocale)}`}
            pageTitle={dict.h1Selettore}
            labels={fullDict.embedStrumento}
          />
        </ResSec>

        <div className="wrap">
          <LinkGeneratore locale={locale} className="rs-note" />
        </div>
        <RisorsaFaq title={dict.faq.title} items={dict.faq.items} />
        <RegionalNote variant="v8" block={isRegionLocale(resolvedLocale) ? regionalToolBlock('hub', resolvedLocale) : null} />
      </ResPage>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
