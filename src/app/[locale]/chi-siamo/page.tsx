

import type { Metadata } from 'next';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { applyRegionalMeta } from '@/content/regional-pages';

const CHI_SIAMO_META: Record<string, { title: string; description: string }> = {
  it: { title: 'Chi siamo - Il team GeoTapp | GeoTapp', description: 'GeoTapp è un software italiano per dimostrare il lavoro sul campo. Scopri la nostra missione: rendere ogni intervento verificabile, riducendo le contestazioni per le aziende con operatori in mobilità.' },
  en: { title: 'About Us - The GeoTapp Team | GeoTapp', description: 'GeoTapp is Italian software for proving field work. Learn about our mission: making every field job verifiable and reducing disputes for companies with mobile operators.' },
  de: { title: 'Über uns - Das GeoTapp-Team | GeoTapp', description: 'GeoTapp ist eine italienische Software, die Arbeit im Außendienst nachweist. Lernen Sie unsere Mission kennen: jeden Einsatz prüfbar machen und Streitfälle für Unternehmen mit mobilen Mitarbeitenden verringern.' },
  fr: { title: 'À propos - L\'équipe GeoTapp | GeoTapp', description: 'Logiciel italien qui prouve le travail de terrain. Notre mission : rendre chaque intervention vérifiable et réduire les litiges pour les équipes mobiles.' },
  es: { title: 'Quiénes somos - El equipo GeoTapp | GeoTapp', description: 'GeoTapp es un software italiano para demostrar el trabajo en campo. Conoce nuestra misión: hacer verificable cada intervención y reducir las disputas en empresas con operarios en movilidad.' },
  pt: { title: 'Sobre nós - A equipa GeoTapp | GeoTapp', description: 'O GeoTapp é um software italiano para comprovar o trabalho em campo. Conheça a nossa missão: tornar cada intervenção verificável e reduzir as contestações.' },
  nl: { title: 'Over ons - Het GeoTapp-team | GeoTapp', description: 'GeoTapp is een Italiaanse software om werk in het veld aan te tonen. Onze missie: elke klus controleerbaar maken en geschillen verminderen.' },
  da: { title: 'Om os - GeoTapp-teamet | GeoTapp', description: 'GeoTapp er en italiensk software til at dokumentere arbejdet i marken. Lær vores mission at kende: at gøre hver opgave verificerbar og mindske tvister.' },
  sv: { title: 'Om oss - GeoTapp-teamet | GeoTapp', description: 'GeoTapp är en italiensk mjukvara för att visa upp arbetet i fält. Läs om vårt uppdrag: att göra varje uppdrag verifierbart och minska tvisterna för företag med personal i rörelse.' },
  nb: { title: 'Om oss - GeoTapp-teamet | GeoTapp', description: 'GeoTapp er en italiensk programvare for å dokumentere arbeidet ute i felt. Les om oppdraget vårt: å gjøre hvert oppdrag verifiserbart og redusere tvister.' },
  el: { title: 'Ποιοι είμαστε - Η ομάδα του GeoTapp | GeoTapp', description: 'Το GeoTapp είναι ιταλικό λογισμικό για την τεκμηρίωση της εργασίας στο πεδίο. Διάβασε την αποστολή μας: να κάνουμε κάθε εργασία επαληθεύσιμη και να μειώσουμε τις διαφωνίες.' },
  ru: { title: 'О нас - Команда GeoTapp | GeoTapp', description: 'GeoTapp — итальянское программное обеспечение для подтверждения выездных работ. Наша миссия: сделать каждый выезд проверяемым и сократить споры в компаниях с выездными сотрудниками.' },
};

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const meta = CHI_SIAMO_META[locale] ?? CHI_SIAMO_META.en;
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: buildLocaleAlternates(locale, '/chi-siamo/'),
  };
}
export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';
export { default } from '../../chi-siamo/page';


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
