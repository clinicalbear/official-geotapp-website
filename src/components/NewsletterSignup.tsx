'use client';

import { useState } from 'react';
import { NEWSLETTER, linguaNewsletter } from '@/lib/newsletter/content';
import { AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { az, splitLast } from '@/lib/v8/azienda';

type Status = 'idle' | 'loading' | 'success' | 'error';

/**
 * Form della pagina /{locale}/newsletter/. Stesso endpoint del box inline del
 * blog (`/api/newsletter`), che aggiunge il gruppo lingua su MailerLite e
 * sincronizza il CRM. Qui non si passa il settore: chi arriva da un link non
 * sta leggendo un articolo di settore, e un campo in piu' fa solo abbandonare.
 */
export default function NewsletterSignup({ locale }: { locale: string }) {
  const c = NEWSLETTER[linguaNewsletter(locale)];
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || status === 'loading') return;
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale: linguaNewsletter(locale) }),
      });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  const t = splitLast(c.title);
  return (
    <PageAz>
      <section className="az-top"><div className="wrap">
        <Folio locale={locale} name={az(locale, 'newsletterName')} n={4} first />
        <div className="az-head az-head--split"><div>
          <span className="az-occ" data-rv="">{az(locale, 'newsletterName')}</span>
          <h1 className="az-h1" data-rv="">{t.head}<em>{t.last}</em></h1></div>
        <div className="az-head__r"><p className="az-sum" data-rv="">{c.intro}</p></div></div>
      </div></section>
      <section className="az-sec" style={{ paddingTop: 'clamp(20px,4vh,40px)' }}><div className="wrap">
        <Folio locale={locale} name={az(locale, 'subscribe')} n={2} />
        <div className="az-two az-two--e">
          <div className="rd-side" data-rv=""><p className="az-lede" style={{ fontSize: 'clamp(1.5rem,2.6vw,2.2rem)', lineHeight: 1.22, color: 'var(--ink)' }}>{c.promise}</p></div>
          <div className="rd-side az-card" data-rv="">
            {status === 'success' ? (
              <>
                <p className="az-proto is-on" role="status" style={{ marginTop: 0 }}>{c.success}</p>
                <p className="az-small" style={{ marginTop: 18 }}>{c.privacy}</p>
              </>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="az-fld">
                  <label htmlFor="nl-email">{c.placeholder}</label>
                  <input className="az-in" id="nl-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={c.placeholder} required autoComplete="email" />
                </div>
                <button className="btn btn--terra az-send" type="submit" disabled={status === 'loading'}>{status === 'loading' ? c.sending : c.submit}</button>
                {status === 'error' && <p className="az-proto is-on" role="alert">{c.error}</p>}
                <p className="az-small" style={{ marginTop: 18 }}>{c.privacy}</p>
              </form>
            )}
          </div>
        </div>
      </div></section>
      <AzClosing locale={locale} />
    </PageAz>
  );
}
