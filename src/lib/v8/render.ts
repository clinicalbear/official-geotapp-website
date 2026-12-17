/**
 * Renderer dei modelli v8 (src/content/v8/<id>.json, prodotti da scripts/v8/estrai.py).
 * Sostituisce i testi della lingua, i valori calcolati ({{v:nome}}) e traduce i
 * link del prototipo ("prezzi.html") negli indirizzi localizzati del sito.
 */
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { immagineRapportino } from '@/lib/immagine-rapportino';
import { EUR_PRICES, convertEurToLocale, getFlowPlanPrice } from '@/lib/pricing';

export type V8Segment = { html: string } | { slot: string };
export type V8Model = {
  source: string;
  segments: V8Segment[];
  css: string[];
  js: string[];
  strings: Record<string, Record<string, string>>;
  closing?: { title: string; text: string; cta: string; href: string } | null;
};

const BCP47: Record<string, string> = { it: 'it-IT', en: 'en-GB', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', nl: 'nl-NL', da: 'da-DK', sv: 'sv-SE', nb: 'nb-NO', el: 'el-GR' };

/** Valori comuni a tutte le pagine: numero della "rivista" (mese corrente) e listino nella valuta della lingua. */
export function v8DefaultVars(locale: AppLocale): Record<string, string> {
  const lang = locale.split('-')[0];
  const m = new Intl.DateTimeFormat(locale.startsWith('en-') ? locale : (BCP47[lang] ?? 'en-GB'), { month: lang === 'el' ? 'long' : 'long', year: 'numeric', timeZone: 'Europe/Rome' }).format(new Date());
  const issue = m.charAt(0).toLocaleUpperCase(BCP47[lang] ?? 'en') + m.slice(1);
  const f = (eur: number) => convertEurToLocale(eur, locale).formatted;
  return {
    issue,
    rapportino: immagineRapportino(locale),
    priceSolo: getFlowPlanPrice('solo', locale).monthly.formatted,
    priceTeam: getFlowPlanPrice('team', locale).monthly.formatted,
    priceBusiness: getFlowPlanPrice('business', locale).monthly.formatted,
    priceTT1: f(EUR_PRICES.tracker.tier1.perSeatMonthly),
    priceTT2: f(EUR_PRICES.tracker.tier2.perSeatMonthly),
  };
}

const SETTORI = ['installatori', 'pulizie', 'sicurezza', 'elettricisti', 'idraulici', 'termoidraulici', 'edilizia', 'manutenzione', 'impianti'];

const PAGINE: Record<string, string> = {
  'index.html': '/', 'prova.html': '/trial', 'contatti.html': '/contact', 'risorse.html': '/risorse',
  'prezzi.html': '/pricing', 'confronto.html': '/confronto', 'settori.html': '/settori', 'blog.html': '/blog',
  'prodotto-flow.html': '/products/geotapp-flow', 'prodotto-timetracker.html': '/products/geotapp-timetracker',
  'prodotto-verifier.html': '/products/geotapp-verifier', 'privacy.html': '/privacy', 'video.html': '/video',
  'termini.html': '/terms', 'cookie.html': '/cookies', 'accessibilita.html': '/accessibilita', 'sondaggio.html': '/survey',
  'calcolatore-roi.html': '/roi-calculator', 'stampa.html': '/stampa', 'funzionalita.html': '/features',
  'verifica-rapportino.html': '/verify-report', 'newsletter.html': '/newsletter', 'links.html': '/links',
  'guida.html': '/guida', 'demo.html': '/demo', 'cos-e-geotapp.html': '/cos-e-geotapp', 'contestazioni.html': '/contestazioni',
  'chi-siamo.html': '/chi-siamo', 'cancella-account.html': '/delete-account', 'confronto-dinamico.html': '/confronto/dinamico',
};

/** Pagina del prototipo -> percorso canonico del sito (senza lingua), o null se non e' una pagina nostra. */
export function v8Route(file: string): string | null {
  if (PAGINE[file]) return PAGINE[file];
  const f = file.replace(/\.html$/, '');
  if (SETTORI.includes(f)) return `/settori/${f}`;
  let m = f.match(/^risorse-(sicurezza|pulizie|installatori|elettricisti|idraulici|termoidraulici|edilizia|manutenzione)$/);
  if (m) return `/settori/${m[1]}/risorse`;
  m = f.match(/^risorse-(.+)$/);
  if (m) return `/risorse/${m[1]}`;
  m = f.match(/^confronto-(.+)$/);
  if (m) return `/confronto/geotapp-vs-${m[1]}`;
  m = f.match(/^gps-ue-(.+)$/);
  if (m) return `/risorse/gps-lavoratori-ue/${m[1]}`;
  return null;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function v8Text(model: V8Model, locale: string, key: string): string {
  const lang = locale.split('-')[0];
  return model.strings[locale]?.[key] ?? model.strings[lang]?.[key] ?? model.strings.en?.[key] ?? model.strings.it[key] ?? '';
}

export function renderV8Html(html: string, model: V8Model, locale: AppLocale, vars: Record<string, string> = {}): string {
  const dv = v8DefaultVars(locale);
  let out = html
    .replace(/\{\{t:([a-z0-9]+)\}\}/g, (_, k) => v8Text(model, locale, k))
    .replace(/\{\{a:([a-z0-9]+)\}\}/g, (_, k) => esc(v8Text(model, locale, k).replace(/<[^>]+>/g, '')))
    .replace(/\{\{v:([a-zA-Z0-9_]+)\}\}/g, (_, k) => vars[k] ?? dv[k] ?? '');
  out = out.replace(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g, (all, file: string, hash?: string) => {
    const r = v8Route(file);
    return r ? `href="${localizePath(r, locale)}${hash ?? ''}"` : all;
  });
  return conSrcset(out);
}

/**
 * Foto condivise della v8 (public/v8/shared/img, 1920 px): accanto all'originale ci sono
 * le copie da 768 e 1280 px (09/12/2026), cosi' il telefono non scarica 300 KB per foto.
 */
export function conSrcset(html: string): string {
  return html.replace(/<img\b([^>]*?)\ssrc="\/v8\/shared\/img\/(\d\d-[a-z-]+)\.webp"([^>]*)>/g, (all, a: string, nome: string, b: string) => {
    if (/\ssrcset=/.test(a + b)) return all;
    const base = `/v8/shared/img/${nome}`;
    const extra = /\sdecoding=/.test(a + b) ? '' : ' decoding="async"';
    return `<img${a} src="${base}.webp" srcset="${base}-768.webp 768w, ${base}-1280.webp 1280w, ${base}.webp 1920w" sizes="100vw"${extra}${b}>`;
  });
}

