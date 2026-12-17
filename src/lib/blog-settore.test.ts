import { describe, expect, it } from 'vitest';
import { GUIDE_SETTORE } from '@/content/settori/guide';
import { inserisciLinkSettore, settoriDelPost } from './blog-settore';

const IT = '/blog/2026/05/14/app-elettricisti-2026-gestire-squadra/';

describe('link dagli articoli alla pagina di settore', () => {
  it('la guida di un settore riceve il link col mestiere nel testo', async () => {
    const h = await inserisciLinkSettore('<p>Testo</p>', IT, 'it');
    expect(h).toContain('href="/it/settori/elettricisti/"');
    expect(h).toContain('App per elettricisti');
  });
  it('se il link c e gia non si ripete, e un articolo qualunque resta com era', async () => {
    const gia = '<p><a href="https://geotapp.com/it/settori/elettricisti/">x</a></p>';
    expect(await inserisciLinkSettore(gia, IT, 'it')).toBe(gia);
    expect(await inserisciLinkSettore('<p>a</p>', '/blog/2026/01/01/altro/', 'it')).toBe('<p>a</p>');
  });
  it('la guida legata a un Paese porta alla pagina di quel Paese', () => {
    expect(settoriDelPost('/blog/en/2026/06/01/gps-tracking-cleaners-uk-2026/', 'en')[0]).toEqual({ settore: 'pulizie', locale: 'en-gb' });
  });
  it('ogni guida di ogni lingua produce un link', async () => {
    for (const [l, settori] of Object.entries(GUIDE_SETTORE)) for (const gg of Object.values(settori)) for (const g of gg ?? []) {
      expect(await inserisciLinkSettore('', g.href, l), g.href).toMatch(/^<p class="tema-settore">.+href="\/[a-z-]+\/[a-z]+\/[a-z-]+\/"/);
    }
  }, 30_000);
});
