/**
 * L'imbuto del trial contato senza cookie (01/12/2026, chiesto da Mike).
 *
 * PERCHE': dall'11/11/2026 il consenso si chiede in tutti i paesi e GA4 vede
 * solo chi accetta. Nei 14 giorni dopo: 41 consensi su 1.439 comparse del
 * banner, `trial_click` 0 in GA4 mentre il CRM registrava due trial veri.
 * L'imbuto in GA4 non si legge piu'.
 *
 * COME: ogni evento `trial_*` dell'imbuto va anche a /api/funnel/, che scrive
 * una chiave KV per evento, come il contatore del consenso e quello dei video.
 * Viaggiano solo il nome dell'evento, la lingua e un'etichetta corta (il CTA
 * d'origine, o il codice d'errore). Nessun cookie, nessun identificatore,
 * nessun IP salvato, niente a Google. Si conta l'evento, non la persona.
 *
 * Scelta di Mike del 01/12/2026: contatore nostro, NON Measurement Protocol
 * verso GA4 (avrebbe richiesto la dichiarazione legale di GA4 e la cookie
 * policy riscritta, che oggi presenta Analytics solo con consenso).
 *
 * Lettura: `fetch_funnel_stats.py` nella skill /google.
 */

/** Gli eventi contati. Gli altri `trial_*` (scroll) non servono all'imbuto. */
export const EVENTI_FUNNEL = [
  'trial_click',
  'trial_page_view',
  'trial_form_start',
  'trial_form_submit',
  'trial_form_success',
  'trial_form_error',
  'trial_form_abandon',
] as const;

export type EventoFunnel = (typeof EVENTI_FUNNEL)[number];

export function eventoFunnel(nome: string): nome is EventoFunnel {
  return (EVENTI_FUNNEL as readonly string[]).includes(nome);
}

/** Solo minuscole, cifre, `_` e `-`: i due punti romperebbero la chiave. */
export function pulisci(valore: unknown, max: number): string {
  if (typeof valore !== 'string') return '';
  return valore.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, max);
}

/**
 * Etichetta dell'evento: il codice per gli errori, il CTA d'origine per il
 * resto. Mai testo libero scritto dall'utente.
 */
export function etichettaFunnel(evento: string, params?: Record<string, string | number>): string {
  if (!params) return '';
  if (evento === 'trial_form_error') return pulisci(params.error, 40);
  return pulisci(params.cta_source, 40);
}

/** `f:<giorno>:<paese>:<lingua>:<evento>:<etichetta>:<uuid>` */
export function chiaveFunnel(
  giorno: string,
  paese: string,
  lingua: string,
  evento: EventoFunnel,
  etichetta: string,
  uuid: string,
): string {
  const p = (paese || 'XX').replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase() || 'XX';
  const l = pulisci(lingua, 5) || 'xx';
  return `f:${giorno}:${p}:${l}:${evento}:${etichetta || '-'}:${uuid}`;
}

/** Manda il conteggio dal browser. Non deve mai rompere la pagina. */
export function contaFunnel(evento: string, params?: Record<string, string | number>): void {
  if (typeof window === 'undefined' || !eventoFunnel(evento)) return;
  try {
    const lingua = String(params?.cta_locale ?? params?.locale ?? '').toLowerCase();
    const corpo = JSON.stringify({ evento, locale: lingua, etichetta: etichettaFunnel(evento, params) });
    // La barra finale ci vuole: con `trailingSlash: true` /api/funnel fa 308, e un
    // reindirizzamento su un beacon mandato mentre la pagina si chiude (il clic sul
    // CTA, l'abbandono) e' un conteggio perso.
    const dati = new Blob([corpo], { type: 'application/json' });
    if (navigator.sendBeacon?.('/api/funnel/', dati)) return;
    void fetch('/api/funnel/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: corpo,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* un conteggio perso non deve rompere la pagina */
  }
}
