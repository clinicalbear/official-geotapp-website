import Link from 'next/link';
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';

/**
 * Link al generatore di informativa GPS (01/12/2026, audit SEO fase 3, voce 13).
 * Il generatore e' la risorsa che meglio risponde a chi cerca "fac-simile informativa
 * GPS" (nessuna SERP mostra un modello pronto), ma lo linkavano solo due pagine.
 * Le parole ricalcano l'H1 del generatore in ogni lingua. Il russo e' sospeso: inglese.
 */
const TESTI: Record<string, string> = {
  it: "Prima di partire: crea gratis l'informativa GPS per i lavoratori",
  en: 'Before you start: create the GPS privacy notice for your workers, free',
  de: 'Vor dem Start: den GPS-Datenschutzhinweis für Ihre Mitarbeiter kostenlos erstellen',
  fr: "Avant de commencer : créez gratuitement l'information GPS pour vos salariés",
  es: 'Antes de empezar: crea gratis el aviso de privacidad GPS para tus trabajadores',
  pt: 'Antes de começar: crie grátis o aviso de privacidade GPS para os seus trabalhadores',
  nl: 'Voor je begint: maak gratis de GPS-privacyverklaring voor je werknemers',
  da: 'Før du går i gang: lav GPS-privatlivsmeddelelsen til dine medarbejdere gratis',
  sv: 'Innan du börjar: skapa GPS-integritetsmeddelandet för dina anställda, gratis',
  nb: 'Før du starter: lag GPS-personvernerklæringen til de ansatte, gratis',
  el: 'Πριν ξεκινήσετε: δημιουργήστε δωρεάν την ενημέρωση GPS για τους εργαζόμενούς σας',
};

export function testoLinkGeneratore(locale: string): string {
  const l = locale || 'it';
  return TESTI[l] ?? TESTI[l.split('-')[0]] ?? TESTI.en;
}

export default function LinkGeneratore({
  locale,
  style,
  className,
}: {
  locale: string;
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <p className={className} style={{ marginTop: 18, ...style }}>
      <Link
        href={localizePath('/risorse/generatore-informativa-gps/', (locale || 'it') as AppLocale)}
        data-traccia="resource_click"
        data-fonte="link_generatore"
        style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
      >
        {testoLinkGeneratore(locale)} →
      </Link>
    </p>
  );
}
