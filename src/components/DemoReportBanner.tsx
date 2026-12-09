'use client';

import Link from 'next/link';
import { ShieldCheck, Download } from 'lucide-react';
import s from './modali/modali.module.css';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { trackEvent } from '@/lib/analytics';
import PastigliaStato from '@/components/PastigliaStato';
import { DEMO_REPORT_DISPONIBILE } from '@/lib/demo-report';
import { DEFAULT_LOCALE, getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';

const DEMO_REPORT_ID = 'GT-2026-0322-4472';
const DEMO_ZIP_URL =
  'https://storage.googleapis.com/geotap-v2.firebasestorage.app/reports/GT-2026-0322-4472/storico_commessa_sostituzione_quadro_22032026_v2.zip';

export default function DemoReportBanner() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const d = getDictionary(locale).home_sections.demo_banner;
  if (!DEMO_REPORT_DISPONIBILE) return null;
  // A57, prova n.2: la pastiglia "Sigillato" con icona e parola contro il
  // riquadro nudo. Si legge su `demo_report_download`, come tendenza.
  // 24/09/2026: la pastiglia si rende SEMPRE e la mostra solo il CSS
  // ([data-exp-badge='b'] .exp-badge-b in globals.css). Prima la decideva il
  // render leggendo l'attributo: il server non lo conosce, quindi per meta' dei
  // visitatori l'HTML non coincideva (React #418) e React ricostruiva tutta la
  // home nel browser, con il costo in caricamento che ne segue.

  return (
    <div className={s.demo}>
      <div className={s.demoHead}>
        <p className={s.kicker}>{d.badge}</p>
        <div className={s.demoTitleRow}>
          <span className={s.demoTitle}>{d.title}</span>
          <span className="exp-badge-b">
            <PastigliaStato stato="sigillato" locale={locale ?? DEFAULT_LOCALE} />
          </span>
        </div>
      </div>

      <dl className={s.demoGrid} style={{ margin: 0 }}>
        {[
          ['Report ID', DEMO_REPORT_ID],
          [d.field_operator, 'Mario Bianchi'],
          [d.field_intervention, (d as any).field_intervention_value ?? 'Electrical panel replacement'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className={s.demoDt}>{label}</dt>
            <dd className={s.demoDd} style={{ margin: 0 }}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={s.demoAct}>
        <a
          href={DEMO_ZIP_URL}
          download
          rel="noopener noreferrer nofollow"
          onClick={() =>
            trackEvent('demo_report_download', {
              report_id: DEMO_REPORT_ID,
              locale: locale ?? DEFAULT_LOCALE,
            })
          }
          className={`${s.btn} ${s.btnTerra}`}
        >
          <Download size={16} />
          {d.btn_download}
        </a>
        <Link
          href={localizePath('/products/geotapp-verifier', locale ?? DEFAULT_LOCALE)}
          className={`${s.btn} ${s.btnLine}`}
        >
          <ShieldCheck size={16} />
          {d.btn_verify}
        </Link>
      </div>
    </div>
  );
}
