'use client';

import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { SURVEY, type SurveyLocale, type SurveyContent } from '@/lib/survey/content';
import { AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { az, splitLast } from '@/lib/v8/azienda';

/** Mappa un locale del sito (anche en-gb, en-us, ...) sul contenuto a 11 lingue. */
function pickContent(locale: string): { key: SurveyLocale; c: SurveyContent } {
  const lc = locale.toLowerCase();
  if (lc in SURVEY) return { key: lc as SurveyLocale, c: SURVEY[lc as SurveyLocale] };
  const base = lc.split('-')[0];
  if (base in SURVEY) return { key: base as SurveyLocale, c: SURVEY[base as SurveyLocale] };
  return { key: 'en', c: SURVEY.en };
}

type Status = 'idle' | 'loading' | 'success' | 'error';

/**
 * Passaparola dopo l'invio. Chi ha appena risposto conosce altri del mestiere,
 * ed e' il pubblico che i gruppi social non ci portano. Il link e' il codice
 * breve `x-giro<lingua>`, cosi' le aperture si contano lato server (vedi
 * src/lib/link-brevi.ts) anche quando arrivano da WhatsApp senza referrer.
 */
function ShareBlock({ locale, c, side }: { locale: SurveyLocale; c: SurveyContent; side: string }) {
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => {
    setCanNative(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const url = `https://geotapp.com/s/x-giro${locale}`;
  const text = `${c.share.message} ${url}`;
  const track = (method: string) => trackEvent('survey_share_click', { method, side, locale });

  async function copy() {
    track('copy');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard negata (iframe, permessi): il link resta leggibile sotto.
    }
  }

  async function nativeShare() {
    track('native');
    try {
      await navigator.share({ text: c.share.message, url });
    } catch {
      // Chiusa dall'utente: niente da fare.
    }
  }

  return (
    <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid var(--ink)' }}>
      <p style={{ font: '400 1.4rem/1.2 var(--serif)' }}>{c.share.title}</p>
      <p className="az-small" style={{ marginTop: 8 }}>{c.share.intro}</p>
      <div className="az-acts" style={{ marginTop: 18 }}>
        <a
          className="btn btn--terra"
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp')}
        >
          {c.share.whatsapp}
        </a>
        <button type="button" className="btn btn--line" onClick={canNative ? nativeShare : copy}>
          {canNative ? c.share.native : copied ? c.share.copied : c.share.copy}
        </button>
      </div>
      <p className="az-small" style={{ marginTop: 12, wordBreak: 'break-all' }}>{url}</p>
    </div>
  );
}

function Radio({ name, value, current, onChange, label }: {
  name: string; value: string; current: string; onChange: (v: string) => void; label: string;
}) {
  return (
    <label className="az-op">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} /> <span>{label}</span>
    </label>
  );
}

function Scale({ name, value, onChange, low, high }: {
  name: string; value: number; onChange: (n: number) => void; low: string; high: string;
}) {
  return (
    <>
      <div className="az-scale">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}><input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} /><span>{n}</span></label>
        ))}
      </div>
      <div className="az-scale__k"><span>{low}</span><span>{high}</span></div>
    </>
  );
}

