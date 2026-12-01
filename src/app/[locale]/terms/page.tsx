import type { Metadata } from 'next';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { LegalMarkdownPage } from '@/components/legal/LegalMarkdownPage';
import { getTermsContent } from '@/content/legal/terms-i18n';
import type { AppLocale } from '@/lib/i18n/config';
import { applyRegionalMeta } from '@/content/regional-pages';

const TERMS_META: Record<string, { title: string; description: string; pageTitle: string; subtitle: string }> = {
  it: { title: 'Termini di servizio | GeoTapp', description: 'Condizioni generali di servizio di GeoTapp: prezzi, durata minima di 12 mesi, uso consentito, cifratura, responsabilità e diritti.', pageTitle: 'Termini di servizio', subtitle: 'Versione 1.6 - 30 settembre 2026' },
  en: { title: 'Terms & Conditions | GeoTapp', description: 'GeoTapp general terms of service: prices, 12-month minimum term, permitted use, encryption, liability and rights.', pageTitle: 'Terms of Use', subtitle: 'Version 1.6 - 30 September 2026' },
  de: { title: 'Allgemeine Geschäftsbedingungen | GeoTapp', description: 'Nutzungsbedingungen von GeoTapp: Preise, Mindestlaufzeit 12 Monate, zulässige Nutzung, Verschlüsselung, Haftung und Rechte.', pageTitle: 'Nutzungsbedingungen', subtitle: 'Version 1.6 - 30. September 2026' },
  fr: { title: 'Conditions générales | GeoTapp', description: 'Conditions générales de service de GeoTapp : prix, durée minimale de 12 mois, usage autorisé, chiffrement, responsabilité et droits.', pageTitle: 'Conditions d\'utilisation', subtitle: 'Version 1.6 - 30 septembre 2026' },
  es: { title: 'Términos de servicio | GeoTapp', description: 'Condiciones generales de servicio de GeoTapp: precios, duración mínima de 12 meses, uso permitido, cifrado, responsabilidad y derechos.', pageTitle: 'Condiciones de uso', subtitle: 'Versión 1.6 - 30 de septiembre de 2026' },
  pt: { title: 'Termos de serviço | GeoTapp', description: 'Condições gerais de serviço do GeoTapp: preços, duração mínima de 12 meses, utilização permitida, cifragem, responsabilidade e direitos.', pageTitle: 'Termos de utilização', subtitle: 'Versão 1.6 - 30 de setembro de 2026' },
  nl: { title: 'Gebruiksvoorwaarden | GeoTapp', description: 'Algemene servicevoorwaarden van GeoTapp: prijzen, minimale looptijd van 12 maanden, toegestaan gebruik, versleuteling, aansprakelijkheid en rechten.', pageTitle: 'Gebruiksvoorwaarden', subtitle: 'Versie 1.6 - 30 september 2026' },
  da: { title: 'Servicevilkår | GeoTapp', description: 'GeoTapps generelle servicevilkår: priser, mindste varighed på 12 måneder, tilladt brug, kryptering, ansvar og rettigheder.', pageTitle: 'Servicevilkår', subtitle: 'Version 1.6 - 30. september 2026' },
  sv: { title: 'Användarvillkor | GeoTapp', description: 'GeoTapps allmänna servicevillkor: priser, minsta avtalstid på 12 månader, tillåten användning, kryptering, ansvar och rättigheter.', pageTitle: 'Användarvillkor', subtitle: 'Version 1.6 - 30 september 2026' },
  nb: { title: 'Bruksvilkår | GeoTapp', description: 'GeoTapps generelle tjenestevilkår: priser, minste varighet på 12 måneder, tillatt bruk, kryptering, ansvar og rettigheter.', pageTitle: 'Bruksvilkår', subtitle: 'Versjon 1.6 - 30. september 2026' },
  el: { title: 'Όροι χρήσης | GeoTapp', description: 'Οι γενικοί όροι υπηρεσίας του GeoTapp: τιμές, ελάχιστη διάρκεια 12 μηνών, επιτρεπτή χρήση, κρυπτογράφηση, ευθύνη και δικαιώματα.', pageTitle: 'Όροι χρήσης', subtitle: 'Έκδοση 1.6 - 30 Σεπτεμβρίου 2026' },
  ru: { title: 'Условия использования | GeoTapp', description: 'Условия использования GeoTapp: цены, минимальный срок 12 месяцев, разрешённое использование, шифрование, ответственность и права.', pageTitle: 'Условия использования', subtitle: 'Версия 1.6 - 30 сентября 2026' },
};

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const meta = TERMS_META[locale] ?? TERMS_META.en;
  return {
    title: { absolute: meta.title },
    description: meta.description,
    robots: { index: true, follow: true },
    alternates: buildLocaleAlternates(locale, '/terms'),
  };
}

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

export default async function LocaleTermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const meta = TERMS_META[locale] ?? TERMS_META.en;
  const content = getTermsContent(locale as AppLocale);
  return LegalMarkdownPage({
    markdownContent: content,
    title: meta.pageTitle,
    subtitle: meta.subtitle,
    description: meta.description,
    slug: 'terms',
    locale: locale as AppLocale,
  });
}


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
