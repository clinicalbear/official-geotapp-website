'use client';

import { useState } from 'react';
import { Quote } from 'lucide-react';

/**
 * Footer di attribuzione + box "Cita questa pagina" per le risorse.
 * Obiettivo backlink: invita a riusare i dati CITANDO con un link dofollow.
 * Lo snippet HTML è un <a> dofollow (nessun rel="nofollow"), con anchor a tema
 * e UTM (per vedere in GA4 chi cita e manda traffico). Il backlink vive nella
 * pagina di chi incolla → autorità SEO reale verso la pagina canonica.
 */

const UTM = '?utm_source=citazione&utm_medium=referral&utm_campaign=risorse';

export interface AttribuzioneLabels {
  datiVerificati: string;
  liberoCitare: string;
  ripubblicazione: string;
  contattaci: string;
  titoloCita: string;
  formatoTesto: string;
  formatoHtml: string;
  copia: string;
  copiato: string;
  /** Etichetta della citazione HTML da incollare ("Quelle:", "Source:"...). */
  fonte: string;
}

interface Props {
  /** URL assoluto canonico della pagina (es. https://geotapp.com/it/risorse/...). */
  pageUrl: string;
  /** Anchor text a tema (es. "Calcolatore sanzioni GPS - GeoTapp"). */
  pageTitle: string;
  contactHref: string;
  labels: AttribuzioneLabels;
  anno: number;
  /** "v8": box nella veste della rivista (pagine-risorse.css). */
  variant?: 'v8';
}

export default function RisorsaAttribuzione({ pageUrl, pageTitle, contactHref, labels, anno, variant }: Props) {
  const urlUtm = `${pageUrl}${UTM}`;
  const snippetTesto = `${pageTitle} - GeoTapp. ${pageUrl}`;
  const snippetHtml = `${labels.fonte} <a href="${urlUtm}">${pageTitle} - GeoTapp</a>`;
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, which: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(which);
      setTimeout(() => setCopied((c) => (c === which ? null : c)), 1800);
    });
  };

  if (variant === 'v8') {
    return (
      <section className="rs-cite" aria-labelledby="rs-cite-h">
        <h2 id="rs-cite-h">{labels.titoloCita}</h2>
        <p>{labels.liberoCitare}</p>
        {([['testo', labels.formatoTesto, snippetTesto], ['html', labels.formatoHtml, snippetHtml]] as const).map(([which, formato, value]) => (
          <div className="sn" key={which}>
            <div>
              <span>{formato}</span>
              <button type="button" className="rs-cp" onClick={() => copy(value, which)}>
                {copied === which ? labels.copiato : labels.copia}
              </button>
            </div>
            <code>{value}</code>
          </div>
        ))}
        <p className="cp">
          <strong>© {anno} GeoTapp.</strong> {labels.datiVerificati} {labels.ripubblicazione}{' '}
          <a href={contactHref}>{labels.contattaci}</a>.
        </p>
      </section>
    );
  }

  const Snippet = ({ value, which, formato }: { value: string; which: string; formato: string }) => (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#4F5A49]">{formato}</span>
        <button
          type="button"
          onClick={() => copy(value, which)}
          className="rounded-full bg-[#8FC436] hover:bg-[#7db02e] text-[#0E0E0C] text-xs font-bold px-3 py-1 transition-colors"
        >
          {copied === which ? labels.copiato : labels.copia}
        </button>
      </div>
      <code className="block bg-white border border-[rgba(14,14,12,.18)] px-3 py-2 text-xs text-[#3B4237] break-all">
        {value}
      </code>
    </div>
  );

  return (
    <section className="attribuzione mt-12 border border-[rgba(14,14,12,.18)] bg-[var(--paper,#F2F0E9)] p-6 sm:p-7">
      <div className="flex items-center gap-2 mb-1">
        <span className="inline-flex h-9 w-9 items-center justify-center bg-[#8FC436]/15 text-[#0E0E0C]">
          <Quote size={18} />
        </span>
        <h2 className="text-lg text-[#0E0E0C]">{labels.titoloCita}</h2>
      </div>
      <p className="text-sm text-[#4A5244] leading-relaxed mb-4">{labels.liberoCitare}</p>

      <div className="space-y-3">
        <Snippet value={snippetTesto} which="testo" formato={labels.formatoTesto} />
        <Snippet value={snippetHtml} which="html" formato={labels.formatoHtml} />
      </div>

      <p className="mt-4 pt-3 border-t border-[rgba(14,14,12,.14)] text-xs text-[#4F5A49] leading-relaxed">
        <span className="font-semibold text-[#3B4237]">© {anno} GeoTapp.</span> {labels.datiVerificati}{' '}
        {labels.ripubblicazione}{' '}
        <a href={contactHref} className="text-[#0E0E0C] underline underline-offset-2 hover:text-[#557d18]">
          {labels.contattaci}
        </a>
        .
      </p>
    </section>
  );
}
