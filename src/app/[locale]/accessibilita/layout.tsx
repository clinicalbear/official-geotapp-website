// Consegna al browser le sezioni del dizionario che il layout di [locale] non manda a
// tutte le pagine (accessibilita, per la pagina client). Vedi dizionarioComune in src/lib/i18n/dictionaries.ts.
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';
import DictionaryBridge from '@/lib/i18n/DictionaryBridge';
import { sezioniDizionario } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { applyRegionalMeta } from '@/content/regional-pages';

// Senza questa funzione la pagina usava titolo e descrizione generici, in inglese, in ogni lingua.
async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale as AppLocale).accessibilita;
  return {
    title: { absolute: t.meta_title },
    description: t.meta_description,
    alternates: buildLocaleAlternates(locale, '/accessibilita/'),
  };
}

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <DictionaryBridge locale={locale} dict={sezioniDizionario(locale as AppLocale, ['accessibilita'])}>
      {children}
    </DictionaryBridge>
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
