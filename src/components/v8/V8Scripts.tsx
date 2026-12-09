'use client';

/**
 * Carica gli script vanilla della v8 dopo l'idratazione, uno dopo l'altro:
 * vendor/gsap, vendor/ScrollTrigger, vendor/lenis, main.js e poi quelli che la
 * pagina chiede con <V8Js src="...">. Tutto da /v8/, nessun file esterno.
 * Il sito naviga a ricarica completa: ogni pagina li carica una volta.
 */
import { useEffect } from 'react';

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

export default function V8Scripts() {
  useEffect(() => {
    const w = window as unknown as { __v8Loaded?: boolean };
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
  return null;
}
