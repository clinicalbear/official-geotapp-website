'use client';

import { useReportWebVitals } from 'next/web-vitals';
import { trackEvent } from '@/lib/analytics';

/**
 * Metriche di velocita' dei visitatori veri (audit SEO 01/12/2026, voce 19).
 * CrUX non ha dati su geotapp.com (traffico Chrome insufficiente: PageSpeed torna
 * senza "field data" su home, settori e blog), quindi INP e LCP reali si leggono
 * solo da qui: un evento GA4 "web_vitals" per metrica e pagina, con lo stesso
 * consenso di tutti gli altri eventi. CLS e' moltiplicato per 1000 (GA4 vuole interi).
 * Lettura: GA4 > Esplora, evento web_vitals, dimensione metric_name, 75esimo percentile.
 */
const DA_MANDARE = new Set(['LCP', 'INP', 'CLS', 'TTFB', 'FCP']);

export default function WebVitals() {
  useReportWebVitals((m) => {
    if (!DA_MANDARE.has(m.name)) return;
    trackEvent('web_vitals', {
      metric_name: m.name,
      metric_value: Math.round(m.name === 'CLS' ? m.value * 1000 : m.value),
      metric_rating: m.rating,
      metric_id: m.id,
      page_path: typeof location !== 'undefined' ? location.pathname : '',
    });
  });
  return null;
}
