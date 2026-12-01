/**
 * Temi del blog italiano: pilastro, fratelli e correlati scelti per argomento.
 *
 * Perche' esiste (01/12/2026, audit SEO voce 8): sui 222 post italiani 147 non
 * ricevevano nessun link dal testo di un altro post, e il blocco "Articoli
 * correlati" mostrava i sei post piu' recenti, qualunque fosse il tema. Qui ogni
 * post ha un tema (src/data/blog-temi-it.json, 14 temi, 218 post) con un pilastro
 * scelto dai dati di Search Console (6 mesi a novembre 2026) o, dove i post erano
 * deboli, la pagina di settore. Il render dell'articolo aggiunge:
 *  - dopo il secondo paragrafo, un link al pilastro;
 *  - in fondo al testo, i due post vicini per data nello stesso tema, a giro
 *    (il primo e l'ultimo si chiudono ad anello), cosi' ogni post del tema riceve
 *    almeno due link dal testo di altri post;
 *  - come correlati, i post dello stesso tema piu' vicini per data.
 * WordPress non si tocca: i link nascono al render e si tolgono togliendo il tema.
 *
 * Fallisce se: rifacendo il grafo dei link dentro <article> sui post italiani, piu'
 * del 10% resta senza link in entrata. Post nuovi: finche' non entrano nel JSON
 * restano come prima (nessun tema, correlati per data).
 */
import temiDati from '@/data/blog-temi-it.json';
import { REDIRECT_BLOG } from '@/lib/blog-redirect';

export interface VoceTema { slug: string; url: string; titolo: string }
export interface Tema { tema: string; pilastro: { url: string; titolo: string }; membri: VoceTema[] }

const TEMI = temiDati as Tema[];
const PER_URL = new Map<string, { tema: Tema; indice: number }>();
for (const tema of TEMI) tema.membri.forEach((m, indice) => PER_URL.set(m.url, { tema, indice }));

const GENERATORE = '/it/risorse/generatore-informativa-gps/';
const conSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** Il tema di un post, dal suo path (/blog/AAAA/MM/GG/slug/). */
export function temaDelPost(path: string): { tema: Tema; indice: number } | null {
  return PER_URL.get(conSlash(path)) ?? null;
}

/** I due post vicini per data nello stesso tema (ad anello). Vuoto se il tema ha un solo post. */
export function fratelli(path: string): VoceTema[] {
  const t = temaDelPost(path);
  if (!t) return [];
  const m = t.tema.membri;
  if (m.length < 2) return [];
  const prima = m[(t.indice - 1 + m.length) % m.length];
  const dopo = m[(t.indice + 1) % m.length];
  return prima.url === dopo.url ? [dopo] : [dopo, prima];
}

/**
 * Gli slug dei correlati: i post dello stesso tema piu' vicini per data, esclusi il
 * post stesso e i due fratelli gia' linkati nel testo.
 */
export function slugCorrelati(path: string, quanti = 6): string[] {
  const t = temaDelPost(path);
  if (!t) return [];
  const gia = new Set([conSlash(path), ...fratelli(path).map((f) => f.url)]);
  return t.tema.membri
    .map((m, i) => ({ m, d: Math.abs(i - t.indice) }))
    .filter(({ m }) => !gia.has(m.url))
    .sort((a, b) => a.d - b.d)
    .slice(0, quanti)
    .map(({ m }) => m.slug);
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Aggiunge al testo del post il link al pilastro e quelli ai due fratelli. */
export function inserisciLinkTema(html: string, path: string): string {
  const t = temaDelPost(path);
  if (!t) return html;
  let out = html;
  const pil = t.tema.pilastro;
  if (conSlash(pil.url) !== conSlash(path) && !out.includes(`href="${pil.url}"`) && !out.includes(`href="https://geotapp.com${pil.url}"`)) {
    const riga = `<p class="tema-pilastro">Il quadro completo: <a href="${pil.url}">${esc(pil.titolo)}</a></p>`;
    const parti = out.split('</p>');
    out = parti.length > 3
      ? [...parti.slice(0, 2), riga.replace(/<\/p>$/, '')].join('</p>') + '</p>' + parti.slice(2).join('</p>')
      : riga + out;
  }
  const f = fratelli(path);
  if (f.length > 0) {
    const link = f.map((x) => `<a href="${x.url}">${esc(x.titolo)}</a>`).join(' e ');
    out += `<p class="tema-fratelli">Sullo stesso tema: ${link}.</p>`;
  }
  // Voce 13 (01/12/2026): nei temi GPS il generatore di informativa, se il post non lo linka gia'.
  if ((t.tema.tema === 'gpsgdpr' || t.tema.tema === 'informativa') && !out.includes('generatore-informativa-gps')) {
    out += `<p class="tema-strumento">Strumento gratuito: <a href="${GENERATORE}">crea l'informativa GPS per i lavoratori</a>.</p>`;
  }
  return out;
}

/**
 * I link del testo che puntano a un post reindirizzato vanno dritti alla destinazione
 * (niente salto di 308); se la destinazione e' la pagina stessa il link si toglie e
 * resta il testo. Riguarda tutte le lingue.
 */
export function risolviLinkReindirizzati(html: string, path: string): string {
  const qui = conSlash(path);
  return html.replace(
    /<a\b([^>]*?)href="(?:https:\/\/geotapp\.com)?(\/blog\/[^"#?]+)([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g,
    (tutto, prima: string, p: string, coda: string, dopo: string, testo: string) => {
      const dest = REDIRECT_BLOG.get(p);
      if (!dest) return tutto;
      if (conSlash(dest) === qui) return testo;
      return `<a${prima}href="${dest}${coda}"${dopo}>${testo}</a>`;
    },
  );
}
