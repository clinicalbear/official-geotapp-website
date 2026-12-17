import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/** Dal 09 al 17/12/2026 la pagina prezzi e' rimasta online senza i suoi fogli di stile. */
describe('fogli di stile v8', () => {
  it.each([
    ['src/app/pricing/PricingContent.tsx', 'pagine-prodotti.css'],
    ['src/app/pricing/PricingContent.tsx', 'next-prodotti.css'],
    ['src/components/RegionalNote.tsx', 'pagine-risorse.css'],
  ])('%s collega %s', (file, css) => {
    expect(readFileSync(file, 'utf8')).toContain(`<V8Css href="${css}" />`);
  });
});
