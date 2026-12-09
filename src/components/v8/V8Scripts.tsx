'use client';

/**
 * Carica gli script vanilla della v8 dopo l'idratazione, uno dopo l'altro:
 * vendor/gsap, vendor/ScrollTrigger, vendor/lenis, main.js e poi quelli che la
 * pagina chiede con <V8Js src="...">. Tutto da /v8/, nessun file esterno.
 *
 * Gli script si agganciano al DOM della pagina una volta sola: un cambio di
 * pagina senza ricarica (Link di Next, router.push) li lascerebbe legati alla
 * pagina vecchia (orologio di lettura fermo, quadranti spenti). Per questo il
 * sito naviga a ricarica completa: i clic sui link interni vanno a
 * location.assign, e se il percorso cambia comunque senza ricarica la pagina
 * si ricarica.
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const BASE = ['vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'vendor/lenis.min.js', 'main.js'];

function load(src: string): Promise<void> {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = `/v8/${src}`;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.body.appendChild(s);
  });
}

/** Link interno che porta a un'altra pagina: da aprire con ricarica completa. */
function internalTarget(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return null;
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download') || a.getAttribute('rel')?.includes('external')) return null;
  let url: URL;
  try { url = new URL(a.href, window.location.href); } catch { return null; }
  if (url.origin !== window.location.origin) return null;
  // stessa pagina, solo ancora: lo scorrimento lo gestisce il browser
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return url.href;
}

export default function V8Scripts() {
  const pathname = usePathname();
  const first = useRef(pathname);

  useEffect(() => {
    const w = window as unknown as { __v8Loaded?: boolean; __v8Nav?: boolean };
    if (!w.__v8Nav) {
      w.__v8Nav = true;
      document.addEventListener('click', (e) => {
        const href = internalTarget(e);
        if (!href) return;
        e.preventDefault();
        window.location.assign(href);
      }, true);
    }
    if (w.__v8Loaded) return;
    w.__v8Loaded = true;
    const extra = Array.from(document.querySelectorAll<HTMLElement>('[data-v8-js]'))
      .map((el) => el.dataset.v8Js || '')
      .filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const src of [...BASE, ...extra]) await load(src);
      document.documentElement.classList.add('v8-js');
    })();
  }, []);

  // cambio di pagina senza ricarica (router.push, ritorno indietro): si ricarica
  useEffect(() => {
    if (pathname !== first.current) window.location.reload();
  }, [pathname]);

  return null;
}
