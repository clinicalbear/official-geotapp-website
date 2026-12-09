/**
 * Demo nella veste v8 (prototipo demo.html). Il modulo vero (submitContact) e' DemoForm.tsx;
 * qui testata, striscia stampa e domande. La rotta [locale]/demo riesporta questo default.
 */
import Link from 'next/link';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { localizePath } from '@/lib/i18n/locale-routing';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { v8DefaultVars } from '@/lib/v8/render';
import { V8Css } from '@/components/v8/V8Js';
import V8Hero, { V8Folio, ARROW } from '@/components/v8/prodotti/V8Hero';
import V8PressStrip from '@/components/v8/prodotti/V8PressStrip';
import { qaMarks } from '@/components/v8/prodotti/qa-marks';
import DemoForm from './DemoForm';

export default async function DemoPage({ params }: { params?: Promise<{ locale?: string }> }) {
  let locale: AppLocale = DEFAULT_LOCALE;
  try {
    const p = await params;
    if (p?.locale) locale = p.locale as AppLocale;
  } catch {
    /* rotta senza lingua */
  }
  const dict = getDictionary(locale);
  const d = dict.demo;
  const issue = v8DefaultVars(locale).issue;
  const [qm, am] = qaMarks(locale);
  return (
    <>
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-prodotti.css" />
      <V8Hero kicker={d.badge ?? 'Demo GeoTapp, 30 Minutes'} issue={issue} title={d.page_title}
        sub={d.page_subtitle ?? 'We show you how GeoTapp eliminates hour disputes and makes every job documented and verifiable.'}>
        <a className="btn btn--terra" href="#demo-form">{d.form_submit}{ARROW}</a>
        <Link className="btn btn--line" href={localizePath('/trial/', locale)}>{dict.navbar.cta_trial}</Link>
      </V8Hero>
      <DemoForm issue={issue} />
      <V8PressStrip locale={locale} />
      <section className="sec pp-sec pp-sec--paper2">
        <div className="wrap">
          <V8Folio issue={issue} label={d.faq_title ?? 'Frequently asked questions'} />
          <div className="qa">
            <div className="qa__head"><h2 className="h2" data-rv>{d.faq_title ?? 'Frequently asked questions'}</h2></div>
            <div className="qa__list">
              {d.faq.map((item: { q: string; a: string }, i: number) => (
                <div className="qa__i" data-rv key={i}>
                  <h3 className="qa__q"><b>{qm}</b><span>{item.q}</span></h3>
                  <div className="qa__a"><b>{am}</b><p>{item.a}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
