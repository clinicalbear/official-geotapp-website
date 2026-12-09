/**
 * Chiusura verde delle pagine confronti, con i testi VERI della pagina e il
 * pulsante passato dal chiamante (TrialCTALink, cosi' l'evento trial_click
 * resta quello di prima). Stesso markup di V8Closing.
 */
import type { ReactNode } from 'react';

export default function PcClosing({ title, text, children }: { title: ReactNode; text: ReactNode; children: ReactNode }) {
  return (
    <section className="closing dark v8-closing" id="chiusura">
      <div className="wrap">
        <div className="closing__top">
          <h2 className="h2" data-rv>{title}</h2>
          <div className="side" data-rv>
            <p>{text}</p>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
  );
}
