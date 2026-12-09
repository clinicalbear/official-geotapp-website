/**
 * Etichette e piccoli aiuti delle pagine "azienda" della v8 (stampa, chi siamo,
 * contatti, video, guida, contestazioni, links, newsletter, sondaggio, verifica).
 * Le etichette nuove della veste (folio, indici, filtri) stanno in
 * src/content/v8/azienda.json; i testi veri restano nei dizionari e nei contenuti
 * di sempre. Nessun import pesante: si usa anche nei componenti client.
 */
import data from '@/content/v8/azienda.json';

type Strings = Record<string, Record<string, string>>;
const S = (data as { strings: Strings }).strings;

/** locale -> lingua -> en -> it, come nei modelli v8 */
export function az(locale: string, key: string): string {
  const lang = locale.split('-')[0];
  return S[locale]?.[key] ?? S[lang]?.[key] ?? S.en?.[key] ?? S.it?.[key] ?? '';
}

const BCP47: Record<string, string> = { it: 'it-IT', en: 'en-GB', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', nl: 'nl-NL', da: 'da-DK', sv: 'sv-SE', nb: 'nb-NO', el: 'el-GR', ru: 'ru-RU' };

export function bcp47(locale: string): string {
  return locale.startsWith('en-') ? locale : (BCP47[locale.split('-')[0]] ?? 'en-GB');
}

/** "Dicembre 2026" nella lingua della pagina (numero della rivista). */
export function issueLabel(locale: string): string {
  const m = new Intl.DateTimeFormat(bcp47(locale), { month: 'long', year: 'numeric', timeZone: 'Europe/Rome' }).format(new Date());
  return m.charAt(0).toLocaleUpperCase(bcp47(locale)) + m.slice(1);
}

/** Avvolge l'ultima parola in <em> (titoli della v8: "Ufficio <em>stampa</em>"). */
export function splitLast(text: string): { head: string; last: string } {
  const t = text.trim();
  const i = t.lastIndexOf(' ');
  return i < 0 ? { head: '', last: t } : { head: t.slice(0, i + 1), last: t.slice(i + 1) };
}

/** Il numero di pagina come nel prototipo: "Pag. 02" */
export function pageNo(locale: string, n: number): string {
  return `${az(locale, 'pag')} ${String(n).padStart(2, '0')}`;
}
