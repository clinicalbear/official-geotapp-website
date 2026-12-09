import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { absoluteLocalizedUrl, buildBreadcrumbJsonLd } from '@/lib/risorse/gps-lavoratori-ue/jsonLd';
import { getContestazioniCopy } from '@/content/contestazioni';
import { V8Css } from '@/components/v8/V8Js';
import { AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { TocSpy } from '@/components/v8/azienda/Interactive';
import { az } from '@/lib/v8/azienda';
import DemoReportBanner from '@/components/DemoReportBanner';
import { DEMO_REPORT_DISPONIBILE } from '@/lib/demo-report';
import { JsonLd } from '@/components/seo/JsonLd';
import { applyRegionalMeta } from '@/content/regional-pages';
import { srcsetV8 } from '@/lib/v8/srcset';

/**
 * "Quando qualcuno contesta il lavoro: cosa cambia con GeoTapp": la stessa contestazione vista da
 * tre parti (azienda, chi lavora, committente), cosa GeoTapp non fa, domande frequenti. E' una pagina
 * sul PROBLEMA; per le funzioni una a una c'e' /features. Contenuto per lingua in
 * src/content/contestazioni/{locale}.ts, scritto nativamente, non tradotto.
 *
 * Il report di esempio da scaricare e verificare (`sample` in ogni lingua) compare solo quando
 * DEMO_REPORT_DISPONIBILE e' true: vedi DemoReportBanner.tsx per il perche'.
 *
 * Vestita come le altre risorse (.lp-risorsa-strumento, .ph, .art .body, stile in l-mockup.css).
 */

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

const CANONICAL = '/contestazioni/';
/** Data di pubblicazione/ultimo aggiornamento del contenuto (ISO), unica per tutte le lingue. */
const DATE_MODIFIED = '2026-10-27';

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
  const copy = await getContestazioniCopy(locale);
  if (!copy) return {};
  return {
    title: { absolute: copy.metaTitle },
    description: copy.metaDesc,
    alternates: buildLocaleAlternates(locale, CANONICAL),
    openGraph: {
      url: buildCanonicalUrl(locale, CANONICAL),
      type: 'article',
      title: copy.metaTitle,
      description: copy.metaDesc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: copy.h1 }],
    },
  };
}

export default async function ContestazioniPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = await getContestazioniCopy(locale);
  if (!copy) notFound();
  const resolvedLocale = safeLocale(locale);
  const d = getDictionary(resolvedLocale);

  const pageUrl = absoluteLocalizedUrl(CANONICAL, resolvedLocale);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'GeoTapp', item: `https://geotapp.com/${resolvedLocale}/` },
    { name: copy.h1, item: pageUrl },
  ]);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: copy.h1,
    description: copy.metaDesc,
    inLanguage: resolvedLocale,
    dateModified: DATE_MODIFIED,
    datePublished: DATE_MODIFIED,
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    author: { '@id': 'https://geotapp.com/#organization' },
    publisher: { '@id': 'https://geotapp.com/#organization' },
  };

  const loc = resolvedLocale;
  const toc: [string, string][] = [
    ...copy.scenes.map((sc, i) => [`s${i + 1}`, sc.heading] as [string, string]),
    ['limiti', copy.limits.heading],
    ['faq', copy.faq.title],
    ['avanti', copy.next.heading],
  ];
  if (DEMO_REPORT_DISPONIBILE) toc.splice(copy.scenes.length, 0, ['campione', copy.sample.heading]);

  return (
    <PageAz>
      <V8Css href="pagine-azienda.css" />
      <V8Css href="next-azienda.css" />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={articleJsonLd} />
      <TocSpy />

      <section className="az-top"><div className="wrap">
        <Folio locale={loc} name={az(loc, 'tools')} n={8} first />
        <div className="az-head az-head--split"><div>
          <span className="az-occ" data-rv="">{copy.kicker}</span>
          <h1 className="az-h1" data-rv="">{copy.h1}</h1></div>
        <div className="az-head__r"><p className="az-sum" data-rv="">{copy.lede}</p><p className="az-small" style={{ marginTop: 14 }}>{copy.updatedLabel}</p></div></div>
      </div></section>
      <div className="wrap az-fighold"><figure className="az-fig" data-reveal-photo="" style={{ marginBottom: 'clamp(28px,5vh,48px)' }}>
        <div className="ph" style={{ aspectRatio: '21/9' }}><img src="/v8/shared/img/08-foto-raccordo.webp" {...srcsetV8('/v8/shared/img/08-foto-raccordo.webp')} alt={az(loc, 'altRaccordo')} width={1920} height={1280} style={{ objectPosition: '50% 45%' }} /></div>
      </figure></div>

      <div className="wrap az-doc">
        <aside className="az-toc rd-toc" aria-label={az(loc, 'onThisPage')}><div className="az-toc__in">
          <p className="az-toc__h">{az(loc, 'onThisPage')}</p>
          <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`} data-t={id}>{label}</a></li>)}</ol>
        </div></aside>
        <article className="az-txt">
          <details className="az-tocm"><summary>{az(loc, 'pageIndex')}</summary>
            <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
          </details>

          {copy.scenes.map((scene, i) => (
            <Fragment key={i}>
              <h2 id={`s${i + 1}`}>{scene.heading}</h2>
              <p className="az-scn">{scene.scene}</p>
              <h3>{scene.haveTitle}</h3>
              <ul>{scene.have.map((item, j) => <li key={j}>{item}</li>)}</ul>
              <h3>{scene.changeTitle}</h3>
              <ul>{scene.change.map((item, j) => <li key={j}>{item}</li>)}</ul>
              {scene.extra && (
                <>
                  <h3>{scene.extra.title}</h3>
                  {scene.extra.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
                </>
              )}
            </Fragment>
          ))}

          {/* ── il report di esempio, da provare ── */}
          {DEMO_REPORT_DISPONIBILE && (
            <>
              <h2 id="campione">{copy.sample.heading}</h2>
              {copy.sample.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              <div style={{ marginTop: 18 }}><DemoReportBanner /></div>
            </>
          )}

          {/* ── cosa non fa ── */}
          <h2 id="limiti">{copy.limits.heading}</h2>
          <ul>{copy.limits.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
          <p>{copy.limits.formula}</p>

          {/* ── domande: si aprono con un tocco; lo schema FAQPage resta quello di sempre ── */}
          <h2 id="faq">{copy.faq.title}</h2>
          <div className="az-faq">
            {copy.faq.items.map((it, i) => (
              <details key={i}><summary>{it.q}</summary><p>{it.a}</p></details>
            ))}
          </div>
          <JsonLd data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: copy.faq.items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
          }} />

          {/* ── per andare avanti: funzioni, prezzi e, solo qui in fondo, la prova ── */}
          <h2 id="avanti">{copy.next.heading}</h2>
          <p>{copy.next.paragraph}</p>
          <ul>
            <li><Link href={localizePath('/features', loc)}>{copy.next.featuresLabel}</Link></li>
            <li><Link href={localizePath('/pricing', loc)}>{copy.next.pricingLabel}</Link></li>
          </ul>
          <p>
            <strong>{d.landing.trial_cta_headline}</strong> {d.landing.sticky_cta_subtitle}.{' '}
            <Link href={localizePath('/trial', loc)}>{d.navbar.cta} →</Link>
          </p>
          <p className="az-small" style={{ marginTop: 26 }}>{copy.disclaimer}</p>
        </article>
      </div>

      <AzClosing locale={loc} />
    </PageAz>
  );
}


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
