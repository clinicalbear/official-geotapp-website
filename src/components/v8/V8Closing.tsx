/**
 * La chiusura verde in fondo a ogni pagina v8 (prototipo: _parts/cta.html):
 * titolo grande, una frase e il pulsante della prova. Sta nel <main> della
 * pagina, subito sopra il piede (V8Footer), che ha lo stesso fondo.
 */
import type { ReactNode } from 'react';

export default function V8Closing({ title, text, cta, href, id = 'chiusura' }: { title: ReactNode; text: ReactNode; cta: string; href: string; id?: string }) {
  return (
    <section className="closing dark v8-closing" id={id}>
      <div className="wrap">
        <div className="closing__top">
          <h2 className="h2" data-rv>{title}</h2>
          <div className="side" data-rv>
            <p>{text}</p>
            <a className="btn btn--terra" href={href} data-trial-cta="closing">
              {cta}{' '}
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
