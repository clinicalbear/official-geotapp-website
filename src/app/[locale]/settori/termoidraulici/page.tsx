export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';
import { applyRegionalMeta } from '@/content/regional-pages';

import type { Metadata } from 'next';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { getTermoidrauliciContent } from '@/content/settori/termoidraulici';
import SettoreV8Page from '@/components/v8/settori/SettoreV8Page';
import type { V8Model } from '@/lib/v8/render';
import settoreModel from '@/content/v8/settori-termoidraulici.json';
import NovitaStrumenti from '@/components/NovitaStrumenti';
import BlogHighlights from '@/components/BlogHighlights';

const pathname = '/settori/termoidraulici';

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = (locale ?? DEFAULT_LOCALE) as AppLocale;
  const content = await getTermoidrauliciContent(resolvedLocale);

  return {
    title: { absolute: content.meta.title },
    description: content.meta.description,
    alternates: buildLocaleAlternates(resolvedLocale, pathname + '/'),
    openGraph: {
      url: buildCanonicalUrl(resolvedLocale, pathname + '/'),
      type: 'website',
      title: content.meta.title,
      description: content.meta.description,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: content.meta.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.meta.title,
      description: content.meta.description,
    },
  };
}

export default async function TermoidrauliciLocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = (locale ?? DEFAULT_LOCALE) as AppLocale;
  const content = await getTermoidrauliciContent(resolvedLocale);
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GeoTapp', item: 'https://geotapp.com' },
      { '@type': 'ListItem', position: 2, name: content.meta.title.replace(/ [|-].*$/, '').trim(), item: `https://geotapp.com/${resolvedLocale}/settori/termoidraulici/` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SettoreV8Page model={settoreModel as V8Model} content={content} locale={resolvedLocale} settore="termoidraulici" novita={<NovitaStrumenti settore="termoidraulici" locale={resolvedLocale} />}>
        <BlogHighlights locale={resolvedLocale} categoryId={65} />
      </SettoreV8Page>
    </>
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
