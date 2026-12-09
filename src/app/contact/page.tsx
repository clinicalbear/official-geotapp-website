'use client';

import { FormEvent, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  DEFAULT_LOCALE,
  getLocaleFromPathname,
  localizePath,
} from '@/lib/i18n/locale-routing';
import { submitContact } from '@/lib/api';
import { Arrow, AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { V8Css } from '@/components/v8/V8Js';
import { az } from '@/lib/v8/azienda';
import { srcsetV8 } from '@/lib/v8/srcset';

export default function ContactPage() {
  const pathname = usePathname();
  const currentLocale = getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE;
  const dict = getDictionary(currentLocale).contact;
  const press = getDictionary(currentLocale).stampa;
  const nav = getDictionary(currentLocale).navbar;
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    sector: '',
    company: '',
    email: '',
    reason: '',
    message: '',
  });

  const isValid = (v: string) => v.trim().length > 0;

  // Dopo il primo tentativo d'invio i campi vuoti si segnano (classe is-bad).
  const bad = (value: string) => (submitted && !isValid(value) ? ' is-bad' : '');

  const allFieldsValid = () =>
    Object.values(formData).every((v) => isValid(v));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (!allFieldsValid()) return;
    setStatus(null);
    setLoading(true);
    try {
      await submitContact({ ...formData, language: currentLocale });
      setStatus({ type: 'success', text: dict.success });
      setFormData({
        firstName: '',
        lastName: '',
        sector: '',
        company: '',
        email: '',
        reason: '',
        message: '',
      });
      setSubmitted(false);
    } catch {
      setStatus({ type: 'error', text: dict.error });
    } finally {
      setLoading(false);
    }
  };

  const h1 = dict.title.replace(/<span[^>]*>/g, '<em>').replace(/<\/span>/g, '</em>');
  const f = dict.form;
  return (
    <PageAz>
      <V8Css href="pagine-azienda.css" />
      <section className="az-top"><div className="wrap">
        <Folio locale={currentLocale} name={nav.contact} n={3} first />
        <div className="az-head"><div>
          <span className="az-occ" data-rv="">{nav.contact}</span>
          <h1 className="az-h1" data-rv="" dangerouslySetInnerHTML={{ __html: h1 }} />
          <p className="az-sum" data-rv="">{dict.subtitle}</p>
          <div className="az-acts" data-rv="">
            <a className="btn btn--terra" href={localizePath('/trial/', currentLocale)}>{nav.cta} <Arrow /></a>
            <a className="btn btn--line" href={localizePath('/pricing/', currentLocale)}>{nav.pricing}</a>
          </div>
        </div>
        <figure className="rd-side az-fig" data-reveal-photo="">
          <div className="ph"><img src="/v8/shared/img/11-furgone-mattino.webp" {...srcsetV8('/v8/shared/img/11-furgone-mattino.webp')} alt={az(currentLocale, 'altFurgone')} width={1920} height={1280} style={{ objectPosition: '50% 40%' }} /></div>
        </figure></div>
      </div></section>

      <section className="az-sec" style={{ paddingTop: 'clamp(20px,4vh,40px)' }}><div className="wrap">
        <Folio locale={currentLocale} name={az(currentLocale, 'theForm')} n={2} />
        <div className="az-two az-two--e">
          <div id="scrivici"><div className="rd-side az-card" data-rv="">
            <form onSubmit={handleSubmit} noValidate>
              <p className="az-small" style={{ marginBottom: 22 }}>{f.all_required}</p>
              <div className="az-two-f">
                <div className="az-fld">
                  <label htmlFor="ct-first">{f.first_name}</label>
                  <input className={`az-in${bad(formData.firstName)}`} id="ct-first" type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} placeholder={f.first_name_placeholder} />
                </div>
                <div className="az-fld">
                  <label htmlFor="ct-last">{f.last_name}</label>
                  <input className={`az-in${bad(formData.lastName)}`} id="ct-last" type="text" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} placeholder={f.last_name_placeholder} />
                </div>
              </div>
              <div className="az-fld">
                <label htmlFor="ct-sector">{f.sector}</label>
                <select className={`az-in${bad(formData.sector)}`} id="ct-sector" value={formData.sector} onChange={(e) => setFormData({ ...formData, sector: e.target.value })}>
                  <option value="" disabled>{f.sector_placeholder}</option>
                  {(f.sector_options as { value: string; label: string }[]).map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="az-fld">
                <label htmlFor="ct-company">{f.company}</label>
                <input className={`az-in${bad(formData.company)}`} id="ct-company" type="text" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} placeholder={f.company_placeholder} />
              </div>
              <div className="az-fld">
                <label htmlFor="ct-email">{f.email}</label>
                <input className={`az-in${bad(formData.email)}`} id="ct-email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder={f.email_placeholder} />
              </div>
              <div className="az-fld">
                <label htmlFor="ct-reason">{f.reason}</label>
                <select className={`az-in${bad(formData.reason)}`} id="ct-reason" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })}>
                  <option value="" disabled>{f.reason_placeholder}</option>
                  {f.reason_options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
              <div className="az-fld">
                <label htmlFor="ct-message">{f.message}</label>
                <textarea className={`az-in${bad(formData.message)}`} id="ct-message" rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="..." />
              </div>
              <button className="btn btn--terra az-send" type="submit" disabled={loading}>{loading ? dict.sending : f.send}</button>
              {status && <p className="az-proto is-on" role="status">{status.text}</p>}
              <p className="az-small" style={{ marginTop: 18 }}>{dict.privacy_note} <a href={localizePath('/privacy/', currentLocale)}>{getDictionary(currentLocale).footer.privacy}</a></p>
            </form>
          </div></div>
          <div id="canali"><div className="az-col" data-rv="">
            <p className="az-kick">{dict.channels_title}</p>
            <ul className="az-ch">
              <li><p className="lb">{dict.email_label}</p><b><a href="mailto:info@geotapp.com">info@geotapp.com</a></b><p>{dict.email_desc}</p></li>
              <li><p className="lb">{dict.phone_label}</p><b><a href="tel:+390305370348">+39 030 537 0348</a></b><p>{dict.phone_desc}</p></li>
              <li><b>{dict.hours}</b><p>{dict.location_city}</p></li>
              <li><p className="lb">{dict.hq_label}</p><b>{dict.hq_city}</b><p>{dict.hq_note}</p></li>
              <li><p className="lb">{press.hero_title}</p><b><a href={`mailto:${press.contact_email}`}>{press.contact_email}</a></b></li>
            </ul>
            <div className="rd-side az-note"><b>{dict.guarantee_title}</b><p>{dict.guarantee_text}</p></div>
          </div></div>
        </div>
      </div></section>

      <AzClosing locale={currentLocale} />
    </PageAz>
  );
}
