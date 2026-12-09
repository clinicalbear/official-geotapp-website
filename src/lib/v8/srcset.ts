/** srcset delle foto condivise, per i componenti che scrivono <img> in JSX. */
export function srcsetV8(src: string): { srcSet?: string; sizes?: string } {
  const m = /^\/v8\/shared\/img\/(\d\d-[a-z-]+)\.webp$/.exec(src);
  if (!m) return {};
  const b = `/v8/shared/img/${m[1]}`;
  return { srcSet: `${b}-768.webp 768w, ${b}-1280.webp 1280w, ${b}.webp 1920w`, sizes: '100vw' };
}
