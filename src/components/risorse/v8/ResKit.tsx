/**
 * Mattoni comuni delle pagine "Risorse" nella veste v8 (prototipo
 * pagine-risorse.css): testata con folio, foto, sezione, chiusura verde.
 * Server components, nessun JS: gli effetti li fa main.js sulle classi.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { v8DefaultVars } from '@/lib/v8/render';
import V8Page from '@/components/v8/V8Page';
import { V8Css } from '@/components/v8/V8Js';
import ResToc from './ResToc';
import homeModel from '@/content/v8/home.json';
import ui from '@/content/v8/risorse.json';
import type { V8Model } from '@/lib/v8/render';

const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

/** Quadrante del folio (identico al prototipo). */
export function MDial() {
  return (
    <svg className="mdial" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F6F2E9" stroke="#8C6E40" strokeWidth="2" />
      {TICKS.map((a) => (
        <line key={a} x1="24" y1="3.6" x2="24" y2={a % 90 === 0 ? 6.6 : 4.9} stroke="#191714" strokeWidth={a % 90 === 0 ? 1.1 : 0.5} transform={`rotate(${a} 24 24)`} />
      ))}
      <line x1="24" y1="24" x2="24" y2="12" stroke="#191714" strokeWidth="2.2" strokeLinecap="round" transform="rotate(300 24 24)" />
      <line x1="24" y1="24" x2="24" y2="7" stroke="#C2583A" strokeWidth="1.5" strokeLinecap="round" transform="rotate(60 24 24)" />
      <circle cx="24" cy="24" r="2" fill="#C2583A" />
    </svg>
  );
}

export function resUi(locale: string, key: 'page'): string {
  const s = ui.strings as Record<string, Record<string, string>>;
  const l = locale.split('-')[0];
  return s[l]?.[key] ?? s.en[key] ?? s.it[key];
}

export const ARROW = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
);

export function ResBtn({ href, children, line, onClick }: { href: string; children: ReactNode; line?: boolean; onClick?: never }) {
  const cls = line ? 'btn btn--line' : 'btn btn--terra';
  return href.startsWith('#') || href.startsWith('http') || href.startsWith('/api')
    ? <a className={cls} href={href}>{children} {ARROW}</a>
    : <Link className={cls} href={href}>{children} {ARROW}</Link>;
}

/** Sul sito vero tutta la pagina vive dentro .page-ris (nel prototipo e' la classe del body). */
export function ResPage({ locale, children, closing = true }: { locale: AppLocale; children: ReactNode; closing?: boolean }) {
  const model: V8Model = { ...(homeModel as unknown as V8Model), segments: [], css: [], js: [] };
  return (
    <div className="page-ris">
      <V8Css href="pagine-risorse.css" />
      <V8Css href="next-risorse.css" />
      {children}
      {closing ? <V8Page model={model} locale={locale} vars={v8DefaultVars(locale)} /> : null}
    </div>
  );
}

/** Testata: folio, etichetta, titolo, sommario, pulsanti. */
export function ResTop({ locale, n, title, sum, acts, occ, note, sheet }: {
  locale: AppLocale; n: number; title: ReactNode; sum?: ReactNode; acts?: ReactNode; occ?: string; note?: ReactNode; sheet?: boolean;
}) {
  const dict = getDictionary(locale);
  const issue = v8DefaultVars(locale).issue;
  const label = occ ?? dict.navbar.resources;
  return (
    <header className="rs-top" data-hero>
      <div className="wrap">
        <div className="folio rs-folio">
          <MDial />
          <span>GeoTapp · {issue}</span>
          <Link href={localizePath('/risorse/', locale)}>{dict.navbar.resources}</Link>
          <span>{sheet ? resString(locale, 'sheet') : resUi(locale, 'page')} {String(n).padStart(2, '0')}</span>
        </div>
        <div className="rs-head rs-head--one">
          <div>
            <span className="rs-occ hero__fade">{label}</span>
            <h1 className="rs-h1"><span className="mask"><span className="ln">{title}</span></span></h1>
            {sum ? <p className="rs-sum hero__fade">{sum}</p> : null}
            {note ? <p className="rs-note hero__fade">{note}</p> : null}
            {acts ? <div className="rs-acts hero__fade">{acts}</div> : null}
          </div>
        </div>
      </div>
    </header>
  );
}

export function ResSec({ children, line, id, className }: { children: ReactNode; line?: boolean; id?: string; className?: string }) {
  return (
    <section className={`rs-sec${line ? ' rs-sec--line' : ''}${className ? ` ${className}` : ''}`} id={id}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export function ResPhoto({ src, alt, width = 2400, height = 1029 }: { src: string; alt: string; width?: number; height?: number }) {
  return (
    <figure className="rs-photo" data-reveal-photo>
      <div className="wrap"><div className="ph">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={width} height={height} style={{ objectPosition: '50% 50%' }} />
      </div></div>
    </figure>
  );
}

/** Altre risorse (colonna destra delle pagine lunghe), dal dizionario dell'hub gia' tradotto. */
const OTHERS = [
  { key: 'gps', path: '/risorse/gps-lavoratori-ue/' },
  { key: 'gpsPresenze', path: '/risorse/gps-presenze-senza-tracciamento/' },
  { key: 'dossier', path: '/risorse/dossier-conformita/' },
  { key: 'autovalutazione', path: '/risorse/autovalutazione-dati-dipendenti/' },
  { key: 'generatore', path: '/risorse/generatore-informativa-gps/' },
] as const;

export function resString(locale: string, key: 'toc' | 'other' | 'sheet'): string {
  const s = ui.strings as Record<string, Record<string, string>>;
  const l = locale.split('-')[0];
  return s[l]?.[key] ?? s.en[key] ?? s.it[key];
}

/** Pagina di lettura lunga: indice | testo | altre risorse (prototipo .rs-wrap). */
export function ResLong({ locale, toc, children, current }: {
  locale: AppLocale; toc: { id: string; label: string }[]; children: ReactNode; current?: string;
}) {
  const hub = getDictionary(locale).risorseHub;
  const others = OTHERS.filter((o) => !current || !o.path.startsWith(current)).slice(0, 5);
  return (
    <div className="wrap rs-wrap">
      <ResToc title={resString(locale, 'toc')} items={toc} />
      <article className="rs-txt">{children}</article>
      <aside className="rs-end">
        <div className="rs-end__in">
          <p className="rs-toc__h">{resString(locale, 'other')}</p>
          <ul>
            {others.map((o) => (
              <li key={o.key}><Link href={localizePath(o.path, locale)}>{hub.cards[o.key].title}</Link></li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
