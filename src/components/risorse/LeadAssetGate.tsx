'use client';

import { useState } from 'react';

type Props = {
  locale: string;
  leadMagnet: string;
  privacyHref: string;
  labels: {
    emailLabel: string;
    emailPlaceholder: string;
    consent: string; // contiene {privacy}
    consentLink: string;
    button: string;
    sending: string;
    errorEmail: string;
    errorConsent: string;
    errorGeneric: string;
    successTitle: string;
    successText: string;
    download: string;
    italianNote: string;
    meta: string;
  };
};

type Status = 'idle' | 'sending' | 'done';

/**
 * Cancello morbido: l'email e la casella sulla privacy sono obbligatorie, e
 * il link al PDF arriva dalla risposta di /api/newsletter e non e' mai nell'HTML
 * della pagina. Il PDF sta in una cartella dal nome non indovinabile (vedi
 * content/lead-assets.ts).
 */
export default function LeadAssetGate({ locale, leadMagnet, privacyHref, labels }: Props) {
  const [file, setFile] = useState('');
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError(labels.errorEmail);
      return;
    }
    if (!agree) {
      setError(labels.errorConsent);
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean, locale, leadMagnet }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json().catch(() => ({}))) as { file?: string };
      if (!data.file) throw new Error('no-file');
      setFile(data.file);
      setStatus('done');
      try {
        (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({
          event: 'lead_magnet_download',
          lead_magnet: leadMagnet,
          locale,
        });
      } catch {
        /* il tracciamento non deve mai bloccare il download */
      }
    } catch {
      setStatus('idle');
      setError(labels.errorGeneric);
    }
  }

  const [before, after] = labels.consent.split('{privacy}');

  if (status === 'done') {
    return (
      <div className="la-form" role="status">
        <p className="rs-lab" style={{ fontSize: '1.05rem' }}>{labels.successTitle}</p>
        <p style={{ margin: '0 0 12px' }}>{labels.successText}</p>
        <p style={{ margin: 0 }}>
          <a className="btn btn--terra" href={file} download>{labels.download}</a>
        </p>
        <p className="la-meta">
          {labels.meta}
          {labels.italianNote ? ` ${labels.italianNote}` : ''}
        </p>
      </div>
    );
  }

  return (
    <form className="la-form" onSubmit={onSubmit} noValidate>
      <label className="rs-lab" htmlFor={`lead-email-${leadMagnet}`}>
        {labels.emailLabel} *
      </label>
      <input
        id={`lead-email-${leadMagnet}`}
        className="rs-in"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(ev) => setEmail(ev.target.value)}
        placeholder={labels.emailPlaceholder}
        aria-invalid={error ? true : undefined}
        style={{ marginBottom: 12 }}
      />
      <label className="cons">
        <input
          type="checkbox"
          required
          checked={agree}
          onChange={(ev) => setAgree(ev.target.checked)}
        />
        <span>
          {before}
          <a href={privacyHref} target="_blank" rel="noreferrer">{labels.consentLink}</a>
          {after} *
        </span>
      </label>
      {error && (
        <p role="alert" className="rs-err">{error}</p>
      )}
      <button type="submit" className="btn btn--terra" disabled={status === 'sending'}>
        {status === 'sending' ? labels.sending : labels.button}
      </button>
      <p className="la-meta">{labels.meta}</p>
    </form>
  );
}
