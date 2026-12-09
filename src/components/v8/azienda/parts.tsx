/**
 * Pezzi comuni delle pagine "azienda" della v8: folio, freccia, chiusura verde.
 * Sono componenti senza stato: si usano sia nelle pagine server sia in quelle client.
 */
import type { ReactNode } from 'react';
import V8Closing from '@/components/v8/V8Closing';
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';
import { TrialTrack } from './Interactive';
import { az, issueLabel, pageNo } from '@/lib/v8/azienda';

export function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
  );
}

export function ArrowOut() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" /></svg>
  );
}

/** Il filetto di testa di ogni pagina: "GeoTapp · Dicembre 2026 | sezione | Pag. 01" */
export function Folio({ locale, name, n, first = false, rv = true, className = '' }: { locale: string; name: string; n: number; first?: boolean; rv?: boolean; className?: string }) {
  return (
    <div className={`folio az-folio rd-side${className ? ` ${className}` : ''}`} {...(rv && !first ? { 'data-rv': '' } : {})}>
      <span>{first ? `GeoTapp · ${issueLabel(locale)}` : name}</span>
      <span>{first ? name : ''}</span>
      <span>{pageNo(locale, n)}</span>
    </div>
  );
}

/** Contenitore delle pagine azienda: porta la classe `page-az` che il prototipo metteva sul body. */
export function PageAz({ children }: { children: ReactNode }) {
  return <div className="page-az" style={{ display: 'contents' }}>{children}</div>;
}

/** La chiusura verde standard ("Provalo su una squadra vera, per due settimane."), testi gia' tradotti della home. */
export function AzClosing({ locale, source }: { locale: string; source?: string }) {
  return (
    <>
    {source ? <TrialTrack source={source} locale={locale} /> : null}
    <V8Closing
      title={<span dangerouslySetInnerHTML={{ __html: az(locale, 'clT') }} />}
      text={<span dangerouslySetInnerHTML={{ __html: az(locale, 'clP') }} />}
      cta={az(locale, 'clC')}
      href={localizePath('/trial', locale as AppLocale)}
    />
    </>
  );
}
