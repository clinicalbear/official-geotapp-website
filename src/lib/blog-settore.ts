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
