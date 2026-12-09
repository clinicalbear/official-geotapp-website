/**
 * Segnaposto: dice a V8Scripts quali script della v8 servono a questa pagina
 * (es. "settori.js"). Gli script partono in ordine dopo gsap, ScrollTrigger,
 * lenis e main.js. Per i fogli di stile della pagina si usa <V8Css>.
 */
export function V8Js({ src }: { src: string }) {
  return <span hidden data-v8-js={src} />;
}

/** Foglio di stile della v8 per questa pagina; React lo porta nel <head>. */
export function V8Css({ href }: { href: string }) {
  return <link rel="stylesheet" href={`/v8/${href}`} precedence="v8-page" />;
}
