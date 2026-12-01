'use client';

import { useState } from 'react';
import { Check, X, ChevronDown } from 'lucide-react';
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
}

// Etichette accessibili del segno di spunta e della croce, per lingua (le altre ricadono sull'inglese).
const YES_NO: Record<string, [string, string]> = {
  de: ['Ja', 'Nein'],
  fr: ['Oui', 'Non'],
  es: ['Sí', 'No'],
  nl: ['Ja', 'Nee'],
  pt: ['Sim', 'Não'],
  da: ['Ja', 'Nej'],
  sv: ['Ja', 'Nej'],
  nb: ['Ja', 'Nei'],
  el: ['Ναι', 'Όχι'],
  ru: ['Да', 'Нет'],
};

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

export function DynamicComparison({ locale, copy, initialId }: Props) {
  const initial = COMPETITORS.find((c) => c.id === initialId) ?? COMPETITORS[0];
  const [selected, setSelected] = useState<Competitor>(initial);

  const handleChange = (id: string) => {
    const next = COMPETITORS.find((c) => c.id === id);
    if (!next) return;
    setSelected(next);
    trackEvent('compare_competitor_change', { competitor: id, locale });
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* Selector */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="competitor-select"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          {copy.chooseCompetitor}
        </label>
        <div className="relative">
          <select
            id="competitor-select"
            value={selected.id}
            onChange={(e) => handleChange(e.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-lg font-semibold text-slate-900 shadow-sm focus:border-[#22B573] focus:outline-none focus:ring-2 focus:ring-[#22B573]/30"
          >
            {COMPETITORS.map((c) => (
              <option key={c.id} value={c.id}>
                GeoTapp vs {c.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={20}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          {getCompetitorTagline(selected, locale)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
          <span className="font-semibold text-slate-700">
            {selected.pricingFromEur != null
              ? copy.pricingLabel.replace('{eur}', selected.pricingFromEur.toLocaleString(locale || 'it'))
              : '-'}
          </span>
        </div>
      </div>

      {/* Comparison table */}
      <div className="mb-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-4 text-left text-sm font-semibold text-slate-600 sm:px-6">
                {copy.featureCol}
              </th>
              <th className="px-4 py-4 text-center text-sm font-bold text-slate-900 sm:px-6">
                <div className="flex flex-col items-center gap-1">
                  <span className="rounded-full bg-[#22B573]/10 px-3 py-1 text-[#15803d]">
                    GeoTapp
                  </span>
                  <span className="text-xs font-normal text-slate-500">
                    {copy.pricingTrial}
                  </span>
                </div>
              </th>
              <th className="px-4 py-4 text-center text-sm font-bold text-slate-700 sm:px-6">
                <div className="flex flex-col items-center gap-1">
                  <span className="rounded-full bg-slate-100 px-3 py-1">
                    {selected.name}
                  </span>
                  <span className="text-xs font-normal text-slate-500">
                    {/* Prima era «da X€/u/mese» fisso, in italiano su tutte le lingue. */}
                    {selected.pricingFromEur != null
                      ? copy.pricingLabel.replace('{eur}', selected.pricingFromEur.toLocaleString(locale || 'it'))
                      : ''}
                  </span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {FEATURE_KEYS.map((key, i) => {
              const geo = GEOTAPP_FEATURES[key];
              const comp = selected.features[key];
              const onlyGeotapp = geo && !comp;
              return (
                <tr
                  key={key}
                  className={`border-t border-slate-100 ${
                    onlyGeotapp ? 'bg-[#22B573]/5' : ''
                  } ${i % 2 === 1 && !onlyGeotapp ? 'bg-slate-50/40' : ''}`}
                >
                  <td className="px-4 py-3 text-sm text-slate-700 sm:px-6">
                    {getFeatureLabel(key, locale)}
                  </td>
                  <td className="px-4 py-3 text-center sm:px-6">
                    {geo ? (
                      <Check
                        size={20}
                        className="inline-block text-[#15803d]"
                        aria-label={YES_NO[locale]?.[0] ?? 'yes'}
                      />
                    ) : (
                      <X
                        size={20}
                        className="inline-block text-slate-300"
                        aria-label={YES_NO[locale]?.[1] ?? 'no'}
                      />
                    )}
                  </td>
                  <td className="px-4 py-3 text-center sm:px-6">
                    {comp ? (
                      <Check
                        size={20}
                        className="inline-block text-slate-500"
                        aria-label={YES_NO[locale]?.[0] ?? 'yes'}
                      />
                    ) : (
                      <X
                        size={20}
                        className="inline-block text-slate-300"
                        aria-label={YES_NO[locale]?.[1] ?? 'no'}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mb-8 text-xs leading-relaxed text-slate-600">{NOTA_FONTI[locale ?? 'it'] ?? NOTA_FONTI[(locale ?? 'it').split('-')[0]] ?? NOTA_FONTI.en}</p>

      {/* Key difference callout */}
      <div className="mb-8 rounded-2xl border border-[#22B573]/30 bg-[#22B573]/5 p-6">
        <h3 className="mb-2 text-lg font-bold text-slate-900">
          {copy.keyDifference}
        </h3>
        <p className="text-sm leading-relaxed text-slate-700">
          {copy.differenceText}
        </p>
      </div>

      {/* CTA */}
      {/* fondo nero pieno esplicito: i gradienti vengono azzerati dallo strato L
          e il testo bianco restava su avorio, illeggibile */}
      <div className="rounded-2xl p-10 text-center" style={{ background: '#0B1736' }}>
        <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl" style={{ lineHeight: 1.05 }}>
          {copy.ctaTitle}
        </h2>
        <p className="mb-6 text-base text-slate-300">{copy.ctaDesc}</p>
        <Link
          href={`/${locale}/trial/`}
          onClick={() =>
            trackEvent('trial_click', {
              source: `dynamic_compare_${selected.id}`,
              locale,
            })
          }
          className="btn-ring"
        >
          {copy.ctaBtn}
        </Link>
      </div>
    </div>
  );
}
