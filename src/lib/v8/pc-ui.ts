/**
 * Etichette della veste v8 per confronti e pagine legali (folio, indici, didascalie).
 * it dal prototipo, en come ripiego per le altre lingue finche' la fase di
 * traduzione non le riempie (src/content/v8/confronti-legali-ui.json, "missing").
 * Le etichette "Si/No" lette dagli screen reader hanno tutte le lingue (yesno.ts).
 */
import data from '@/content/v8/confronti-legali-ui.json';
import { v8Issue } from '@/lib/v8/issue';

type Strings = typeof data.strings.it;
const S = data.strings as Record<string, Strings>;

export function pcUi(locale: string): Strings {
  const lang = locale.split('-')[0];
  return S[locale] ?? S[lang] ?? S.en;
}

/** "N. 01 · Dicembre 2026" (mese corrente nella lingua della pagina). */
export function pcIssue(locale: string): string {
  const u = pcUi(locale);
  return `${u.no} 01 · ${v8Issue(locale)}`;
}

export function pcPage(locale: string, n: number): string {
  return `${pcUi(locale).page} ${String(n).padStart(2, '0')}`;
}
