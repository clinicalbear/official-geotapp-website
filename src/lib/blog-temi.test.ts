import { describe, it, expect } from 'vitest';
import temiDati from '@/data/blog-temi-it.json';
import { fratelli, inserisciLinkTema, risolviLinkReindirizzati, slugCorrelati, temaDelPost, type Tema } from './blog-temi';
import { eReindirizzato } from './blog-redirect';

const TEMI = temiDati as Tema[];
const tutti = TEMI.flatMap((t) => t.membri);

describe('temi del blog italiano', () => {
  it('ogni post sta in un solo tema e nessuno e\' un redirect', () => {
    const url = tutti.map((m) => m.url);
    expect(new Set(url).size).toBe(url.length);
    for (const u of url) expect(eReindirizzato(u), u).toBe(false);
  });

  it('ogni post riceve almeno un link dal testo di un altro post (anello dei fratelli)', () => {
    const entranti = new Map<string, number>();
    for (const m of tutti) for (const f of fratelli(m.url)) entranti.set(f.url, (entranti.get(f.url) ?? 0) + 1);
    const senza = tutti.filter((m) => !entranti.has(m.url) && TEMI.find((t) => t.membri.includes(m))!.membri.length > 1);
    expect(senza).toEqual([]);
  });

  it('il pilastro non linka se stesso, gli altri lo linkano dopo il secondo paragrafo', () => {
    const t = TEMI.find((x) => x.tema === 'gpsgdpr')!;
    const pil = t.pilastro.url;
    const html = '<p>uno</p><p>due</p><p>tre</p><p>quattro</p>';
    expect(inserisciLinkTema(html, pil)).not.toContain('tema-pilastro');
    const altro = t.membri.find((m) => m.url !== pil)!.url;
    const out = inserisciLinkTema(html, altro);
    expect(out.startsWith('<p>uno</p><p>due</p><p class="tema-pilastro">')).toBe(true);
    expect(out).toContain(`href="${pil}"`);
    expect(out).toContain('<p>tre</p><p>quattro</p>');
    expect(out).toMatch(/<p class="tema-fratelli">Sullo stesso tema: <a href="\/blog\/[^"]+">[^<]+<\/a>/);
    // 4 paragrafi + pilastro + fratelli + generatore (tema GPS)
    expect(out.split('<p').length - 1).toBe(7);
    expect(out).toContain('href="/it/risorse/generatore-informativa-gps/"');
  });

  it('se il pilastro e\' gia\' linkato nel testo non si aggiunge di nuovo', () => {
    const t = TEMI.find((x) => x.tema === 'informativa')!;
    const altro = t.membri.find((m) => m.url !== t.pilastro.url)!.url;
    const html = `<p>a</p><p>vedi <a href="https://geotapp.com${t.pilastro.url}">il modello</a></p><p>c</p><p>d</p>`;
    expect(inserisciLinkTema(html, altro)).not.toContain('tema-pilastro');
  });

  it('post fuori dai temi: testo intatto e nessun correlato per tema', () => {
    const html = '<p>x</p>';
    expect(inserisciLinkTema(html, '/blog/2099/01/01/nuovo/')).toBe(html);
    expect(slugCorrelati('/blog/2099/01/01/nuovo/')).toEqual([]);
    expect(temaDelPost('/blog/2099/01/01/nuovo')).toBeNull();
  });

  it('i correlati sono dello stesso tema e non ripetono i fratelli', () => {
    const t = TEMI.find((x) => x.tema === 'pulizie')!;
    const m = t.membri[5];
    const corr = slugCorrelati(m.url);
    const fr = fratelli(m.url).map((f) => f.slug);
    expect(corr.length).toBeGreaterThan(0);
    for (const s of corr) {
      expect(t.membri.some((x) => x.slug === s)).toBe(true);
      expect(fr).not.toContain(s);
      expect(s).not.toBe(m.slug);
    }
  });

  it('i link a un post reindirizzato vanno alla destinazione, e spariscono se puntano alla pagina stessa', () => {
    const bonus = '/blog/2026/05/07/bonus-digitalizzazione-pmi-2026-come-usarlo-gps/';
    const html = '<p><a href="https://geotapp.com/blog/2026/04/30/bonus-digitalizzazione-pmi-2026-gps-tracking-campo/">la guida</a></p>';
    expect(risolviLinkReindirizzati(html, bonus)).toBe('<p>la guida</p>');
    expect(risolviLinkReindirizzati(html, '/blog/2026/01/01/altro/')).toBe(`<p><a href="${bonus}">la guida</a></p>`);
    const vivo = '<p><a href="/blog/2025/11/20/geolocalizzazione-dipendenti-gdpr-guida-legale/">g</a></p>';
    expect(risolviLinkReindirizzati(vivo, bonus)).toBe(vivo);
  });

  it('eReindirizzato accetta URL assoluti e path senza slash finale', () => {
    expect(eReindirizzato('https://geotapp.com/blog/2026/04/09/app-per-impresa-di-pulizie/')).toBe(true);
    expect(eReindirizzato('/blog/2026/04/09/app-per-impresa-di-pulizie')).toBe(true);
    expect(eReindirizzato('/blog/2026/03/18/app-per-imprese-di-pulizie-timbratura-geolocalizzata-gdpr/')).toBe(false);
  });
});
