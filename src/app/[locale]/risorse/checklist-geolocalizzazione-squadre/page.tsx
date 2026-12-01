import type { Metadata } from 'next';
import { LeadAssetPage, leadAssetMetadata } from '@/components/risorse/LeadAssetPage';
import { applyRegionalMeta } from '@/content/regional-pages';

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

async function generateMetadataBase({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return leadAssetMetadata('checklist', params);
}

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <LeadAssetPage asset="checklist" params={params} />;
}


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
