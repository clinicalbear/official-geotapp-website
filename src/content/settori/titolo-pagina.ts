/**
 * H1 delle pagine di settore (17/12/2026).
 *
 * Dal 09/12 (v8) l'H1 era solo la frase narrativa ("Sei un elettricista. ..."): la pagina
 * non diceva piu' che cos'e'. L'H1 torna a dire mestiere e servizio, ed e' il title della
 * pagina senza il marchio, cosi' title e H1 non possono divergere. La frase narrativa
 * resta subito sotto, come testo.
 */
import type { SettoreSlug } from './types';

/** Solo dove il title senza marchio non funziona da titolo: Maiuscole A Ogni Parola, o troppo corto. */
const H1: Partial<Record<SettoreSlug, Record<string, string>>> = {
  edilizia: {
    it: 'App cantiere per edilizia: presenze GPS e gestione squadre',
    pt: 'App para obras: presenças GPS e gestão de equipas',
    sv: 'Byggarbetsplats-app: närvaro med GPS vid in- och utstämpling',
  },
  manutenzione: { it: 'App manutenzione: gestione squadre e interventi con GPS' },
  sicurezza: {
    it: 'Software per vigilanza privata: turni documentati con GPS',
    en: 'Security company software: documented shifts',
    de: 'Software für Sicherheitsdienste: Schichten mit GPS',
    es: 'Software de seguridad privada: turnos con GPS',
    pt: 'Software de segurança privada: turnos com GPS',
    nl: 'Software voor particuliere beveiliging: diensten met gps',
    da: 'Software til vagtselskaber: vagtplaner med GPS',
    sv: 'Programvara för bevakningsföretag: skift med GPS',
    nb: 'Programvare for vekterselskaper: vaktlister med GPS',
    el: 'Λογισμικό ιδιωτικής ασφάλειας: βάρδιες με GPS',
  },
};

export function h1Settore(settore: SettoreSlug, locale: string, metaTitle: string): string {
  return H1[settore]?.[locale] ?? metaTitle.split(' | ')[0].trim();
}

/** Parte prima dei due punti e parte dopo (che nella testata va in corsivo, come prima). */
export function dividiH1(h1: string): [string, string] {
  const m = h1.match(/^(.*?\s?:)\s+(.+)$/);
  return m ? [m[1], m[2]] : [h1, ''];
}
