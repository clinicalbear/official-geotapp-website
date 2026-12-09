/**
 * Riga "folio" delle pagine confronti e legali: quadrante piccolo (le lancette
 * avanzano con la lettura, le muove pagine-confronti.js), sezione, numero della
 * rivista e pagina. Prototipo: pc-folio.
 */
import { pcIssue, pcPage } from '@/lib/v8/pc-ui';

const TICKS = Array.from({ length: 12 }, (_, i) => i);

export function Dial() {
  return (
    <svg className="mdial" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F6F2E9" stroke="#8C6E40" strokeWidth="2" />
      <circle cx="24" cy="24" r="19.5" fill="none" stroke="#191714" strokeOpacity=".5" strokeWidth=".6" />
      {TICKS.map((i) => {
        const big = i % 3 === 0;
        return <line key={i} x1="24" y1="3.6" x2="24" y2={big ? 6.6 : 5} stroke="#191714" strokeWidth={big ? 1.2 : 0.7} transform={`rotate(${i * 30} 24 24)`} />;
      })}
      <g data-dh><path d="M24 24 L24 12" stroke="#191714" strokeWidth="2.4" strokeLinecap="round" /></g>
      <g data-dm><path d="M24 26 L24 6.5" stroke="#191714" strokeWidth="1.4" strokeLinecap="round" /></g>
      <circle cx="24" cy="24" r="2" fill="#A9442A" />
    </svg>
  );
}

/** Folio di testata con il quadrante. */
export function PcFolioTop({ locale, section, page = 1 }: { locale: string; section: string; page?: number }) {
  return (
    <div className="folio pc-folio" data-pcfolio>
      <Dial />
      <span>{section}</span>
      <span>{pcIssue(locale)}</span>
      <span>{pcPage(locale, page)}</span>
    </div>
  );
}

/** Folio di sezione, senza quadrante. */
export function PcFolio({ locale, section, page }: { locale: string; section: string; page: number }) {
  return (
    <div className="folio">
      <span>{section}</span>
      <span>{pcIssue(locale)}</span>
      <span>{pcPage(locale, page)}</span>
    </div>
  );
}
