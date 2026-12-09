import type { Metadata } from 'next';
import Link from 'next/link';
import LinkGeneratore from '@/components/risorse/LinkGeneratore';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getPaesiSeverita, localizePaesiSeverita } from '@/lib/risorse/gps-lavoratori-ue/derive';
import CalcolatoreSanzioniClient from '@/components/risorse/CalcolatoreSanzioniClient';
import PannelloStrumento from '@/components/risorse/PannelloStrumento';
import RisorsaAttribuzione from '@/components/risorse/RisorsaAttribuzione';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { ResPage, ResTop, ResSec, ResBtn } from '@/components/risorse/v8/ResKit';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock, regionalCountryBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';

/**
 * Tool "Calcolatore sanzioni GPS": scegli un Paese, vedi la sanzione massima reale
 * e gli adempimenti che ti espongono. Riusa i 39 dossier verificati (derive.ts).
 * Route: /[locale]/risorse/sanzioni-gps/ (slug localizzato via slug-map).
 *
 * Vestito "direzione L" (docs/redesign-sito-2026-07/esplorazione/risorsa-strumento.html),
 * slug .lp-risorsa-strumento: testata scura .ph, calcolatore in .sec, FAQ in .fq
 * (via RisorsaFaq, invariato), attribuzione in .sec, chiusura fotografica .end.
 * Testi tutti dal dizionario reale (sanzioniGps + risorseGps), nessuno inventato.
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
  const dict = getDictionary(safeLocale(locale)).sanzioniGps;
  return {
    title: { absolute: dict.metaTitle },
    description: dict.metaDesc,
    alternates: buildLocaleAlternates(locale, '/risorse/sanzioni-gps/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/risorse/sanzioni-gps/'),
      type: 'website',
      title: dict.metaTitle,
      description: dict.metaDesc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: dict.metaTitle }],
    },
  };
}

export default async function CalcolatoreSanzioniPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = safeLocale(locale);
  const d = getDictionary(resolvedLocale);
  const dict = d.sanzioniGps;
  const shared = d.risorseGps;

  const sev = getPaesiSeverita();
  const paesi = localizePaesiSeverita(sev, resolvedLocale);
  const hrefPerIso: Record<string, string> = {};
  for (const p of sev) {
    hrefPerIso[p.codiceISO] = localizePath(
      `/risorse/gps-lavoratori-ue/${p.slugCanonico}/`,
      resolvedLocale,
    );
  }

  const labels = {
    scegliPaese: shared.scegliPaese,
    sanzioneMax: dict.sanzioneMax,
    casoCitato: dict.casoCitato,
    fonte: dict.fonte,
    adempimentiTitolo: dict.adempimentiTitolo,
    obbligatorio: dict.obbligatorio,
    condizionale: dict.condizionale,
    ceLHai: dict.ceLHai,
    espostoUno: dict.espostoUno,
    espostoMulti: dict.espostoMulti,
    inRegola: dict.inRegola,
    vediScheda: dict.vediScheda,
    disclaimer: shared.disclaimer,
    tipoCasoGps: shared.sanzioneTipoCasoGps,
    tipoCasoAffine: shared.sanzioneTipoCasoAffine,
    tipoMassimale: shared.sanzioneTipoMassimale,
  };

  const pageUrl = `https://geotapp.com${localizePath('/risorse/sanzioni-gps/', resolvedLocale)}`;

  return (
    <ResPage locale={resolvedLocale}>
      <ResTop
        locale={resolvedLocale}
        n={8}
        title={dict.h1}
        sum={dict.intro}
        acts={<ResBtn href="#calcolatore">{shared.scegliPaese}</ResBtn>}
      />
      {/* il calcolatore vero: intatto, solo rivestito */}
      <ResSec>
        <PannelloStrumento tool="sanzioni-gps" locale={resolvedLocale} variant="v8" />
        <div className="rs-tool">
          <div className="rs-card" id="calcolatore">
            <CalcolatoreSanzioniClient paesi={paesi} labels={labels} hrefPerIso={hrefPerIso} />
          </div>
        </div>
        <LinkGeneratore locale={locale} className="rs-note" />
      </ResSec>
      <RisorsaFaq title={dict.faq.title} items={dict.faq.items} />
      <ResSec>
        <RisorsaAttribuzione
          variant="v8"
          pageUrl={pageUrl}
          pageTitle={d.risorseHub.cards.sanzioni.title}
          contactHref={localizePath('/contact', resolvedLocale)}
          labels={d.attribuzione}
          anno={2026}
        />
      </ResSec>
      <RegionalNote variant="v8" block={isRegionLocale(resolvedLocale) ? regionalToolBlock('penalties', resolvedLocale) : null} />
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
