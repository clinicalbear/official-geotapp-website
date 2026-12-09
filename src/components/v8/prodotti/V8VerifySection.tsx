/**
 * Sezione "Verifica istantanea" di Verifier (prototipo prodotto-verifier.html, riquadro di
 * caricamento) con il widget vero: testi del riquadro da getVerifierCopy (tradotti), testo
 * della colonna sinistra dal modello v8, esempio di report solo se disponibile.
 */
import type { AppLocale } from '@/lib/i18n/config';
import { getVerifierCopy } from '@/content/verifier';
import { renderV8Html, type V8Model } from '@/lib/v8/render';
import DemoReportBanner from '@/components/DemoReportBanner';
import { DEMO_REPORT_DISPONIBILE } from '@/lib/demo-report';
import VerifierDrop, { type VerifierLabels } from './VerifierDrop';

const L = (it: string, o: Record<string, string>) => (l: string) => o[l] ?? it;
const LOADING = L('Verifica in corso…', { en: 'Verifying…', de: 'Prüfung läuft…', nl: 'Controleren…', fr: 'Vérification en cours…', es: 'Verificación en curso…', pt: 'Verificação em curso…', da: 'Verificerer…', sv: 'Kontrollerar…', nb: 'Verifiserer…', el: 'Γίνεται επαλήθευση…' });
const COMPANY = L('Azienda', { en: 'Company', de: 'Unternehmen', nl: 'Bedrijf', fr: 'Entreprise', es: 'Empresa', pt: 'Empresa', da: 'Virksomhed', sv: 'Företag', nb: 'Virksomhet', el: 'Εταιρεία' });
const REPORT_ID = L('ID report', { en: 'Report ID', de: 'Bericht-ID', nl: 'Rapport-ID', fr: 'ID du rapport', es: 'ID del informe', pt: 'ID do relatório', da: 'Rapport-id', sv: 'Rapport-id', nb: 'Rapport-id', el: 'Αναγνωριστικό αναφοράς' });
const INTEGRITY = L('Integrità', { en: 'Integrity', de: 'Integrität', nl: 'Integriteit', fr: 'Intégrité', es: 'Integridad', pt: 'Integridade', da: 'Integritet', sv: 'Integritet', nb: 'Integritet', el: 'Ακεραιότητα' });
const SIGNATURE = L('Firma', { en: 'Signature', de: 'Signatur', nl: 'Handtekening', fr: 'Signature', es: 'Firma', pt: 'Assinatura', da: 'Signatur', sv: 'Signatur', nb: 'Signatur', el: 'Υπογραφή' });

export default async function V8VerifySection({ model, locale }: { model: V8Model; locale: AppLocale }) {
  const copy = await getVerifierCopy(locale);
  const lang = locale.split('-')[0];
  const labels: VerifierLabels = { loading: LOADING(lang), company: COMPANY(lang), reportId: REPORT_ID(lang), integrity: INTEGRITY(lang), signature: SIGNATURE(lang) };
  const r = (html: string) => <span dangerouslySetInnerHTML={{ __html: renderV8Html(html, model, locale) }} />;
  return (
    <section className="sec pp-sec" id="verify-online">
      <div className="wrap">
        <div className="folio">{r('{{t:ver060}}')}</div>
        <div className="pp-two">
          <div data-rv>
            <p className="pp-ey">{r('{{t:ver061}}')}</p>
            <h2 className="h2" style={{ fontSize: 'clamp(2rem,3.8vw,3.4rem)' }}>{copy.online_verify_title}</h2>
            <p className="pp-txt" style={{ marginTop: 16 }}>{copy.online_verify_desc}</p>
          </div>
          <div data-rv>
            <VerifierDrop copy={copy} labels={labels} />
            {DEMO_REPORT_DISPONIBILE && <div style={{ marginTop: 28 }}><DemoReportBanner /></div>}
          </div>
        </div>
      </div>
    </section>
  );
}
