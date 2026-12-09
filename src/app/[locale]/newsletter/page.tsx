import type { Metadata } from 'next';
import { V8Css } from '@/components/v8/V8Js';
import NewsletterSignup from '@/components/NewsletterSignup';
import { NEWSLETTER, linguaNewsletter } from '@/lib/newsletter/content';
import { applyRegionalMeta } from '@/content/regional-pages';

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const c = NEWSLETTER[linguaNewsletter(locale)];
  const url = `https://geotapp.com/${locale}/newsletter/`;
  // Come per /survey/: titolo e descrizione social devono parlare della
  // newsletter, non del prodotto, altrimenti il link condiviso si annuncia da
  // solo come pubblicita' (vedi il difetto trovato sul sondaggio il 02/09/2026).
  return {
    title: { absolute: `${c.title} - GeoTapp` },
    description: c.intro,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: c.title,
      description: c.intro,
      images: [{ url: 'https://geotapp.com/og-default.png' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: c.title,
      description: c.intro,
      images: ['https://geotapp.com/og-default.png'],
    },
  };
}

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

export default async function NewsletterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <V8Css href="pagine-azienda.css" />
      <NewsletterSignup locale={locale} />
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
