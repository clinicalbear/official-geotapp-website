'use client';

import { useState, type ReactNode } from 'react';
import {
  COMPETITORS,
  FEATURE_KEYS,
  GEOTAPP_FEATURES,
  getFeatureLabel,
  getCompetitorTagline,
  type Competitor,
} from '@/content/competitors';
import { trackEvent } from '@/lib/analytics';
import Link from 'next/link';
import { yesNo } from '@/lib/v8/yesno';

interface Props {
  locale: string;
  copy: {
    chooseCompetitor: string;
    geotappCol: string;
    featureCol: string;
    pricingLabel: string; // "Da X€/utente/mese"
    pricingTrial: string; // "Trial 14gg, no carta"
    visitWebsite: string; // "Visita il sito"
    ctaTitle: string;
    ctaDesc: string;
    ctaBtn: string;
    keyDifference: string; // "La differenza chiave"
    differenceText: string; // "Solo GeoTapp produce prove..."
  };
  /** id competitor da preselezionare (es. da query string). Default = primo. */
  initialId?: string;
  /** Riga folio della sezione (server component, arriva gia' pronta). */
  folio?: ReactNode;
  /** Cio' che sta fra lo strumento e la chiusura (nastro, barra stampa). */
  children?: ReactNode;
}

// Da quando e da dove vengono i dati dei concorrenti (01/12/2026): un "no" e' cio' che non
// compare sulle loro pagine pubbliche, non una prova che la funzione non esista.
const NOTA_FONTI: Record<string, string> = {
  it: 'Dati dei concorrenti presi dalle loro pagine pubbliche (prodotto, assistenza, prezzi) il 1° dicembre 2026. «No» vuol dire che la funzione non compare su quelle pagine. Se un dato è cambiato, scrivici e lo correggiamo.',
  en: 'Competitor data taken from their public pages (product, help centre, pricing) on 1 December 2026. "No" means the feature does not appear on those pages. If something has changed, write to us and we will correct it.',
  de: 'Angaben zu den Mitbewerbern aus ihren öffentlichen Seiten (Produkt, Hilfe, Preise), Stand 1. Dezember 2026. „Nein" heißt, dass die Funktion dort nicht genannt wird. Hat sich etwas geändert, schreiben Sie uns, wir korrigieren es.',
  fr: "Données des concurrents tirées de leurs pages publiques (produit, aide, tarifs) le 1er décembre 2026. « Non » signifie que la fonction n'apparaît pas sur ces pages. Si quelque chose a changé, écrivez-nous et nous corrigerons.",
  es: 'Datos de los competidores tomados de sus páginas públicas (producto, ayuda, precios) el 1 de diciembre de 2026. «No» significa que la función no aparece en esas páginas. Si algo ha cambiado, escríbenos y lo corregimos.',
  pt: 'Dados dos concorrentes retirados das suas páginas públicas (produto, ajuda, preços) a 1 de dezembro de 2026. «Não» significa que a funcionalidade não aparece nessas páginas. Se algo mudou, escreva-nos e corrigimos.',
  nl: 'Gegevens van concurrenten van hun openbare pagina’s (product, helpcentrum, prijzen), stand 1 december 2026. „Nee" betekent dat de functie daar niet wordt genoemd. Is er iets veranderd, laat het ons weten, dan passen we het aan.',
  da: 'Konkurrenternes data er hentet fra deres offentlige sider (produkt, hjælp, priser) 1. december 2026. «Nej» betyder, at funktionen ikke står på de sider. Hvis noget har ændret sig, så skriv til os, så retter vi det.',
  sv: 'Konkurrenternas uppgifter är hämtade från deras offentliga sidor (produkt, hjälp, priser) den 1 december 2026. ”Nej” betyder att funktionen inte nämns där. Har något ändrats, skriv till oss så rättar vi det.',
  nb: 'Konkurrentenes opplysninger er hentet fra deres offentlige sider (produkt, hjelp, priser) 1. desember 2026. «Nei» betyr at funksjonen ikke står på de sidene. Hvis noe har endret seg, skriv til oss, så retter vi det.',
  el: 'Τα στοιχεία των ανταγωνιστών προέρχονται από τις δημόσιες σελίδες τους (προϊόν, υποστήριξη, τιμές) την 1η Δεκεμβρίου 2026. «Όχι» σημαίνει ότι η λειτουργία δεν αναφέρεται σε αυτές τις σελίδες. Αν κάτι έχει αλλάξει, γράψτε μας και θα το διορθώσουμε.',
};

