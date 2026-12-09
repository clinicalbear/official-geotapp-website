'use client';

/**
 * Le poche parti interattive delle pagine azienda che nel prototipo faceva
 * pagine-azienda.js: copia negli appunti, indice che si accende leggendo.
 * Qui sono componenti React con le etichette passate dalla pagina (nessun testo
 * scritto nel codice) e senza nessuna richiesta di rete.
 */
import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics';

export function CopyBlock({ text, label, doneLabel }: { text: string; label: string; doneLabel: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="az-copy">
      <p>{text}</p>
      <button
        type="button"
        className={ok ? 'is-ok' : undefined}
        aria-label={label}
        onClick={() => {
          if (!navigator.clipboard?.writeText) return;
          navigator.clipboard.writeText(text.trim()).then(() => {
            setOk(true);
            setTimeout(() => setOk(false), 1800);
          }, () => {});
        }}
      >
        {ok ? doneLabel : label}
      </button>
    </div>
  );
}

/** Accende nell'indice la voce del titolo che si sta leggendo (selettore `.az-toc a[data-t]` o `.pp-toc a[data-t]`). */
export function TocSpy({ selector = '.az-toc a[data-t]' }: { selector?: string }) {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(selector));
    if (!links.length) return;
    const heads = links.map((a) => document.getElementById(a.getAttribute('data-t') || ''));
    const frame = () => {
      let cur = -1;
      heads.forEach((el, i) => { if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach((a, i) => a.classList.toggle('is-on', i === cur));
    };
    window.addEventListener('scroll', frame, { passive: true });
    window.addEventListener('resize', frame);
    frame();
    return () => { window.removeEventListener('scroll', frame); window.removeEventListener('resize', frame); };
  }, [selector]);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLAnchorElement>('.az-tocm a'));
    const h = (a: HTMLAnchorElement) => () => { const d = a.closest('details'); if (d) d.open = false; };
    const hs = els.map((a) => { const f = h(a); a.addEventListener('click', f); return f; });
    return () => els.forEach((a, i) => a.removeEventListener('click', hs[i]));
  }, []);
  return null;
}

/** Conta i clic sui pulsanti di prova della pagina (quelli con data-trial-cta) come trial_click, con la sorgente della pagina. */
export function TrialTrack({ source, locale }: { source: string; locale: string }) {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-trial-cta]')) trackEvent('trial_click', { cta_source: source, cta_locale: locale });
    };
    document.addEventListener('click', on);
    return () => document.removeEventListener('click', on);
  }, [source, locale]);
  return null;
}
