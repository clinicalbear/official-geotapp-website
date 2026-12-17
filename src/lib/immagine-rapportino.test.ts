import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { immagineRapportino, LINGUE_RAPPORTINO } from './immagine-rapportino';
import { renderV8Html, type V8Model } from './v8/render';
import verifier from '@/content/v8/verifier.json';
import flow from '@/content/v8/flow.json';

describe('rapportino di esempio', () => {
  it('ha un file per ogni lingua, e l\'inglese per le varianti', () => {
    for (const l of LINGUE_RAPPORTINO) expect(existsSync(`public${immagineRapportino(l)}`)).toBe(true);
    expect(immagineRapportino('en-gb')).toBe('/rapportino-esempio/en.webp');
  });
  it.each([['verifier', verifier], ['flow', flow]])('%s lo mostra nella lingua della pagina', (_n, m) => {
    const model = m as unknown as V8Model;
    const html = model.segments.map((s) => ('html' in s ? s.html : '')).join('');
    expect(renderV8Html(html, model, 'de')).toContain('src="/rapportino-esempio/de.webp"');
    expect(html).not.toContain('verifier-report');
  });
});
