import { describe, it, expect } from 'vitest';
import { ePaginaDiCompito, ePaginaDiVendita } from './pagine-di-compito';

describe('ePaginaDiCompito', () => {
  it('riconosce il trial con e senza prefisso lingua', () => {
    expect(ePaginaDiCompito('/trial/')).toBe(true);
    expect(ePaginaDiCompito('/it/trial/')).toBe(true);
    expect(ePaginaDiCompito('/de/trial')).toBe(true);
    expect(ePaginaDiCompito('/ru/trial/')).toBe(true);
  });

  it('copre le altre pagine dove si sta facendo qualcosa', () => {
    for (const p of ['/it/abbonati/', '/login', '/en/demo/', '/it/contact/',
                     '/it/success/', '/fr/survey/', '/it/delete-account/',
                     '/verify-report/', '/it/newsletter/', '/it/pricing/', '/de/preise/', '/es/contacto/']) {
      expect(ePaginaDiCompito(p), p).toBe(true);
    }
  });

  it('lascia passare le pagine di lettura', () => {
    for (const p of ['/', '/it/', '/it/settori/pulizie/', '/blog/',
                     '/it/prezzi/', '/it/chi-siamo/', '/it/risorse/']) {
      expect(ePaginaDiCompito(p), p).toBe(false);
    }
  });

  it('non si fa ingannare da uno slug di blog che si chiama come una pagina', () => {
    expect(ePaginaDiCompito('/blog/qualcosa/demo/')).toBe(false);
    expect(ePaginaDiCompito('/it/risorse/contact/')).toBe(false);
  });
});

describe('ePaginaDiVendita', () => {
  it('home, prodotti e settori, anche coi nomi tradotti', () => {
    for (const p of ['/', '/it/', '/en-us/', '/it/products/geotapp-flow/', '/it/settori/pulizie/', '/de/branchen/sicherheit/']) {
      expect(ePaginaDiVendita(p), p).toBe(true);
    }
  });
  it('non tocca blog e pagine di lettura', () => {
    for (const p of ['/blog/', '/it/blog/', '/blog/articolo-settori/', '/it/risorse/', '/it/chi-siamo/']) {
      expect(ePaginaDiVendita(p), p).toBe(false);
    }
  });
});
