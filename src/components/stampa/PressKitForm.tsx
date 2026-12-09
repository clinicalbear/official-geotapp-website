'use client';

/**
 * Modulo per il media kit completo: email + lingua dello ZIP + casella facoltativa
 * per comunicati e aggiornamenti. La lingua preselezionata e' quella del sito.
 * Il link arriva per email: e' cosi' che l'indirizzo risulta verificato.
 */
import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import type { SiteDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import {
  PRESS_KIT_LANGUAGE_NAMES,
  PRESS_KIT_LOCALES,
  kitLocaleFor,
} from '@/lib/press/kit-locales';
import type { PressKitLocale } from '@/lib/press/kit-locales';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'invalid';

export default function PressKitForm({
  d,
  locale,
}: {
  d: SiteDictionary['stampa'];
  locale: AppLocale;
}) {
  const [email, setEmail] = useState('');
  const [kitLocale, setKitLocale] = useState<PressKitLocale>(kitLocaleFor(locale));
  const [optIn, setOptIn] = useState(false);
  const [hp, setHp] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('invalid');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/press-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), locale: kitLocale, pressOptIn: optIn, hp }),
      });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div id="media-kit" className="rd-side az-card" data-rv="">
      <h3 style={{ font: '400 1.7rem/1.1 var(--serif)', marginBottom: 10 }}>{d.kit_title}</h3>
      <p className="az-small" style={{ fontSize: '15.5px', marginBottom: 22 }}>{d.kit_intro}</p>

      {status === 'sent' ? (
        <p role="status" className="az-proto is-on" style={{ display: 'block' }}>{d.kit_sent}</p>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <div className="az-fld">
            <label htmlFor="pk-email">{d.kit_email}</label>
            <input
              className={`az-in${status === 'invalid' ? ' is-bad' : ''}`}
              id="pk-email" name="email" type="email" autoComplete="email" required
              value={email} onChange={(e) => { setEmail(e.target.value); if (status === 'invalid') setStatus('idle'); }}
            />
          </div>
          <div className="az-fld">
            <label htmlFor="pk-lang">{d.kit_lang}</label>
            <select
              className="az-in"
              id="pk-lang" name="locale" value={kitLocale}
              onChange={(e) => setKitLocale(e.target.value as PressKitLocale)}
            >
              {PRESS_KIT_LOCALES.map((l) => (
                <option key={l} value={l}>{PRESS_KIT_LANGUAGE_NAMES[l]}</option>
              ))}
            </select>
          </div>
          {/* Honeypot: nascosto a chi usa il modulo, lo riempiono i bot. */}
          <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
            <label>Website<input type="text" name="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
          </div>
          <div className="az-fld az-fld--c">
            <input type="checkbox" id="pk-opt" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
            <label htmlFor="pk-opt">{d.kit_optin}</label>
          </div>
          <p className="az-small" style={{ marginBottom: 20 }}>
            {d.kit_privacy}{' '}
            <Link href={localizePath('/privacy/', locale)}>{d.kit_privacy_link}</Link>
          </p>
          <button className="btn btn--terra az-send" type="submit" disabled={status === 'sending'}>{d.kit_submit}</button>
          {status === 'invalid' && <p role="alert" className="az-proto is-on" style={{ display: 'block' }}>{d.kit_invalid}</p>}
          {status === 'error' && <p role="alert" className="az-proto is-on" style={{ display: 'block' }}>{d.kit_error}</p>}
        </form>
      )}
    </div>
  );
}
