/**
 * Rapportino di esempio (17/12/2026), una immagine per lingua in public/rapportino-esempio/ (993x1475).
 * Generato dal motore vero del documento, ditta dichiarata di esempio. Le varianti en-* usano l'inglese.
 */
export const LINGUE_RAPPORTINO = ['it', 'en', 'de', 'fr', 'es', 'pt', 'nl', 'da', 'sv', 'nb', 'el'];

export function immagineRapportino(locale: string): string {
  const base = locale.split('-')[0];
  return `/rapportino-esempio/${LINGUE_RAPPORTINO.includes(base) ? base : 'en'}.webp`;
}
