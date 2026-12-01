import { NextRequest, NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { rateLimitOk, clientIp } from '@/lib/rate-limit';
import { chiaveFunnel, eventoFunnel, pulisci } from '@/lib/funnel-conteggio';

/**
 * Contatore dell'imbuto del trial, senza cookie (01/12/2026).
 * Perche' esiste e cosa manda il browser: src/lib/funnel-conteggio.ts.
 *
 * Stesso schema del contatore del consenso (api/consent): una chiave KV per
 * evento, valore vuoto, il conteggio sta nel nome. Stesso namespace
 * CONSENT_STATS, prefisso `f:` (il consenso usa `e:`, i video `v:`).
 * Nessun IP scritto: arriva come in ogni richiesta e serve in memoria al
 * rate limit. Nessun user-agent scritto: serve solo a scartare i bot.
 *
 * Tetto: 1000 scritture KV al giorno sul piano Free, condivise con consenso e
 * video. L'imbuto ne fa decine. Se la put fallisce si perde il conteggio,
 * non la pagina.
 */

type KvLike = {
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

const BOT = /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|lighthouse|python|curl|wget|httpclient|scrapy/i;

export async function POST(req: NextRequest) {
  // Una persona fa al massimo 6-7 eventi dell'imbuto: 30 al minuto e' largo.
  if (!rateLimitOk(`fn:${clientIp(req)}`, 30, 60_000)) {
    return new NextResponse(null, { status: 429 });
  }
  if (BOT.test(req.headers.get('user-agent') || '')) {
    return new NextResponse(null, { status: 204 });
  }

  let evento = '';
  let locale = '';
  let etichetta = '';
  try {
    const body = (await req.json()) as { evento?: unknown; locale?: unknown; etichetta?: unknown };
    evento = typeof body.evento === 'string' ? body.evento : '';
    locale = pulisci(body.locale, 5);
    etichetta = pulisci(body.etichetta, 40);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!eventoFunnel(evento)) {
    return new NextResponse(null, { status: 400 });
  }

  let kv: KvLike | undefined;
  try {
    const { env } = getCloudflareContext();
    kv = (env as unknown as { CONSENT_STATS?: KvLike }).CONSENT_STATS;
  } catch {
    // dev locale senza binding
  }
  if (!kv) return new NextResponse(null, { status: 204 });

  const key = chiaveFunnel(
    new Date().toISOString().slice(0, 10),
    req.headers.get('cf-ipcountry') || 'XX',
    locale,
    evento,
    etichetta,
    crypto.randomUUID(),
  );
  try {
    await kv.put(key, '', { expirationTtl: 400 * 24 * 60 * 60 });
  } catch {
    /* quota finita o KV giu': si perde il conteggio */
  }
  return new NextResponse(null, { status: 204 });
}
