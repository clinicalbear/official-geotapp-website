import type { Metadata } from 'next';
import Link from 'next/link';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import RoiCalculatorClient from '@/components/roi-calculator/RoiCalculatorClient';
import { v8DefaultVars } from '@/lib/v8/render';
import { V8Css } from '@/components/v8/V8Js';
import V8Hero, { V8Folio, ARROW } from '@/components/v8/prodotti/V8Hero';
import V8Closing from '@/components/v8/V8Closing';
import { qaMarks } from '@/components/v8/prodotti/qa-marks';
import UpdatedOnLine, { updatedIsoFor } from '@/components/seo/UpdatedOnLine';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalPageBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';
export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
  const dict = getDictionary(safeLocale);
  return {
    title: { absolute: dict.roi.meta_title },
    description: dict.roi.meta_desc,
    alternates: buildLocaleAlternates(locale, '/roi-calculator/'),
  };
}

export default async function RoiCalculatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ embed?: string; currency?: string }>;
}) {
  const { locale } = await params;
  const { embed, currency } = await searchParams;
  const safeLocale = (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
  const dict = getDictionary(safeLocale);
  const trialUrl = `/${safeLocale}/trial/`;
  const getLink = (path: string) => localizePath(path, safeLocale);

  // USD opt-in for US-facing visitors. ?currency=usd shows the calculator in
  // dollars (EUR base amounts auto-converted at 1.10x). Useful for FLSA blog
  // cluster to demo ROI in dollars without forking the calculator route.
  const safeCurrency: 'EUR' | 'USD' = currency?.toLowerCase() === 'usd' ? 'USD' : 'EUR';
  const isEmbed = embed === '1';

  // Contenuto SEO server-rendered (intro + FAQ): la pagina era un puro calcolatore
  // client, quindi "thin" per i crawler (ranking pos 14-88). Intro discorsiva +
  // FAQ con schema FAQPage danno contenuto crawlabile e copertura long-tail.
  // Nascosto in modalità embed (iframe nel blog).
  const roi = dict.roi as typeof dict.roi & {
    intro?: string; faq_title?: string;
    faq?: { q: string; a: string }[]; pricing_link?: string;
  };
  const faqSchema = roi.faq?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: roi.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }
    : null;

  // Modalità embed (iframe nel blog): resta esattamente il calcolatore nudo,
  // nel suo vestito chiaro originale, nessun chrome di pagina.
  if (isEmbed) {
    return (
      <RoiCalculatorClient
        dict={dict.roi}
        locale={safeLocale}
        trialUrl={trialUrl}
        embed
        currency={safeCurrency}
      />
    );
  }

  // Freschezza per AI/Google: data vera dell'ultimo commit su questa pagina
  // (vedi src/lib/seo/content-dates.ts), non la data di build.
  const pageKey = 'roi-calculator';
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: roi.hero_title,
    description: roi.hero_subtitle,
    url: `https://geotapp.com/${safeLocale}/roi-calculator/`,
    dateModified: updatedIsoFor(pageKey),
  };

  const issue = v8DefaultVars(safeLocale).issue;
  const [qm, am] = qaMarks(safeLocale);
  return (
    <>
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-prodotti.css" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <V8Hero kicker={dict.navbar.resources} issue={issue} title={roi.hero_title} sub={roi.hero_subtitle}>
        <a className="btn btn--terra" href="#calcolatore">{roi.cta_calcola}{ARROW}</a>
        <Link className="btn btn--line" href={getLink('/pricing')}>{dict.navbar.pricing}</Link>
      </V8Hero>

      <section className="sec pp-sec">
        <div className="wrap">
          <V8Folio issue={issue} label={roi.hero_title} />
          <div className="pp-roi">
            <RoiCalculatorClient
              dict={dict.roi}
              locale={safeLocale}
              trialUrl={trialUrl}
              embed={false}
              currency={safeCurrency}
            />
            {roi.intro && (
              <div className="pp-roi__side" data-rv>
                <p>{roi.intro}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {roi.faq?.length ? (
        <section className="sec pp-sec pp-sec--paper2">
          <div className="wrap">
            <V8Folio issue={issue} label={roi.faq_title} />
            <div className="qa">
              <div className="qa__head"><h2 className="h2" data-rv>{roi.faq_title}</h2></div>
              <div className="qa__list">
                {roi.faq.map((item, i) => (
                  <div className="qa__i" data-rv key={i}>
                    <h3 className="qa__q"><b>{qm}</b><span>{item.q}</span></h3>
                    <div className="qa__a"><b>{am}</b><p>{item.a}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}

      <RegionalNote variant="v8" block={isRegionLocale(safeLocale) ? regionalPageBlock('roi', safeLocale) : null} />
      <UpdatedOnLine pageKey={pageKey} locale={safeLocale} />
      <V8Closing
        title={<span dangerouslySetInnerHTML={{ __html: dict.home_sections.footer_cta.title }} />}
        text={dict.home_sections.footer_cta.subtitle}
        cta={dict.landing.hero_cta_primary}
        href={getLink('/trial')}
      />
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
