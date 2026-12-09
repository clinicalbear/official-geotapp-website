'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

/**
 * Indice della sorveglianza sul lavoro in Europa: classifica dei 39 Paesi per
 * "indice di severità" (più adempimenti obbligatori = quadro più stringente),
 * derivato dai dossier verificati. Tabella ordinabile. Nessun dato inventato.
 *
 * Vestito "direzione L": la classe globale `.tbl` (l-mockup.css) è pensata per
 * un confronto sì/no a 3 colonne (div-based grid, non <table>). Qui lo schema
 * colonne è adattato a 6 colonne per una classifica numerica (# / Paese /
 * Indice / Obblighi / Sanzione / Scheda) via regole scopate in ./l-page.css
 * sotto .lp-risorsa-strumento .idx-tbl. La struttura resta div+grid come nel
 * mockup, con ruoli ARIA da tabella per mantenere la semantica accessibile
 * che aveva la <table> originale.
 */

export interface IndiceRow {
  codiceISO: string;
  nome: string;
  bandiera: string;
  severita: number; // 0-100
  numObblighi: number;
  totaleAdempimenti: number;
  sanzioneImporto: string;
  /** Che cosa e' quell'importo: caso GPS, caso affine o massimale di legge. */
  sanzioneQualifica: string;
  /** Stima in euro dell'importo, solo per ordinare (mai mostrata). */
  sanzioneVal: number;
  href: string;
}

export interface IndiceLabels {
  colPaese: string;
  colIndice: string;
  colObblighi: string;
  colSanzione: string;
  scheda: string;
}

type SortKey = 'severita' | 'nome' | 'numObblighi' | 'sanzione';

export default function IndiceSorveglianzaClient({
  rows,
  labels,
}: {
  rows: IndiceRow[];
  labels: IndiceLabels;
}) {
  // Ordine di partenza ALFABETICO (scelta di Mike, 01/08/2026): il lettore cerca
  // prima il proprio Paese; la classifica per severità resta a un click sull'header.
  const [sort, setSort] = useState<SortKey>('nome');

  const sorted = useMemo(() => {
    const r = [...rows];
    if (sort === 'nome') r.sort((a, b) => a.nome.localeCompare(b.nome));
    else if (sort === 'numObblighi') r.sort((a, b) => b.numObblighi - a.numObblighi || b.severita - a.severita);
    else if (sort === 'sanzione') r.sort((a, b) => b.sanzioneVal - a.sanzioneVal || b.severita - a.severita);
    else r.sort((a, b) => b.severita - a.severita || a.nome.localeCompare(b.nome));
    return r;
  }, [rows, sort]);

  const Th = ({ k, children }: { k?: SortKey; children?: React.ReactNode }) => (
    <th scope="col" aria-sort={k ? (sort === k ? 'descending' : 'none') : undefined}>
      {k ? (
        <button type="button" onClick={() => setSort(k)}>
          {children}
          <span className="ar" aria-hidden="true">{sort === k ? ' ▾' : ''}</span>
        </button>
      ) : (
        children
      )}
    </th>
  );

  return (
    <div className="ix-wrap">
      <table className="ix-tab" aria-label={labels.colPaese}>
        <thead>
          <tr>
            <Th>#</Th>
            <Th k="nome">{labels.colPaese}</Th>
            <Th k="severita">{labels.colIndice}</Th>
            <Th k="numObblighi">{labels.colObblighi}</Th>
            <Th k="sanzione">{labels.colSanzione}</Th>
            <th scope="col"><span className="sr-only">{labels.scheda}</span></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={r.codiceISO}>
              <td className="n">{i + 1}</td>
              <td className="p"><span className="ix-iso">{r.codiceISO}</span>{r.nome}</td>
              <td>
                <div className="ix-bar">
                  <i><b style={{ width: `${r.severita}%` }} /></i>
                  <b>{r.severita}</b>
                </div>
              </td>
              <td>{r.numObblighi}/{r.totaleAdempimenti}</td>
              <td>
                {r.sanzioneImporto}
                {/* La cifra da sola mentiva: 29 righe su 39 mostrano un importo che
                    non viene da un caso GPS (05/08/2026). */}
                <span className="ix-q">{r.sanzioneQualifica}</span>
              </td>
              <td><Link href={r.href} style={{ textUnderlineOffset: 3 }}>{labels.scheda} &rarr;</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
