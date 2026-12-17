import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from './middleware';

const vai = async (percorso: string) => {
  const res = await middleware(new NextRequest(`https://geotapp.com${percorso}`));
  const dove = res.headers.get('location');
  return { stato: res.status, dove: dove ? dove.replace('https://geotapp.com', '') : null };
};

describe('indirizzi del listino che davano 404', () => {
  it.each([
    ['/prezzi/', '/it/pricing/'],
    ['/prezzi', '/it/pricing/'],
    ['/it/prezzi/', '/it/pricing/'],
    ['/prezzi/?utm_source=x', '/it/pricing/?utm_source=x'],
    ['/preise/', '/de/preise/'],
    ['/tarieven/', '/nl/tarieven/'],
    ['/tarifs/', '/fr/tarifs/'],
    ['/precios/', '/es/precios/'],
    ['/precos/', '/pt/precos/'],
  ])('%s porta a %s', async (da, a) => {
    expect(await vai(da)).toEqual({ stato: 308, dove: a });
  });

  it('le pagine vere del listino non vengono toccate', async () => {
    for (const p of ['/it/pricing/', '/de/preise/', '/fr/tarifs/', '/es/precios/']) {
      expect((await vai(p)).dove).toBeNull();
    }
  });
});
