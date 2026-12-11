'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SiteDictionary } from '@/lib/i18n/dictionaries';
import EuropaMappa, { type StatoMappa } from './EuropaMappa';

/**
 * Pagina-selettore della risorsa "GPS sui lavoratori in UE".
 *
 * Due percorsi verso la scheda-paese:
 *  - mappa SVG dell'Europa, cliccabile sui paesi pubblicati (potenziamento);
 *  - <select> accessibile con tutti i paesi (percorso primario, sempre usabile).
 *
 * Entrambi navigano allo `href` gia' localizzato calcolato a monte (server).
 */

type RisorseGpsDict = SiteDictionary['risorseGps'];

export interface PaeseSelettore {
  slugCanonico: string;
  codiceISO: string;
  nome: string;
  bandiera: string;
  stato: 'completo' | 'scheda-senza-pdf' | 'in-arrivo';
  /** Path gia' localizzato verso la scheda, es. /de/ressourcen/.../italien/. */
  href: string;
}

interface SelettorePaesiClientProps {
  countries: PaeseSelettore[];
  dict: RisorseGpsDict;
  h1: string;
  /** Modalità widget incorporabile: apre la scheda su geotapp.com in nuova tab + mini-logo. */
  embed?: boolean;
  /** "v8": veste della rivista (elenco + selettore a sinistra, mappa a destra). */
  variant?: 'v8';
}

const SITE_ORIGIN = 'https://geotapp.com';

