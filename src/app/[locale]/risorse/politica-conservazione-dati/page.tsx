import type { Metadata } from 'next';
import Link from 'next/link';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { getPaesiAutorita } from '@/lib/risorse/gps-lavoratori-ue/derive';
import { absoluteLocalizedUrl, buildBreadcrumbJsonLd } from '@/lib/risorse/gps-lavoratori-ue/jsonLd';
import { getConservazione } from '@/lib/risorse/conservazione-dati-rh';
import ConservazioneClient from '@/components/risorse/ConservazioneClient';
import PannelloStrumento from '@/components/risorse/PannelloStrumento';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import LicenzaContenuto from '@/components/LicenzaContenuto';
import { ResPage, ResTop, ResSec, ResBtn } from '@/components/risorse/v8/ResKit';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock, regionalCountryBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';

/**
 * Generatore "Politica di conservazione dei dati RH".
 * Route: /[locale]/risorse/politica-conservazione-dati/ (slug localizzato via slug-map).
 * Tutto client-side: i dati e il logo non lasciano il browser.
 *
 * Vestito "direzione L" (docs/redesign-sito-2026-07/esplorazione/risorsa-strumento.html),
 * slug .lp-risorsa-strumento: la logica di ConservazioneClient resta intatta, cambia
 * solo la cornice (testata scura .ph, form scuro in .sec, FAQ, licenza).
 */

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

function safeLocale(locale: string): AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
}

const CANONICAL = '/risorse/politica-conservazione-dati/';

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const c = getConservazione(locale);
  return {
    title: { absolute: `${c.heading} - GeoTapp` },
    description: c.intro.slice(0, 155),
    alternates: buildLocaleAlternates(locale, CANONICAL),
    openGraph: {
      url: buildCanonicalUrl(locale, CANONICAL),
      type: 'website',
      title: `${c.heading} - GeoTapp`,
      description: c.intro.slice(0, 155),
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: c.heading }],
    },
  };
}

export default async function ConservazionePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const rl = safeLocale(locale);
  const c = getConservazione(rl);
  const fullDict = getDictionary(rl);
  const paesi = getPaesiAutorita(rl).map((p) => ({
    id: p.codiceISO,
    nome: p.nomi?.[rl] ?? p.nome,
  }));

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'GeoTapp', item: `https://geotapp.com/${rl}/` },
    { name: c.heading, item: absoluteLocalizedUrl(CANONICAL, rl) },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ResPage locale={rl}>
        <ResTop
          locale={rl}
          n={7}
          title={c.heading}
          sum={c.intro}
          acts={<ResBtn href="#tool">{c.genera}</ResBtn>}
        />
        {/* strumento: logica intatta, solo rivestito */}
        <ResSec>
          <PannelloStrumento tool="conservazione" locale={rl} variant="v8" />
          <div className="rs-tool">
            <div className="rs-card" id="tool">
              <ConservazioneClient locale={rl} contenuto={c} paesi={paesi} />
            </div>
          </div>
        </ResSec>
        <RisorsaFaq title={c.faq.title} items={c.faq.items} />
        <LicenzaContenuto locale={rl} variant="v8" />
        <RegionalNote variant="v8" block={isRegionLocale(rl) ? regionalToolBlock('retention', rl) : null} />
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
