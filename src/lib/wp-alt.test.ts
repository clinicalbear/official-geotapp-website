import { describe, expect, it } from 'vitest';
import { altNellaLingua, applicaAlt, idsSenzaAlt } from './wp-alt';
import i18nJson from '@/content/blog-alt-i18n.json';
const i18n = i18nJson as { src: Record<string, string>; alt: Record<string, Record<string, string>> };

const T = 'Titolo "dell\'articolo" & co';

describe('wp-alt', () => {
  it('non tocca un alt gia presente e non vuoto', () => {
    const h = '<img class="wp-image-5" src="a.webp" alt="Gia scritto">';
    expect(applicaAlt(h, new Map([[5, 'altro']]), T)).toBe(h);
    expect(idsSenzaAlt(h)).toEqual([]);
  });

  it('riempie alt="" con l alt_text della scheda media', () => {
    const out = applicaAlt('<img class="aligncenter wp-image-12" src="a.webp" alt="">', new Map([[12, 'Foglio ore sul tavolo']]), T);
    expect(out).toContain('alt="Foglio ore sul tavolo"');
    expect(out).not.toContain('alt=""');
  });

  it('riempie un alt mancante', () => {
    const out = applicaAlt('<img src="a.webp" class="wp-image-7">', new Map([[7, 'Cantiere']]), T);
    expect(out).toContain('alt="Cantiere"');
  });

  it('se la scheda e vuota o assente usa il titolo, con escape', () => {
    const out = applicaAlt('<img class="wp-image-9" src="a.webp" alt=""><img src="b.webp">', new Map([[9, '']]), T);
    const alt = 'alt="Titolo &quot;dell\'articolo&quot; &amp; co"';
    expect(out.split(alt).length - 1).toBe(2);
  });

  it('un alt fatto solo di spazi conta come vuoto', () => {
    expect(idsSenzaAlt('<img class="wp-image-3" alt="  ">')).toEqual([3]);
  });

  it('un alt bare (senza valore) viene riempito', () => {
    const out = applicaAlt('<img class="wp-image-4" alt src="x.webp">', new Map([[4, 'Mappa']]), T);
    expect(out).toContain('alt="Mappa"');
  });

  it('raccoglie gli id una volta sola', () => {
    const h = '<img class="wp-image-1" alt=""><img class="wp-image-1"><img class="wp-image-2" alt="ok"><img class="wp-image-3">';
    expect(idsSenzaAlt(h)).toEqual([1, 3]);
  });
});

describe('altNellaLingua', () => {
  it('senza lingua restituisce l\'alt della scheda', () => {
    expect(altNellaLingua(999999999, 'Cantiere')).toBe('Cantiere');
  });
  it('scheda sconosciuta: alt della scheda', () => {
    expect(altNellaLingua(999999999, 'Cantiere', 'de')).toBe('Cantiere');
  });
  it('lingua diversa da quella della scheda e nessuna traduzione: vuoto, cosi\' si usa il titolo', () => {
    const [id, lang] = Object.entries(i18n.src).find(([k]) => !i18n.alt[k])!;
    const altra = lang === 'de' ? 'fr' : 'de';
    expect(altNellaLingua(Number(id), 'Testo', altra)).toBe('');
    expect(altNellaLingua(Number(id), 'Testo', lang)).toBe('Testo');
  });
});
