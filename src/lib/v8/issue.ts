/** Mese corrente nella lingua della pagina ("Dicembre 2026"): numero della "rivista" nei folio. Stessa formula di v8DefaultVars().issue, senza listino (usabile anche nei componenti client). */
const BCP47: Record<string, string> = { it: 'it-IT', en: 'en-GB', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', nl: 'nl-NL', da: 'da-DK', sv: 'sv-SE', nb: 'nb-NO', el: 'el-GR' };

export function v8Issue(locale: string): string {
  const lang = locale.split('-')[0];
  const m = new Intl.DateTimeFormat(locale.startsWith('en-') ? locale : (BCP47[lang] ?? 'en-GB'), { month: 'long', year: 'numeric', timeZone: 'Europe/Rome' }).format(new Date());
  return m.charAt(0).toLocaleUpperCase(BCP47[lang] ?? 'en') + m.slice(1);
}
