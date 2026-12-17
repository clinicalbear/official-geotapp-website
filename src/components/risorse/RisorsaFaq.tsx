import { JsonLd } from '@/components/seo/JsonLd';

export interface RisorsaFaqItem {
  q: string;
  a: string;
}

export interface RisorsaFaqProps {
  title: string;
  items: RisorsaFaqItem[];
  /** Riga di testata della v8 ("GeoTapp · Dicembre 2026 | Domande | Pag. 10"), facoltativa. */
  folio?: [string, string, string];
  /** false = niente schema FAQPage (la pagina lo emette gia' per conto suo). Default true. */
  schema?: boolean;
  /** true = domande chiuse, si aprono con un tocco (home). Il testo resta nella pagina. */
  chiusa?: boolean;
}

/**
 * Domande frequenti nella veste v8 (sezione .sec.faq del prototipo): domanda in
 * corsivo numerata, risposta sempre visibile, piu' lo schema FAQPage.
 * Server component, nessun JS. Le domande restano H3 (citabilita' nei motori AI).
 * Il blocco arriva dal dizionario o dallo schema della pagina; vuoto = niente.
 */
export default function RisorsaFaq({ title, items, folio, schema = true, chiusa = false }: RisorsaFaqProps) {
  if (!items || items.length === 0) return null;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };

  return (
    <section className="sec faq" id="faq">
      <div className="wrap">
        {folio ? (
          <div className="folio"><span>{folio[0]}</span><span>{folio[1]}</span><span>{folio[2]}</span></div>
        ) : null}
        <div className={chiusa ? 'qa qa--chiusa' : 'qa'}>
          <div className="qa__head"><h2 className="h2" data-rv>{title}</h2></div>
          <div className="qa__list">
            {items.map((it, i) => chiusa ? (
              <div className="qa__i" key={i}>
                <details>
                  <summary><h3 className="qa__q">{it.q}</h3></summary>
                  <div className="qa__a"><p>{it.a}</p></div>
                </details>
              </div>
            ) : (
              <div className="qa__i" data-rv key={i}>
                <h3 className="qa__q"><b>{String(i + 1).padStart(2, '0')}</b>{it.q}</h3>
                <div className="qa__a"><b aria-hidden="true" /><p>{it.a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {schema ? <JsonLd data={faqSchema} /> : null}
    </section>
  );
}
