import type { Metadata } from 'next';
import Link from 'next/link';
import LinkGeneratore from '@/components/risorse/LinkGeneratore';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getPaesiSeverita, localizePaesiSeverita } from '@/lib/risorse/gps-lavoratori-ue/derive';
import IndiceSorveglianzaClient, {
  type IndiceRow,
} from '@/components/risorse/IndiceSorveglianzaClient';
import RisorsaAttribuzione from '@/components/risorse/RisorsaAttribuzione';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { ResPage, ResTop, ResSec } from '@/components/risorse/v8/ResKit';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock, regionalCountryBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';

/**
 * Tool "Indice della sorveglianza sul lavoro in Europa": classifica dei 39 Paesi
 * per severità del quadro su monitoraggio dei lavoratori. Derivato dai dossier
 * verificati (derive.ts). Route: /[locale]/risorse/indice-sorveglianza/.
 *
 * Vestito "direzione L" (docs/redesign-sito-2026-07/esplorazione/risorsa-strumento.html),
 * slug .lp-risorsa-strumento: la logica di ordinamento della classifica
 * (IndiceSorveglianzaClient) resta intatta, cambia solo la cornice attorno.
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
  const dict = getDictionary(safeLocale(locale)).indiceSorveglianza;
  return {
    title: { absolute: dict.metaTitle },
    description: dict.metaDesc,
    alternates: buildLocaleAlternates(locale, '/risorse/indice-sorveglianza/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/risorse/indice-sorveglianza/'),
      type: 'website',
      title: dict.metaTitle,
      description: dict.metaDesc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: dict.metaTitle }],
    },
  };
}

export default async function IndiceSorveglianzaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = safeLocale(locale);
  const d = getDictionary(resolvedLocale);
  const dict = d.indiceSorveglianza;

  const sev = getPaesiSeverita();
  const loc = localizePaesiSeverita(sev, resolvedLocale);
  // La colonna "Sanzione massima" mostrava la cifra nuda per tutte e 39 le righe:
  // 29 su 39 sono un importo che NON viene da un caso GPS. Qui la cifra si porta
  // dietro la sua qualifica (05/08/2026).
  const qualifica = (tipo: (typeof loc)[number]['sanzioneTipo']) =>
    tipo === 'caso-gps'
      ? d.risorseGps.sanzioneTipoCasoGps
      : tipo === 'caso-affine'
        ? d.risorseGps.sanzioneTipoCasoAffine
        : d.risorseGps.sanzioneTipoMassimale;
  const rows: IndiceRow[] = loc.map((p) => ({
    codiceISO: p.codiceISO,
    nome: p.nome,
    bandiera: p.bandiera,
    severita: p.severita,
    numObblighi: p.obbligatori.length,
    totaleAdempimenti: p.totaleAdempimenti,
    sanzioneImporto: p.sanzioneImporto,
    sanzioneQualifica: qualifica(p.sanzioneTipo),
    sanzioneVal: p.sanzioneVal,
    href: localizePath(`/risorse/gps-lavoratori-ue/${p.slugCanonico}/`, resolvedLocale),
  }));

  const labels = {
    colPaese: dict.colPaese,
    colIndice: dict.colIndice,
    colObblighi: dict.colObblighi,
    colSanzione: dict.colSanzione,
    scheda: dict.scheda,
  };

  return (
    <ResPage locale={resolvedLocale}>
      <ResTop locale={resolvedLocale} n={10} title={dict.h1} sum={dict.intro} />
      {/* classifica: logica di ordinamento intatta, solo rivestita */}
      <ResSec id="classifica">
        <IndiceSorveglianzaClient rows={rows} labels={labels} />
        <div className="ix-met">
          <h3>{dict.metodologiaTitolo}</h3>
          <p>{dict.metodologia}</p>
        </div>
        <LinkGeneratore locale={locale} className="rs-note" />
      </ResSec>
      <RisorsaFaq title={dict.faq.title} items={dict.faq.items} />
      <ResSec>
        <RisorsaAttribuzione
          variant="v8"
          pageUrl={`https://geotapp.com${localizePath('/risorse/indice-sorveglianza/', resolvedLocale)}`}
          pageTitle={d.risorseHub.cards.indice.title}
          contactHref={localizePath('/contact', resolvedLocale)}
          labels={d.attribuzione}
          anno={2026}
        />
      </ResSec>
      <RegionalNote variant="v8" block={isRegionLocale(resolvedLocale) ? regionalToolBlock('surveillance-index', resolvedLocale) : null} />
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