export default function SelettorePaesiClient({
  countries,
  dict,
  h1,
  embed = false,
  variant,
}: SelettorePaesiClientProps) {
  const router = useRouter();

  const go = (href: string) => {
    if (!href) return;
    if (embed) window.open(`${SITE_ORIGIN}${href}`, '_blank', 'noopener,noreferrer');
    else router.push(href);
  };

  const hrefPerIso = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of countries) m[c.codiceISO] = c.href;
    return m;
  }, [countries]);

  const statoPerIso = useMemo(() => {
    const m: Record<string, StatoMappa> = {};
    for (const c of countries) {
      m[c.codiceISO] = c.stato === 'in-arrivo' ? 'in-arrivo' : 'attivo';
    }
    return m;
  }, [countries]);

  const nomePerIso = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of countries) m[c.codiceISO] = c.nome;
    return m;
  }, [countries]);

  const onMapSelect = (codiceISO: string) => go(hrefPerIso[codiceISO]);

  const onSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => go(e.target.value);

  // I paesi pubblicati per primi, poi gli "in arrivo"; entro ogni gruppo per nome.
  const ordinati = useMemo(
    () =>
      [...countries].sort((a, b) => {
        const ai = a.stato === 'in-arrivo' ? 1 : 0;
        const bi = b.stato === 'in-arrivo' ? 1 : 0;
        if (ai !== bi) return ai - bi;
        return a.nome.localeCompare(b.nome);
      }),
    [countries],
  );

  if (variant === 'v8' && !embed) {
    return (
      <div className="eu-sel">
        <div>
          {/* Selettore accessibile: percorso primario, sempre usabile da tastiera. */}
          <div className="rs-fld">
            <label htmlFor="selettore-paese">{dict.scegliPaese}</label>
            <select id="selettore-paese" className="rs-in" defaultValue="" onChange={onSelectChange}>
              <option value="" disabled>{dict.scegliPaese}</option>
              {ordinati.map((c) => {
                const inArrivo = c.stato === 'in-arrivo';
                return (
                  <option key={c.slugCanonico} value={c.href} disabled={inArrivo}>
                    {c.nome}{inArrivo ? ` (${dict.inArrivo})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
          {/* Lista paesi nell'HTML: fallback crawlabile della mappa (fix 16/07/2026),
              instrada l'autorita' interna a ogni scheda-paese. */}
          <nav aria-label={h1}>
            <ul className="eu-list">
              {[...countries].sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => (
                <li key={c.slugCanonico}><Link href={c.href}>{c.nome}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        <div>
          <EuropaMappa
            v8
            statoPerIso={statoPerIso}
            nomePerIso={nomePerIso}
            inArrivoLabel={dict.inArrivo}
            onSelezione={onMapSelect}
            ariaLabel={dict.scegliPaese}
          />
          {/* Attribuzione richiesta dalla licenza CC BY-SA 3.0. */}
          <p className="eu-credit">
            {dict.mappaFonte}{' '}
            <a href="https://github.com/flekschas/simple-world-map" target="_blank" rel="noopener noreferrer nofollow">simple-world-map</a>{' '}
            {dict.mappaDi} Fritz Lekschas,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer nofollow">CC BY-SA 3.0</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className={`container mx-auto max-w-6xl px-4 ${embed ? 'relative py-6 pb-12' : 'py-12 md:py-16'}`}>
      {/* Fuori dall'embed titolo e introduzione stanno gia' nella testata della pagina: qui non si ripetono. */}
      {embed && (
        <header className="mb-6 text-center">
          <h1 className="font-bold text-slate-900 max-w-3xl mx-auto text-xl md:text-2xl mb-1">{h1}</h1>
        </header>
      )}

      {/* Selettore accessibile: percorso primario, sempre usabile da tastiera. */}
      <div className="mb-10 max-w-md mx-auto">
        <label
          htmlFor="selettore-paese"
          className="block text-sm font-semibold text-slate-700 mb-2"
        >
          {dict.scegliPaese}
        </label>
        <select
          id="selettore-paese"
          defaultValue=""
          onChange={onSelectChange}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-[#22B573] focus:outline-none focus:ring-2 focus:ring-[#22B573]/40"
        >
          <option value="" disabled>
            {dict.scegliPaese}
          </option>
          {ordinati.map((c) => {
            const inArrivo = c.stato === 'in-arrivo';
            return (
              <option key={c.slugCanonico} value={c.href} disabled={inArrivo}>
                {c.bandiera} {c.nome}
                {inArrivo ? ` (${dict.inArrivo})` : ''}
              </option>
            );
          })}
        </select>
      </div>

      {/* Mappa SVG: potenziamento visivo, cliccabile sui paesi pubblicati.
          Su desktop occupa la fascia larga (max-w-5xl); su mobile w-full la
          rimpicciolisce per restare dentro lo schermo. */}
      <div className="mb-4 max-w-5xl mx-auto">
        <EuropaMappa
          statoPerIso={statoPerIso}
          nomePerIso={nomePerIso}
          inArrivoLabel={dict.inArrivo}
          onSelezione={onMapSelect}
          ariaLabel={dict.scegliPaese}
        />
      </div>

      {/* Attribuzione richiesta dalla licenza CC BY-SA 3.0. */}
      <p className="text-center text-xs text-slate-400">
        {dict.mappaFonte}{' '}
        <a
          href="https://github.com/flekschas/simple-world-map"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline underline-offset-2 hover:text-slate-600"
        >
          simple-world-map
        </a>{' '}
        {dict.mappaDi} Fritz Lekschas,{' '}
        <a
          href="https://creativecommons.org/licenses/by-sa/3.0/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline underline-offset-2 hover:text-slate-600"
        >
          CC BY-SA 3.0
        </a>
      </p>

      {/* Mini-logo stile Google Maps: brand inamovibile nell'iframe. */}
      {embed && (
        <a
          href={`${SITE_ORIGIN}/risorse/gps-lavoratori-ue/`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-slate-200 shadow px-2.5 py-1 text-xs font-bold text-slate-800 hover:shadow-md"
        >
          <img src="/FaviconGeoTapp.png" alt="" aria-hidden="true" width={16} height={16} className="rounded" />
          GeoTapp
        </a>
      )}
    </main>
  );
}
