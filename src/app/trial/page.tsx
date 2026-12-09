/**
 * Prova gratuita nella veste v8 (prototipo prova.html). Il modulo vero (Turnstile, honeypot,
 * settore obbligatorio con la spiegazione, payload, eventi analytics, POST al CRM) e'
 * TrialForm.tsx, invariato nel comportamento; qui la testata, la striscia stampa e le
 * recensioni. La rotta [locale]/trial riesporta questo default.
 */
import Link from 'next/link';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { localizePath } from '@/lib/i18n/locale-routing';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { v8DefaultVars } from '@/lib/v8/render';
import { V8Css } from '@/components/v8/V8Js';
import V8Hero, { ARROW } from '@/components/v8/prodotti/V8Hero';
import V8PressStrip from '@/components/v8/prodotti/V8PressStrip';
import V8Reviews from '@/components/v8/prodotti/V8Reviews';
import TrialForm, { TrialFaq } from './TrialForm';

export default async function TrialPage({ params }: { params?: Promise<{ locale?: string }> }) {
  let locale: AppLocale = DEFAULT_LOCALE;
  try {
    const p = await params;
    if (p?.locale) locale = p.locale as AppLocale;
  } catch {
    /* rotta senza lingua */
  }
  const dict = getDictionary(locale);
  const d = dict.trial;
  const issue = v8DefaultVars(locale).issue;
  // "14 giorni gratis. Nessuna carta." si spezza in due righe solo dove il testo ha due frasi.
  const parts = d.page_title.split('. ');
  const title = parts.length > 1 ? `${parts[0]}.` : d.page_title;
  const em = parts.length > 1 ? parts.slice(1).join('. ') : undefined;
  return (
    <>
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-prodotti.css" />
      <V8Hero kicker={d.badge} issue={issue} title={title} em={em} sub={d.page_subtitle}>
        <a className="btn btn--terra" href="#trial-form">{d.form_submit_simple}{ARROW}</a>
        <Link className="btn btn--line" href={localizePath('/pricing/', locale)}>{dict.navbar.pricing}</Link>
      </V8Hero>
      <TrialForm issue={issue} />
      <V8PressStrip locale={locale} />
      <V8Reviews locale={locale} issue={issue} />
      <TrialFaq issue={issue} />
    </>
  );
}
