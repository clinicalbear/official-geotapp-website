/**
 * Link dagli articoli del blog alla pagina di settore di cui parlano (17/12/2026).
 *
 * GUIDE_SETTORE dice quali articoli sono le guide di un settore, lingua per lingua: la
 * pagina di settore li elenca gia', qui si chiude il cerchio nell'altro verso. Il testo
 * del link e' l'H1 della pagina di arrivo. WordPress non si tocca: il link nasce al
 * render, come quelli dei temi (blog-temi.ts). Se l'articolo collega gia' quella pagina
 * non si aggiunge niente.
 */
import { GUIDE_SETTORE } from '@/content/settori/guide';
import type { SettoreContent, SettoreSlug } from '@/content/settori/types';
import { h1Settore } from '@/content/settori/titolo-pagina';
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';
import { getPulizieContent } from '@/content/settori/pulizie';
import { getInstallatoriContent } from '@/content/settori/installatori';
import { getSicurezzaContent } from '@/content/settori/sicurezza';
import { getElettricistiContent } from '@/content/settori/elettricisti';
import { getIdrauliciContent } from '@/content/settori/idraulici';
import { getTermoidrauliciContent } from '@/content/settori/termoidraulici';
import { getEdiliziaContent } from '@/content/settori/edilizia';
import { getManutenzioneContent } from '@/content/settori/manutenzione';

const CONTENUTI: Partial<Record<SettoreSlug, (l: AppLocale) => Promise<SettoreContent>>> = {
  pulizie: getPulizieContent, installatori: getInstallatoriContent, sicurezza: getSicurezzaContent,
  elettricisti: getElettricistiContent, idraulici: getIdrauliciContent, termoidraulici: getTermoidrauliciContent,
  edilizia: getEdiliziaContent, manutenzione: getManutenzioneContent,
};

const ETICHETTA: Record<string, string> = {
  it: 'Per il tuo settore', en: 'For your trade', de: 'Für Ihre Branche', fr: 'Pour votre métier',
  es: 'Para tu sector', pt: 'Para o seu setor', nl: 'Voor uw vak', da: 'Til dit fag',
  sv: 'För din bransch', nb: 'For ditt fag', el: 'Για τον κλάδο σου',
};

/**
 * Articoli che Google mostra (GSC 19/11-15/12/2026) e che non portavano a nessuna pagina di
 * settore: parlano di un tema che tocca soprattutto quel mestiere.
 */
const ALTRI: Record<string, [SettoreSlug, AppLocale]> = {
  '/blog/2026/09/03/gps-furgoni-aziendali-cosa-e-lecito/': ['installatori', 'it'],
  '/blog/2026/07/28/alternativa-a-fluida-timbratura-squadre-sul-campo/': ['pulizie', 'it'],
  '/blog/de/2026/06/05/gps-firmenwagen-betriebsrat-mitbestimmung/': ['installatori', 'de'],
  '/blog/de/2026/06/16/schweiz-arbeitszeiterfassung-73a-73b/': ['pulizie', 'de'],
  '/blog/sv/2026/10/09/korjournal-mbl-forhandling-gps/': ['installatori', 'sv'],
  '/blog/sv/2026/05/31/gps-overvakning-anstallda-information-mall-2026/': ['edilizia', 'sv'],
  '/blog/nb/2026/06/23/pauser-arbeidsmiljoloven/': ['edilizia', 'nb'],
  '/blog/nb/2026/06/17/elektronisk-oversiktsliste-byggeplass/': ['edilizia', 'nb'],
  '/blog/nb/2026/06/02/gps-sporing-firmabiler-personvern/': ['installatori', 'nb'],
  '/blog/nl/2026/09/15/pauze-arbeidstijdenwet-betaald-onbetaald/': ['pulizie', 'nl'],
  '/blog/da/2026/11/12/gps-bilpark-pauser-faglig-voldgift-fv-2025-332/': ['installatori', 'da'],
  '/blog/pt/2026/09/14/artigo-202-registo-tempos-trabalho-act/': ['pulizie', 'pt'],
  '/blog/el/2026/09/08/chronos-anamonis-ergotaxio-orario-ergasias/': ['edilizia', 'el'],
  '/blog/en/2026/09/15/20-minute-rest-break-uk-proof/': ['sicurezza', 'en-gb'],
  '/blog/en/2026/08/25/on-call-standby-callout-working-time/': ['manutenzione', 'en'],
  '/blog/en/2026/09/17/proving-overtime-records-uk/': ['edilizia', 'en-gb'],
  '/blog/en/2026/06/29/organisation-working-time-act-1997-gps-ireland/': ['edilizia', 'en-ie'],
  '/blog/en/2026/11/24/gps-fleet-breaks-danish-arbitration-case/': ['installatori', 'en'],
};

const MASSIMO = 2;
const conSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** I settori di cui l'articolo e' una guida, con la variante di lingua della pagina di arrivo. */
export function settoriDelPost(path: string, lingua: string): { settore: SettoreSlug; locale: AppLocale }[] {
  const qui = conSlash(path);
  const out: { settore: SettoreSlug; locale: AppLocale }[] = [];
  for (const [settore, guide] of Object.entries(GUIDE_SETTORE[lingua] ?? {})) {
    const g = (guide ?? []).find((x) => conSlash(x.href) === qui);
    if (g && CONTENUTI[settore as SettoreSlug]) out.push({ settore: settore as SettoreSlug, locale: (g.solo?.[0] ?? lingua) as AppLocale });
  }
  const altro = ALTRI[qui];
  if (out.length === 0 && altro) out.push({ settore: altro[0], locale: altro[1] });
  return out.slice(0, MASSIMO);
}

export async function inserisciLinkSettore(html: string, path: string, lingua: string): Promise<string> {
  const link: string[] = [];
  for (const { settore, locale } of settoriDelPost(path, lingua)) {
    const href = conSlash(localizePath(`/settori/${settore}`, locale));
    if (html.includes(`"${href}"`) || html.includes(`"https://geotapp.com${href}"`)) continue;
    const c = await CONTENUTI[settore]!(locale);
    link.push(`<a href="${href}">${esc(h1Settore(settore, locale, c.meta.title))}</a>`);
  }
  if (link.length === 0) return html;
  return `${html}<p class="tema-settore">${ETICHETTA[lingua] ?? ETICHETTA.en}: ${link.join(' · ')}</p>`;
}
