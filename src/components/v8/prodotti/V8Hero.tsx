/**
 * Testata delle pagine prodotto/prova v8 (prototipo: .pp-hero). Il titolo ha la maschera
 * che main.js anima (data-hero, .mask > .ln). Server component: nessun testo qui dentro,
 * arrivano tutti dalla pagina (dizionari).
 */
import type { ReactNode } from 'react';

export default function V8Hero({ kicker, issue, title, em, lead, sub, promo, children }: {
  kicker: ReactNode; issue?: string; title: string; em?: string; lead?: ReactNode; sub?: ReactNode; promo?: ReactNode; children?: ReactNode;
}) {
  return (
    <section className="pp-hero" data-hero="">
      <div className="wrap">
        <div className="pp-hero__top">
          <span>{kicker}</span>
          {issue ? <span>GeoTapp · {issue}</span> : null}
        </div>
        <div className="pp-hero__g">
          <div className="pp-hero__txt">
            <h1 className="pp-h1" aria-label={em ? `${title} ${em}` : title}>
              <span className="mask">
                <span className="ln">
                  {title}
                  {em ? <> <em>{em}</em></> : null}
                </span>
              </span>
            </h1>
            {lead ? <p className="pp-lead hero__fade">{lead}</p> : null}
            {sub ? <p className="pp-sub hero__fade">{sub}</p> : null}
            {promo ? <p className="pp-promo hero__fade">{promo}</p> : null}
            {children ? <div className="pp-acts hero__fade">{children}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function V8Folio({ issue, label }: { issue: string; label: ReactNode }) {
  return (
    <div className="folio">
      <span>GeoTapp · {issue}</span>
      <span>{label}</span>
    </div>
  );
}

export const ARROW = (
  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
);
