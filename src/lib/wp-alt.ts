/**
 * Testo alternativo delle immagini degli articoli del blog.
 *
 * Gli articoli arrivano da WordPress con molte immagini senza `alt` (o con `alt=""`): un
 * lettore di schermo non dice nulla e Google non sa cosa mostra la foto. Il testo giusto
 * c'e' gia' nella scheda del file nella Libreria media di WordPress (`alt_text`): qui lo si
 * riporta nell'HTML al momento del render.
 *
 * Regole:
 *  - un `alt` gia' presente e non vuoto nel contenuto non si tocca mai;
 *  - se manca o e' vuoto: `alt_text` della scheda media (id letto dalla classe `wp-image-<ID>`);
 *  - se anche quello e' vuoto, o l'immagine non ha la classe: titolo dell'articolo.
 *
 * Una sola chiamata REST per articolo (`media/?include=<id,id,...>&_fields=id,alt_text`), con
 * cache in memoria per id (un'ora) come le altre letture da WordPress: gli id gia' visti non si
 * richiedono. Se la chiamata fallisce non si inventa nulla e non si rompe la pagina: si usa il
 * titolo, e l'errore non viene messo in cache.
 */

import altI18n from '@/content/blog-alt-i18n.json';

/**
 * Lingua di ogni scheda media e traduzioni dell'alt per le immagini usate in piu' lingue.
 * La scheda di WordPress ha un solo `alt_text`, scritto nella lingua dell'articolo che usa
 * l'immagine; quando la stessa immagine sta in un articolo di un'altra lingua, l'alt viene
 * da qui. Se la traduzione manca e la lingua e' diversa, si ripiega sul titolo dell'articolo:
 * meglio il titolo nella lingua giusta che una descrizione in una lingua che il lettore di
 * schermo pronuncia male.
 */
const I18N = altI18n as { src: Record<string, string>; alt: Record<string, Record<string, string>> };

/** Alt della scheda `id` nella lingua `lang`; stringa vuota se non c'e' nella lingua giusta. */
export function altNellaLingua(id: number, altScheda: string, lang?: string): string {
  if (!lang) return altScheda;
  const tradotto = I18N.alt[String(id)]?.[lang]?.trim();
  if (tradotto) return tradotto;
  const origine = I18N.src[String(id)];
  if (origine && origine !== lang) return '';
  return altScheda;
}

const WP = 'https://blog.geotapp.com';
const WP_HEADERS = {
  host: 'blog.geotapp.com',
  'x-geotapp-proxy': '1',
  'x-forwarded-proto': 'https',
};
const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_IDS = 100;

const altCache = new Map<number, { at: number; alt: string }>();

/** Svuota la cache in memoria. Serve ai test. */
export function resetWpAltCache(): void {
  altCache.clear();
}

const decodeEntities = (s: string): string =>
  s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const escapeAttr = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const IMG_RE = /<img\b[^>]*>/gi;
const ALT_RE = /(?<![\w-])alt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const BARE_ALT_RE = /\salt(?=[\s/>])(?!\s*=)/i;
const ID_RE = /\bwp-image-(\d+)\b/;

function altCorrente(tag: string): string | null {
  const m = ALT_RE.exec(tag);
  if (!m) return null;
  return decodeEntities(m[1] ?? m[2] ?? m[3] ?? '').trim();
}

/** Id delle schede media delle immagini senza alt utile. */
export function idsSenzaAlt(html: string): number[] {
  const ids = new Set<number>();
  for (const tag of html.match(IMG_RE) ?? []) {
    if (altCorrente(tag)) continue;
    const id = ID_RE.exec(tag)?.[1];
    if (id) ids.add(Number(id));
  }
  return [...ids];
}

/**
 * Mette l'alt dove manca. Funzione pura: `altPerId` ha gli `alt_text` gia' letti da WordPress.
 */
export function applicaAlt(html: string, altPerId: ReadonlyMap<number, string>, titolo: string, lang?: string): string {
  if (!html) return html;
  const fallback = titolo.trim();
  return html.replace(IMG_RE, (tag) => {
    if (altCorrente(tag)) return tag;
    const id = ID_RE.exec(tag)?.[1];
    const dalla = id ? altNellaLingua(Number(id), (altPerId.get(Number(id)) ?? '').trim(), lang) : '';
    const alt = dalla || fallback;
    if (!alt) return tag;
    const attr = `alt="${escapeAttr(alt)}"`;
    if (ALT_RE.test(tag)) return tag.replace(ALT_RE, attr);
    if (BARE_ALT_RE.test(tag)) return tag.replace(BARE_ALT_RE, ` ${attr}`);
    return tag.replace(/^<img\b/i, `<img ${attr}`);
  });
}

async function leggiAltText(ids: number[]): Promise<Map<number, string> | null> {
  try {
    const res = await fetch(
      `${WP}/wp-json/wp/v2/media/?include=${ids.join(',')}&per_page=${ids.length}&_fields=id,alt_text`,
      { headers: WP_HEADERS, cache: 'no-store', signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) {
      console.error(`wp-alt: HTTP ${res.status} per le schede media`);
      return null;
    }
    const dati = (await res.json()) as Array<{ id: number; alt_text?: string }>;
    const out = new Map<number, string>();
    for (const m of dati) out.set(m.id, decodeEntities((m.alt_text ?? '').trim()));
    return out;
  } catch (err) {
    console.error('wp-alt: lettura delle schede media fallita:', err);
    return null;
  }
}

/** `alt_text` delle schede media indicate (stringa vuota se la scheda non ne ha). */
export async function altDelleSchede(ids: number[]): Promise<Map<number, string>> {
  const risultato = new Map<number, string>();
  const ora = Date.now();
  const mancanti: number[] = [];
  for (const id of new Set(ids.filter((n) => n > 0))) {
    const c = altCache.get(id);
    if (c && ora - c.at < CACHE_TTL_MS) risultato.set(id, c.alt);
    else mancanti.push(id);
  }
  for (let i = 0; i < mancanti.length; i += MAX_IDS) {
    const blocco = mancanti.slice(i, i + MAX_IDS);
    const letti = await leggiAltText(blocco);
    if (!letti) continue; // errore: niente cache, si usera' il titolo
    for (const id of blocco) {
      const alt = letti.get(id) ?? '';
      altCache.set(id, { at: ora, alt });
      risultato.set(id, alt);
    }
  }
  return risultato;
}

/** Riempie gli alt mancanti o vuoti del contenuto di un articolo. Non lancia mai. */
export async function aggiungiAltAlContenuto(html: string, titolo: string, lang?: string): Promise<string> {
  if (!html) return html;
  try {
    const ids = idsSenzaAlt(html);
    const altPerId = ids.length > 0 ? await altDelleSchede(ids) : new Map<number, string>();
    return applicaAlt(html, altPerId, titolo, lang);
  } catch (err) {
    console.error('wp-alt: alt non applicati:', err);
    return html;
  }
}
