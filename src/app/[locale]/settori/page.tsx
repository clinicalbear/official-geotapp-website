export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

import type { Metadata } from 'next';
import type { AppLocale } from '@/lib/i18n/config';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import SettoriPage from '../../settori/page';
import { applyRegionalMeta } from '@/content/regional-pages';

const SETTORI_META: Record<string, { title: string; description: string }> = {
  it: { title: 'Settori - Documentazione verificabile | GeoTapp', description: 'Da pulizie a sicurezza: ogni intervento diventa prova verificabile con GPS e foto. Report sigillati da mostrare quando qualcuno contesta.' },
  en: { title: 'Sectors - Verifiable proof of work | GeoTapp', description: 'From cleaning to security: every field job becomes verifiable proof with GPS and photos. Sealed reports to show when someone disputes the work.' },
  de: { title: 'Branchen - Prüfbare Arbeitsnachweise | GeoTapp', description: 'Von Reinigung bis Sicherheit: Jeder Einsatz wird mit Standort und Fotos zum prüfbaren Nachweis. Versiegelte Berichte zum Vorzeigen, wenn jemand die Arbeit bestreitet.' },
  fr: { title: 'Secteurs - Preuves du travail vérifiables | GeoTapp', description: 'Du nettoyage à la sécurité : chaque intervention devient une preuve vérifiable avec GPS et photos. Rapports scellés à montrer en cas de contestation.' },
  es: { title: 'Sectores - Pruebas del trabajo verificables | GeoTapp', description: 'De la limpieza a la seguridad: cada intervención se convierte en una prueba verificable con GPS y fotos. Informes sellados para mostrar cuando alguien cuestiona el trabajo.' },
  pt: { title: 'Setores - Provas do trabalho verificáveis | GeoTapp', description: 'Da limpeza à segurança: cada intervenção torna-se uma prova verificável com GPS e fotos. Relatórios selados para mostrar quando alguém contesta o trabalho.' },
  nl: { title: 'Sectoren - Controleerbare documentatie | GeoTapp', description: 'Van schoonmaak tot beveiliging: elke klus wordt controleerbaar bewijs met gps en foto\'s. Verzegelde rapporten om te tonen wanneer iemand iets betwist.' },
  ru: { title: 'Отрасли — проверяемые доказательства | GeoTapp', description: 'От клининга до охраны: каждый выезд — проверяемое доказательство с GPS и фото. Отчёты, которые можно показать при споре.' },
  da: { title: 'Brancher - Verificerbar dokumentation af arbejdet | GeoTapp', description: 'Fra rengøring til sikkerhed: hver opgave bliver verificerbar dokumentation med GPS og fotos. Forseglede rapporter, du kan vise, når nogen bestrider arbejdet.' },
  sv: { title: 'Branscher - Verifierbara bevis | GeoTapp', description: 'Från städning till säkerhet: varje fältuppdrag blir verifierbart bevis med GPS och foton. Förseglade rapporter, noll tvister.' },
  nb: { title: 'Bransjer - Verifiserbar dokumentasjon av arbeidet | GeoTapp', description: 'Fra renhold til sikkerhet: hvert oppdrag blir verifiserbar dokumentasjon med GPS og bilder. Forseglede rapporter du kan vise når noen bestrider arbeidet.' },
  el: { title: 'Κλάδοι - Επαληθεύσιμη απόδειξη εργασίας | GeoTapp', description: 'Από τον καθαρισμό ως την ασφάλεια: κάθε εργασία στο πεδίο γίνεται επαληθεύσιμη απόδειξη με GPS και φωτογραφίες. Σφραγισμένες αναφορές εργασιών για να τις δείξεις όταν κάποιος αμφισβητεί τη δουλειά.' },
};

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const meta = SETTORI_META[locale] ?? SETTORI_META.en;
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: buildLocaleAlternates(locale, '/settori/'),
    openGraph: {
      // og:image mancante (audit SEO 01/12/2026): anteprima senza immagine su LinkedIn e WhatsApp.
      images: [{ url: 'https://geotapp.com/og-default.png', width: 1200, height: 630 }],
      url: `https://geotapp.com/${locale}/settori/`,
      type: 'website',
      title: meta.title,
      description: meta.description,
    },
    twitter: {
      images: ['https://geotapp.com/og-default.png'],
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
    },
  };
}

export default async function LocaleSettoriPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <SettoriPage locale={locale as AppLocale} />;
}

export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
