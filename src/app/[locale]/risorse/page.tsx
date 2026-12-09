import type { Metadata } from 'next';
import Link from 'next/link';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { ResPage, ResTop, ResPhoto, ResSec, ResBtn } from '@/components/risorse/v8/ResKit';
import { ASSETS as LEAD_ASSETS, COPY as LEAD_COPY, baseLocale } from '@/content/lead-assets';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalToolBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';
/**
 * Hub "Risorse": vetrina di tutti gli strumenti/risorse gratuiti del sito
 * (GPS lavoratori UE, calcolatore ROI, sondaggio...). Pagina data-driven:
 * aggiungere una risorsa = aggiungere una voce a CARDS + la sua chiave nel
 * dizionario `risorseHub.cards`. Slug "risorse" già localizzato via slug-map
 * (en: resources, de: ressourcen, ...).
 *
 * Vestita nella direzione L (docs/redesign-sito-2026-07/esplorazione/risorse.html):
 * griglia ".res" a filo per le card, FAQ ".fq" con <details>. Il FAQPage
 * JSON-LD è ricostruito qui (non si usa <RisorsaFaq/> in questa pagina: quel
 * componente resta invariato perché è condiviso con le pagine figlie di
 * /risorse/, non ancora convertite).
 *
 * Route: /[locale]/risorse/ .
 */

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

function safeLocale(locale: string): AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
}

// Ordine e destinazioni delle card; testi (title/desc) dal dizionario per chiave.
const CARDS = [
  { key: 'gps', path: '/risorse/gps-lavoratori-ue/' },
  { key: 'gpsPresenze', path: '/risorse/gps-presenze-senza-tracciamento/' },
  { key: 'dossier', path: '/risorse/dossier-conformita/' },
  { key: 'autovalutazione', path: '/risorse/autovalutazione-dati-dipendenti/' },
  { key: 'generatore', path: '/risorse/generatore-informativa-gps/' },
  { key: 'conservazione', path: '/risorse/politica-conservazione-dati/' },
  { key: 'sanzioni', path: '/risorse/sanzioni-gps/' },
  { key: 'osservatorio', path: '/risorse/osservatorio/' },
  { key: 'indice', path: '/risorse/indice-sorveglianza/' },
  { key: 'roi', path: '/roi-calculator/' },
  { key: 'survey', path: '/survey/' },
] as const;

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(safeLocale(locale)).risorseHub;
  return {
    title: { absolute: dict.metaTitle },
    description: dict.metaDesc,
    alternates: buildLocaleAlternates(locale, '/risorse/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/risorse/'),
      type: 'website',
      title: dict.metaTitle,
      description: dict.metaDesc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: dict.metaTitle }],
    },
  };
}

export default async function RisorseHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = safeLocale(locale);
  const dict = getDictionary(resolvedLocale);
  const hub = dict.risorseHub;
  const getLink = (path: string) => localizePath(path, resolvedLocale);
  const lead = LEAD_COPY[baseLocale(resolvedLocale)];
  const isIt = resolvedLocale.split('-')[0] === 'it';

  const items = [
    ...CARDS.map(({ key, path }) => ({ href: getLink(path), title: hub.cards[key].title, desc: hub.cards[key].desc })),
    ...(['manuale', 'checklist'] as const).map((k) => ({ href: getLink(LEAD_ASSETS[k].path), title: lead[k].h1, desc: lead[k].subtitle })),
  ];

  return (
    <ResPage locale={resolvedLocale}>
      <ResTop
        locale={resolvedLocale}
        n={1}
        title={hub.h1}
        sum={<span style={{ whiteSpace: 'pre-line' }}>{hub.intro}</span>}
        acts={<>
          <ResBtn href={getLink('/trial')}>{dict.landing.hero_cta_primary}</ResBtn>
          <ResBtn href={getLink('/pricing')} line>{dict.navbar.pricing}</ResBtn>
        </>}
      />
      <ResPhoto
        src="/v8/risorse-img/hero-risorse.webp"
        alt={isIt ? 'Sulla scrivania la mappa europea delle regole sul GPS, la guida, la checklist e i dati, accanto a casco e guanti' : hub.h1}
      />
      <ResSec>
        <div className="rs-idx">
          {items.map((it, i) => (
            <Link key={it.href} className="rs-ix" href={it.href} data-rv>
              <span className="rs-ix__n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{it.title}</h3>
              <span className="rs-ix__go" aria-hidden="true">&rarr;</span>
              <p>{it.desc}</p>
            </Link>
          ))}
        </div>
      </ResSec>
      <RisorsaFaq title={hub.faq?.title ?? ''} items={hub.faq?.items ?? []} />
      <RegionalNote variant="v8" block={isRegionLocale(resolvedLocale) ? regionalToolBlock('resources-index', resolvedLocale) : null} />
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
