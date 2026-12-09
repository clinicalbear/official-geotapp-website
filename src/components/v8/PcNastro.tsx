/** Nastro "In sintesi" della v8 (prototipo: pc-nastro): le stesse sei voci del nastro L, nella lingua della pagina. */
import { VOCI } from '@/lib/nastro-voci';
import { pcUi } from '@/lib/v8/pc-ui';

export default function PcNastro({ locale }: { locale: string }) {
  const base = locale.split('-')[0];
  const voci = VOCI[locale] ?? VOCI[base] ?? VOCI.it;
  return (
    <section className="pc-nastro" aria-label={pcUi(locale).nastroAria}>
      <ul>{voci.map((v) => <li key={v}>{v}</li>)}</ul>
    </section>
  );
}
