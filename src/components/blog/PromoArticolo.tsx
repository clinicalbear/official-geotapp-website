'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { promoFine2026Attiva } from '@/lib/promo-fine-2026';

/**
 * Promo di fine 2026 nella colonna accanto all'articolo (Mike, 17/12/2026). I testi sono
 * quelli della pagina prezzi. La data si ricontrolla nel browser: la pagina puo' arrivare
 * da una copia salvata prima della scadenza, e la promo deve sparire lo stesso.
 */
export default function PromoArticolo({ locale, titolo, testo, pulsante, href, attiva }: {
  locale: string; titolo: string; testo: string; pulsante: string; href: string; attiva: boolean;
}) {
  const [accesa, setAccesa] = useState(attiva);
  useEffect(() => { setAccesa(promoFine2026Attiva()); }, []);
  if (!accesa) return null;
  const [nome, scadenza] = titolo.split(' · ');
  // Il testo comincia col nome della promo ("Promo fine 2026: ..."), che qui e' gia' il titolo.
  const corpo = testo.replace(/^[^:]*:\s*/, '');
  return (
    <Link
      href={href}
      className="ad ad--fl rd-prod rd-promo"
      onClick={() => trackEvent('promo_click', { cta_source: 'blog_article', cta_locale: locale })}
    >
      {scadenza && <p className="ad__lab"><span>{scadenza}</span></p>}
      <span className="ad__col">
        <span className="rd-promo__t">{nome}</span>
        <span className="ad__p">{corpo.charAt(0).toLocaleUpperCase(locale) + corpo.slice(1)}</span>
        <span className="ad__s">{pulsante} &rarr;</span>
      </span>
    </Link>
  );
}
