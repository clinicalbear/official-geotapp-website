/**
 * Funzionalita' nella veste v8 (prototipo funzionalita.html): modello src/content/v8/features.json.
 * Metadata, hreflang e varianti regionali restano nel layout (generateMetadata).
 */
import V8Page from '@/components/v8/V8Page';
import V8ProductTail from '@/components/v8/prodotti/V8ProductTail';
import featuresModel from '@/content/v8/features.json';
import type { V8Model } from '@/lib/v8/render';
import type { AppLocale } from '@/lib/i18n/config';

export default async function FeaturesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <V8Page model={featuresModel as V8Model} locale={locale as AppLocale} slots={{ tail: <V8ProductTail model={featuresModel as V8Model} locale={locale as AppLocale} pageKey="features" /> }} />;
}
