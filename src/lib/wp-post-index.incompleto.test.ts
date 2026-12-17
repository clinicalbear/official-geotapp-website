import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCategoryIdBySlug, getPostIndex, resetWpPostIndexCache } from './wp-post-index';

// 17/12/2026: una pagina dell'archivio in timeout lasciava in copia un elenco monco.
const ORA = 60 * 60 * 1000;
let cadono = new Set<number>();
let chieste: number[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  resetWpPostIndexCache();
  cadono = new Set();
  chieste = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const page = Number(new URL(url).searchParams.get('page'));
    chieste.push(page);
    if (cadono.has(page)) throw new Error('TimeoutError');
    const post = { id: page, slug: `p${page}`, date: '2026-01-01', link: `https://geotapp.com/blog/2026/01/01/p${page}/` };
    return new Response(JSON.stringify([post]), { headers: { 'x-wp-totalpages': '4' } });
  }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const ids = async () => (await getPostIndex()).map((p) => p.id);

describe('archivio del blog con pagine che cadono', () => {
  it('un elenco incompleto si mostra ma dopo un minuto si riprova, solo per le pagine mancanti', async () => {
    cadono.add(3);
    expect(await ids()).toEqual([1, 2, 4]);
    cadono.clear();
    chieste = [];
    vi.advanceTimersByTime(61 * 1000);
    expect(await ids()).toEqual([1, 2, 3, 4]);
    expect(chieste).toEqual([3]);
  });

  it('se una pagina cade dopo, resta la sua copia precedente', async () => {
    expect(await ids()).toEqual([1, 2, 3, 4]);
    cadono = new Set([2, 4]);
    vi.advanceTimersByTime(ORA + 1000);
    await ids();
    await vi.runAllTimersAsync();
    vi.advanceTimersByTime(ORA + 1000);
    expect(await ids()).toEqual([1, 2, 3, 4]);
  });
});

describe('categorie del blog con una pagina che cade', () => {
  it('non conserva un elenco monco: alla richiesta dopo la categoria si trova', async () => {
    let cade = true;
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      const page = Number(new URL(url).searchParams.get('page'));
      if (page === 2 && cade) throw new Error('TimeoutError');
      const n = page === 1 ? 100 : 1;
      return new Response(JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: page * 1000 + i, slug: `c${page}-${i}` }))));
    }));
    expect(await getCategoryIdBySlug('c2-0')).toBeNull();
    cade = false;
    expect(await getCategoryIdBySlug('c2-0')).toBe(2000);
  });
});