export function DynamicComparison({ locale, copy, initialId, folio, children }: Props) {
  const initial = COMPETITORS.find((c) => c.id === initialId) ?? COMPETITORS[0];
  const [selected, setSelected] = useState<Competitor>(initial);
  const [yes, no] = yesNo(locale);

  const handleChange = (id: string) => {
    const next = COMPETITORS.find((c) => c.id === id);
    if (!next) return;
    setSelected(next);
    trackEvent('compare_competitor_change', { competitor: id, locale });
  };

  const price = selected.pricingFromEur != null
    ? copy.pricingLabel.replace('{eur}', selected.pricingFromEur.toLocaleString(locale || 'it'))
    : '';
  const mark = (v: boolean) => (
    <>
      {v ? <span className="y" aria-hidden="true">✓</span> : <span className="n" aria-hidden="true">—</span>}
      <span className="sr">{v ? yes : no}</span>
    </>
  );

  return (
    <>
      <section className="sec pc-dyn" id="strumento">
        <div className="wrap">
          {folio}
          <div className="pc-dyn__g">
            <div className="pc-dyn__side">
              <div className="pc-sel" data-rv>
                <label htmlFor="competitor-select">{copy.chooseCompetitor}</label>
                <div className="pc-sel__w">
                  <select id="competitor-select" value={selected.id} onChange={(e) => handleChange(e.target.value)}>
                    {COMPETITORS.map((c) => (
                      <option key={c.id} value={c.id}>GeoTapp vs {c.name}</option>
                    ))}
                  </select>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 6l5 5 5-5" /></svg>
                </div>
                <p className="pc-sel__t">{getCompetitorTagline(selected, locale)}</p>
                <p className="pc-sel__p">{selected.pricingFromEur != null ? price : '-'}</p>
              </div>
              <div className="pc-note pc-note--key" data-rv>
                <h3>{copy.keyDifference}</h3>
                <p>{copy.differenceText}</p>
              </div>
            </div>
            <div className="pc-dyn__main" data-rv>
              <table className="pc-t pc-t--dyn" aria-live="polite">
                <caption className="sr">{copy.featureCol}</caption>
                <thead>
                  <tr>
                    <th scope="col">{copy.featureCol}</th>
                    <th scope="col" className="c gt">{copy.geotappCol}<small>{copy.pricingTrial}</small></th>
                    <th scope="col" className="c">{selected.name}<small>{price}</small></th>
                  </tr>
                </thead>
                <tbody>
                  {FEATURE_KEYS.map((key) => {
                    const geo = GEOTAPP_FEATURES[key];
                    const comp = selected.features[key];
                    return (
                      <tr key={key} className={geo && !comp ? 'only' : undefined}>
                        <th scope="row">{getFeatureLabel(key, locale)}</th>
                        <td className="c gt">{mark(geo)}</td>
                        <td className="c">{mark(!!comp)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="pc-foot">{NOTA_FONTI[locale ?? 'it'] ?? NOTA_FONTI[(locale ?? 'it').split('-')[0]] ?? NOTA_FONTI.en}</p>
            </div>
          </div>
        </div>
      </section>

      {children}

      <section className="closing dark v8-closing" id="chiusura">
        <div className="wrap">
          <div className="closing__top">
            <h2 className="h2" data-rv>{copy.ctaTitle}</h2>
            <div className="side" data-rv>
              <p>{copy.ctaDesc}</p>
              <Link
                href={`/${locale}/trial/`}
                onClick={() => trackEvent('trial_click', { source: `dynamic_compare_${selected.id}`, locale })}
                className="btn btn--terra"
              >
                {copy.ctaBtn}{' '}
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
