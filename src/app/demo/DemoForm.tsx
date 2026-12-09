'use client';

/**
 * Modulo della demo nella veste v8 (prototipo demo.html). Stessa logica del sito vero:
 * campi, validazione, submitContact (stesso endpoint), messaggio di errore e di successo.
 * Cambiano solo le classi (pp-card, pp-fld, pp-in) e le icone, tolte.
 */
import { FormEvent, useState } from 'react';
import { submitContact } from '@/lib/api';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import { V8Folio, ARROW } from '@/components/v8/prodotti/V8Hero';

export default function DemoForm({ issue }: { issue: string }) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const dict = getDictionary(locale);
  const d = dict.demo;
  const l = locale || 'it';

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    settore: d.settori[0],
    email: '',
    phone: '',
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await submitContact({
        name: formData.name,
        company: formData.company,
        email: formData.email,
        reason: `Demo request, ${formData.settore}`,
        message: `Telefono: ${formData.phone || 'non fornito'}\nSettore: ${formData.settore}`,
      });
      setSubmitted(true);
    } catch {
      setError(d.error_message);
    } finally {
      setLoading(false);
    }
  };

  const trust = [
    d.trust_gdpr ?? 'No continuous tracking',
    d.trust_gps ?? 'GPS-verified clock-in',
    d.trust_offline ?? 'Offline verifier',
    d.trust_response ?? 'Response within 1 day',
  ];

  return (
    <section className="sec pp-sec" id="demo-form">
      <div className="wrap">
        <V8Folio issue={issue} label={d.form_title ?? 'Your details'} />
        <div className="pp-tr">
          <div>
            {submitted ? (
              <div className="pp-card pp-form pp-done" role="status">
                <h2>{d.success_title}</h2>
                <p className="pp-txt">{d.success_desc}</p>
                <p className="pp-legal">
                  {d.urgent_contact ?? 'Urgent questions? Write to'} <a href="mailto:info@geotapp.com">info@geotapp.com</a>
                </p>
              </div>
            ) : (
              <form className="pp-card pp-form" onSubmit={handleSubmit}>
                <h2>{d.form_title ?? 'Your details'}</h2>

                <div className="pp-fld">
                  <label htmlFor="demo-name">{d.form_name} *</label>
                  <input
                    id="demo-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={d.form_name_placeholder}
                    className="pp-in"
                  />
                </div>

                <div className="pp-fld">
                  <label htmlFor="demo-company">{d.form_company} *</label>
                  <input
                    id="demo-company"
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder={d.form_company_placeholder}
                    className="pp-in"
                  />
                </div>

                <div className="pp-fld">
                  <label htmlFor="demo-settore">{d.form_sector} *</label>
                  <select
                    id="demo-settore"
                    required
                    value={formData.settore}
                    onChange={(e) => setFormData({ ...formData, settore: e.target.value })}
                    className="pp-in pp-select"
                  >
                    {d.settori.map((s: string) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="pp-fld">
                  <label htmlFor="demo-email">{d.form_email} *</label>
                  <input
                    id="demo-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={d.form_email_placeholder}
                    className="pp-in"
                  />
                </div>

                <div className="pp-fld">
                  <label htmlFor="demo-phone">{d.form_phone}</label>
                  <input
                    id="demo-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={d.form_phone_placeholder}
                    className="pp-in"
                  />
                </div>

                {error && (
                  <p className="pp-err text-red-700" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading} className="btn btn--terra">
                  {loading ? d.form_submitting : d.form_submit}
                  {!loading && ARROW}
                </button>

                <p className="pp-legal">
                  {d.no_spam ?? 'No spam. Your data is handled according to our'}{' '}
                  <a href={localizePath('/privacy/', l)}>{dict.footer.privacy}</a>.
                </p>
              </form>
            )}
          </div>

          <div className="pp-what" data-rv>
            <p className="pp-ey">{d.what_youll_see ?? "What you'll see in the demo"}</p>
            <ul className="pp-items" style={{ ['--c' as string]: 1 }}>
              {d.cosa_vedrai.map((item: { title: string; desc: string }, i: number) => (
                <li key={i} className="pp-it" data-rv>
                  <b className="pp-n">{String(i + 1).padStart(2, '0')}</b>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="pp-trust" data-rv>
          {trust.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </section>
  );
}