export default function SurveyForm({ locale }: { locale: string }) {
  const { key, c } = pickContent(locale);
  const [sector, setSector] = useState('');
  const [side, setSide] = useState<'A' | 'B' | ''>('');
  const [a1, setA1] = useState('');
  const [a2, setA2] = useState('');
  const [a3, setA3] = useState(0);
  const [b1, setB1] = useState('');
  const [b2, setB2] = useState('');
  const [b3, setB3] = useState(0);
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState(''); // honeypot
  const [status, setStatus] = useState<Status>('idle');

  // GA4: funnel sondaggio (view -> start -> submit) + attribuzione sorgente.
  useEffect(() => {
    trackEvent('survey_view', { locale: key });
  }, [key]);

  function selectSide(v: 'A' | 'B') {
    if (!side) trackEvent('survey_start', { side: v, locale: key });
    setSide(v);
  }

  // Tutte le risposte sono obbligatorie: settore + lato + le 3 domande del percorso.
  // (L'email resta facoltativa.)
  const complete =
    !!sector && !!side &&
    (side === 'A' ? (!!a1 && !!a2 && a3 > 0) : (!!b1 && !!b2 && b3 > 0));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale: key,
          sector: sector || undefined,
          side,
          hp,
          a1: side === 'A' ? a1 || undefined : undefined,
          a2: side === 'A' ? a2 || undefined : undefined,
          a3: side === 'A' && a3 ? a3 : undefined,
          b1: side === 'B' ? b1 || undefined : undefined,
          b2: side === 'B' ? b2 || undefined : undefined,
          b3: side === 'B' && b3 ? b3 : undefined,
          email: email || undefined,
        }),
      });
      if (res.ok) trackEvent('survey_submit', { side, sector: sector || 'n/a', locale: key });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  const t = splitLast(c.title);
  const page = (inner: React.ReactNode) => (
    <PageAz>
      <section className="az-top"><div className="wrap">
        <Folio locale={locale} name={az(locale, 'survey')} n={5} first />
        <div className="az-head az-head--split"><div>
          <span className="az-occ" data-rv="">{az(locale, 'survey')}</span>
          <h1 className="az-h1 az-h1--m" data-rv="">{t.head}<em>{t.last}</em></h1></div>
        <div className="az-head__r"><p className="az-sum" data-rv="">{c.intro}</p></div></div>
      </div></section>
      <section className="az-sec" style={{ paddingTop: 'clamp(20px,4vh,40px)' }}><div className="wrap">
        <Folio locale={locale} name={az(locale, 'theQuestionnaire')} n={2} />
        <div className="az-doc az-doc--sv">
          <div className="az-toc rd-toc"><div className="az-toc__in" style={{ maxHeight: 'none', overflow: 'visible' }}>
            <p className="az-toc__h">{az(locale, 'anon')}</p>
            <p className="az-small" style={{ marginTop: 14, fontSize: 15 }}>{c.privacyNote}</p>
          </div></div>
          <div className="az-sv__f">{inner}</div>
        </div>
      </div></section>
      <AzClosing locale={locale} />
    </PageAz>
  );

  if (status === 'success') {
    return page(
      <div className="az-card" role="status">
        <p style={{ font: '400 1.6rem/1.2 var(--serif)' }}>{c.thankYou}</p>
        <ShareBlock locale={key} c={c} side={side} />
      </div>,
    );
  }

  return page(
    <form onSubmit={handleSubmit} className="az-sv az-card" noValidate>
      <fieldset>
        <legend>{c.q1.label}</legend>
        <div className="az-opts az-opts--2">
          {c.q1.options.map((opt, i) => (
            <Radio key={i} name="sector" value={String(i)} current={sector} onChange={setSector} label={opt} />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>{c.branch.label}</legend>
        <div className="az-opts">
          <Radio name="side" value="A" current={side} onChange={(v) => selectSide(v as 'A')} label={c.branch.optionA} />
          <Radio name="side" value="B" current={side} onChange={(v) => selectSide(v as 'B')} label={c.branch.optionB} />
        </div>
      </fieldset>

      {side === 'A' && (
        <div>
          <fieldset>
            <legend>{c.pathA.a1.label}</legend>
            <div className="az-opts">
              {c.pathA.a1.options.map((o, i) => <Radio key={i} name="a1" value={String(i)} current={a1} onChange={setA1} label={o} />)}
            </div>
          </fieldset>
          <fieldset>
            <legend>{c.pathA.a2.label}</legend>
            <div className="az-opts az-opts--3">
              {c.pathA.a2.options.map((o, i) => <Radio key={i} name="a2" value={String(i)} current={a2} onChange={setA2} label={o} />)}
            </div>
          </fieldset>
          <fieldset>
            <legend>{c.pathA.a3.label}</legend>
            <Scale name="a3" value={a3} onChange={setA3} low={c.pathA.a3.lowLabel} high={c.pathA.a3.highLabel} />
          </fieldset>
        </div>
      )}

      {side === 'B' && (
        <div>
          <fieldset>
            <legend>{c.pathB.b1.label}</legend>
            <div className="az-opts">
              {c.pathB.b1.options.map((o, i) => <Radio key={i} name="b1" value={String(i)} current={b1} onChange={setB1} label={o} />)}
            </div>
          </fieldset>
          <fieldset>
            <legend>{c.pathB.b2.label}</legend>
            <div className="az-opts az-opts--2">
              {c.pathB.b2.options.map((o, i) => <Radio key={i} name="b2" value={String(i)} current={b2} onChange={setB2} label={o} />)}
            </div>
          </fieldset>
          <fieldset>
            <legend>{c.pathB.b3.label}</legend>
            <Scale name="b3" value={b3} onChange={setB3} low={c.pathB.b3.lowLabel} high={c.pathB.b3.highLabel} />
          </fieldset>
        </div>
      )}

      {side && (
        <div className="az-fld">
          <label htmlFor="sv-email" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 15, fontWeight: 400 }}>{c.emailLabel}</label>
          <input
            id="sv-email"
            className="az-in"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={c.emailPlaceholder}
          />
        </div>
      )}

      {/* Honeypot: nascosto agli umani, riempito dai bot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
        style={{ position: 'absolute', left: -9999, width: 0, height: 0, opacity: 0 }}
        aria-hidden="true"
      />

      <p className="az-small" style={{ marginBottom: 16 }}>{c.privacyNote}</p>

      <button type="submit" className="btn btn--terra az-send" disabled={!complete || status === 'loading'}>
        {status === 'loading' ? '…' : c.submit}
      </button>

      {side && !complete && (
        <p className="az-small az-hint" style={{ marginTop: 12, textAlign: 'center' }}>
          {key === 'it' ? 'Rispondi a tutte le domande per inviare.' : key === 'pt' ? 'Responda a todas as perguntas para enviar.' : key === 'da' ? 'Besvar alle spørgsmål for at sende.' : key === 'sv' ? 'Svara på alla frågor för att skicka.' : key === 'nb' ? 'Svar på alle spørsmålene for å sende.' : key === 'el' ? 'Απάντησε σε όλες τις ερωτήσεις για να στείλεις.' : key === 'ru' ? 'Ответьте на все вопросы, чтобы отправить.' : 'Please answer all questions to submit.'}
        </p>
      )}

      {status === 'error' && (
        <p className="az-proto is-on" role="alert">
          {key === 'it' ? 'Qualcosa non ha funzionato. Riprova.' : key === 'pt' ? 'Algo correu mal. Tente novamente.' : key === 'da' ? 'Noget gik galt. Prøv igen.' : key === 'sv' ? 'Något gick fel. Försök igen.' : key === 'nb' ? 'Noe gikk galt. Prøv igjen.' : key === 'el' ? 'Κάτι πήγε στραβά. Δοκίμασε ξανά.' : key === 'ru' ? 'Что-то пошло не так. Попробуйте снова.' : 'Something went wrong. Please try again.'}
        </p>
      )}
    </form>,
  );
}
