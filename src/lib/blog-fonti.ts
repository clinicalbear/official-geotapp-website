/**
 * Fonti degli articoli in elenco puntato (richiesta di Mike, 09/12/2026).
 *
 * Gli articoli WordPress scrivono le fonti in tre modi: un titolo "Fonti" seguito
 * da uno o piu' paragrafi, un paragrafo che comincia con "Fonti:", oppure gia' un
 * elenco. Qui, solo nella sezione delle fonti:
 * - un paragrafo diviso da ";" "·" o a capo, con un link in ogni pezzo, diventa
 *   un elenco con un pezzo per voce;
 * - un paragrafo scritto come frase resta come frase (senza link) e sotto i link
 *   vanno in elenco, ognuno col suo testo;
 * - un elenco gia' presente resta com'e' e prende la classe dell'elenco fonti.
 * Il resto dell'articolo non si tocca.
 */

const PAROLE =
  'Fonti|Fonte|Sources?|Quellen?|Fuentes?|Fontes?|Bronnen?|Kilder?|Källor|Källa|Πηγές|Πηγή|Riferimenti|References|Referenzen|Références|Referencias|Referências|Referenties|Источники|Источник|Lähteet';

const TITOLO = new RegExp(
  `(<h[2-4][^>]*>\\s*(?:<[^>]+>\\s*)*(?:${PAROLE})\\b[^<]{0,40}(?:\\s*</[^>]+>)*\\s*</h[2-4]>)([\\s\\S]*?)(?=<h[1-4]\\b|<div class="article-cta|<p class="tema-|<figure\\b|$)`,
  'i',
);
const PARAGRAFO = new RegExp(
  `<p([^>]*)>\\s*((?:<(?:strong|b|em)>)?\\s*(?:${PAROLE})\\s*(?:</(?:strong|b|em)>)?\\s*:(?:\\s*</(?:strong|b|em)>)?)([\\s\\S]*?)</p>`,
  'gi',
);
const LINK = /<a\b[^>]*>[\s\S]*?<\/a>/gi;

function pulisci(s: string): string {
  return s
    .replace(/^(\s|&nbsp;|[,;:·.]|·)+/, '')
    .replace(/(\s|&nbsp;|[,;:·]|·)+$/, '')
    .replace(/\.$/, '')
    .trim();
}

/** Voci dell'elenco da un pezzo di HTML in linea (contenuto di un paragrafo). */
function voci(raw: string): { intro: string; items: string[] } | null {
  const inline = raw.replace(/&middot;|&#183;/g, "·");
  const links = inline.match(LINK) ?? [];
  if (links.length === 0) return null;
  // solo fonti vere: almeno un link fuori dal sito
  if (!links.some((a) => /href="https?:\/\/(?!(?:www\.|blog\.)?geotapp\.com)/i.test(a))) return null;
  // i link e le entita' (&#8217; &amp;) contengono ";": si mettono da parte prima di dividere
  const salvati: string[] = [];
  const protetto = inline
    .replace(LINK, (a) => `\u0000${salvati.push(a) - 1}\u0000`)
    .replace(/&#?\w{1,10};/g, (e) => `\u0000${salvati.push(e) - 1}\u0000`);
  const rimetti = (s: string) => s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => salvati[+i]);
  const pezzi = protetto
    .split(/\s*(?:;|·|<br\s*\/?>)\s*/i)
    .map((p) => pulisci(rimetti(p)))
    .filter((p) => p.length > 0);
  // ogni pezzo ha il suo link: e' gia' un elenco scritto in linea
  if (pezzi.length >= 2 && pezzi.every((p) => /<a\b/i.test(p))) return { intro: '', items: pezzi };
  // un solo link senza altro testo
  if (links.length === 1 && pulisci(inline.replace(LINK, '')).length === 0) return { intro: '', items: links };
  // frase con i link dentro: la frase resta (link tolti), i link vanno in elenco
  const intro = inline.replace(LINK, (a) => a.replace(/<[^>]+>/g, '')).trim();
  return { intro, items: links };
}

function elenco(items: string[]): string {
  return `<ul class="wp-block-list rd-fonti">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
}

function sezione(corpo: string): string {
  return corpo
    .replace(/<ul\b(?![^>]*rd-fonti)([^>]*)>/gi, (_m, a: string) =>
      /class="/.test(a) ? `<ul${a.replace(/class="/, 'class="rd-fonti ')}>` : `<ul class="rd-fonti"${a}>`,
    )
    .replace(/<p([^>]*)>([\s\S]*?)<\/p>/gi, (m, attr: string, inner: string) => {
      const v = voci(inner);
      if (!v) return m;
      return (v.intro ? `<p${attr}>${v.intro}</p>` : '') + elenco(v.items);
    });
}

export function fontiInElenco(html: string): string {
  if (!html) return html;
  let out = html;
  let fatto = false;
  out = out.replace(TITOLO, (_m, titolo: string, corpo: string) => {
    fatto = true;
    return titolo + sezione(corpo);
  });
  if (fatto) return out;
  // paragrafo "Fonti: ..." senza titolo
  return out.replace(PARAGRAFO, (m, attr: string, etichetta: string, resto: string) => {
    const v = voci(resto);
    if (!v) return m;
    const cls = attr.match(/class="([^"]*)"/);
    const attrK = cls ? attr.replace(cls[0], `class="${cls[1]} rd-fonti__k"`) : `${attr} class="rd-fonti__k"`;
    const testo = etichetta.replace(/<[^>]+>/g, '').replace(/\s*:\s*$/, '').trim();
    return `<p${attrK}>${testo}</p>` + (v.intro ? `<p${attr}>${v.intro}</p>` : '') + elenco(v.items);
  });
}
