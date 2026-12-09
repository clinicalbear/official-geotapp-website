'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * Conta i click sui pulsanti di prova della pagina (quelli con data-trial-cta, come
 * la chiusura verde, che e' un componente server e non puo' avere un onClick).
 * Stesso evento e stessa chiave `cta_source` di prima: blog_bottom / blog_article_footer.
 */
export default function BlogTrialTrack({ source, locale }: { source: string; locale: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('[data-trial-cta]');
      if (a) trackEvent('trial_click', { cta_source: source, cta_locale: locale });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [source, locale]);
  return null;
}
