'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * Le pagine di settore v8 sono HTML da modello: i link al trial non hanno un onClick React.
 * Questo ascoltatore riproduce l'evento `trial_click` che la pagina vecchia mandava
 * dal pulsante dell'hero (`settore_<x>_hero`) e da quello di chiusura (`settore_<x>_footer`).
 */
export default function TrialClickTracker({ settore, locale, trialHref }: { settore: string; locale: string; trialHref: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (href.split('#')[0].split('?')[0] !== trialHref) return;
      // La testata e il piede mandano gia' il loro evento.
      if (a.closest('header, footer')) return;
      const where = a.closest('.hero') ? 'hero' : 'footer';
      trackEvent('trial_click', { cta_source: `settore_${settore}_${where}`, cta_locale: locale });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [settore, locale, trialHref]);
  return null;
}
