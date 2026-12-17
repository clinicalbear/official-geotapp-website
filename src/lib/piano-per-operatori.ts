import { EUR_PRICES } from '@/lib/pricing';

/**
 * Quale piano Flow regge un certo numero di operatori, e quante postazioni si pagano.
 * Stessi numeri di geotapp-crm/src/lib/plan-limits.ts (TT_SEAT_CEILING, PROMO_FINE_2026,
 * billableTtSeats): il CRM decide cosa si fattura, qui si spiega a chi legge il listino.
 */
export type PianoFlow = 'solo' | 'team' | 'business';

/** null = senza limite. Dal 17/12/2026 i tetti 5 e 15 sono permanenti: la promo regala postazioni, non alza il tetto. */
export const POSTAZIONI_PIANO: Record<PianoFlow, { tetto: number | null; tettoPromo: number | null; compresePromo: number }> = {
  solo: { tetto: 5, tettoPromo: 5, compresePromo: 1 },
  team: { tetto: 15, tettoPromo: 15, compresePromo: 3 },
  business: { tetto: null, tettoPromo: null, compresePromo: 5 },
};

const ORDINE: readonly PianoFlow[] = ['solo', 'team', 'business'];

export function pianoPerOperatori(operatori: number, promo: boolean) {
  const piano =
    ORDINE.find((p) => {
      const tetto = promo ? POSTAZIONI_PIANO[p].tettoPromo : POSTAZIONI_PIANO[p].tetto;
      return tetto === null || operatori <= tetto;
    }) ?? 'business';
  const comprese = promo ? Math.min(operatori, POSTAZIONI_PIANO[piano].compresePromo) : 0;
  return { piano, comprese, daPagare: operatori - comprese };
}

/** Gli operatori con cui parte il calcolatore e con cui si fanno gli esempi in pagina. */
export const OPERATORI_ESEMPIO = 20;

/** Postazioni a scaglioni, euro l'anno: 36 fino a 25, 30 dalla ventiseiesima. */
function postazioniEur(n: number): number {
  const { tier1MaxSeats, tier1, tier2 } = EUR_PRICES.tracker;
  return Math.min(n, tier1MaxSeats) * tier1.perSeatAnnual + Math.max(0, n - tier1MaxSeats) * tier2.perSeatAnnual;
}

/** Il conto in euro di 12 mesi: pagato in anticipo, a rate mensili, e dal secondo anno a listino. */
export function contoAnnuale(operatori: number, promo: boolean) {
  const { piano, daPagare } = pianoPerOperatori(operatori, promo);
  const flow = EUR_PRICES.flow[piano];
  const postazioni = postazioniEur(daPagare);
  return {
    piano,
    annuale: flow.annual + postazioni,
    rateMensili: flow.monthly * 12 + postazioni,
    rinnovo: flow.annual + postazioniEur(operatori),
  };
}
