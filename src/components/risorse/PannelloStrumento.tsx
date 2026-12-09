import { getPannello } from '@/lib/risorse/pannello-strumento';
import type { PannelloToolKey } from '@/lib/risorse/pannello-strumento';

/**
 * Colonna destra della griglia .tool degli strumenti risorse: titolo +
 * spiegazione di cosa fa lo strumento e perché serve. Server component,
 * testi in 11 lingue da pannello-strumento.ts.
 */
export default function PannelloStrumento({
  tool,
  locale,
  variant,
}: {
  tool: PannelloToolKey;
  locale: string;
  /** "v8": colonnetta in testa alla sezione, nella veste della rivista. */
  variant?: 'v8';
}) {
  const c = getPannello(tool, locale);
  if (variant === 'v8') {
    return (
      <aside className="rs-side" data-rv>
        <h2>{c.title}</h2>
        <p>{c.p1}</p>
        <p>{c.p2}</p>
      </aside>
    );
  }
  return (
    <aside className="tside r d1">
      <h2>{c.title}</h2>
      <p>{c.p1}</p>
      <p>{c.p2}</p>
    </aside>
  );
}
