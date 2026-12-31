'use client';

import { FormEvent, type ReactNode, useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import Link from 'next/link';

// Cloudflare Turnstile: captcha invisibile e gratuito. Se la sitekey non e' configurata
// il widget non viene reso e il server (senza secret) salta la verifica: rollout a stadi,
// nessuna rottura dei signup veri prima che le chiavi siano in env.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
import { trackEvent, consumeTrialSource } from '@/lib/analytics';
import { FASCE_OPERATORI, SETTORI, type FasciaOperatori, type Settore, PASSWORD_MIN, buildTrialPayload, preparaSegretoIngresso, destinazioneDopoIscrizione, leggiOrigine, passwordValida } from '@/lib/trial/payload';
import { trialErrorMessage, trialErrorForAnalytics } from '@/lib/trial/errors';
import VideoTutorial from '@/components/VideoTutorial';
import { V8Folio, ARROW } from '@/components/v8/prodotti/V8Hero';
import { qaMarks } from '@/components/v8/prodotti/qa-marks';

/**
 * Testata e modulo insieme: a sinistra il titolo (intro, reso dal server), a destra il modulo;
 * su telefono il modulo segue subito il titolo, poi il video. "Cosa e' incluso" sta sotto.
 */
export default function TrialForm({ issue, kicker, intro }: { issue: string; kicker: ReactNode; intro: ReactNode }) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const dict = getDictionary(locale);
  const d = dict.trial;

  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dopo l'invio il modulo, alto, lascia il posto alla conferma, piu' corta: su
  // telefono la pagina restava in basso, sul video, e "Controlla la tua email"
  // finiva sopra lo schermo (collaudo 16/12/2026, S25). Si riporta li' la vista
  // e il fuoco, cosi' la sente anche chi usa un lettore di schermo.
  const confermaRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!submitted) return;
    confermaRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    confermaRef.current?.focus({ preventScroll: true });
  }, [submitted]);

  const [email, setEmail] = useState('');
  // Password scelta qui (30/12/2026): chi si iscrive entra in Flow subito. Prima
  // arrivava per email, e chi non trovava la mail non entrava mai.
  const [password, setPassword] = useState('');
  const [mostraPassword, setMostraPassword] = useState(false);
  // Iscrizione riuscita, si sta aprendo Flow: il pulsante resta occupato e
  // l'uscita dalla pagina non e' un abbandono.
  const [entrando, setEntrando] = useState(false);
  const iscritto = useRef(false);

  // Chi torna qui col tasto indietro ritrova la pagina com'era: si libera il pulsante.
  useEffect(() => {
    const alRitorno = (e: PageTransitionEvent) => {
      if (e.persisted) setEntrando(false);
    };
    window.addEventListener('pageshow', alRitorno);
    return () => window.removeEventListener('pageshow', alRitorno);
  }, []);
  // Honeypot anti-bot: hidden from humans, only bots fill it (server drops the signup).
  const [hp, setHp] = useState('');
  const [fascia, setFascia] = useState<FasciaOperatori | ''>('');
  // Settore: obbligatorio, decide quali strumenti di settore si accendono in Flow e TimeTracker.
  const [settore, setSettore] = useState<Settore | ''>('');

  // Localize the trial to the user, not just to the page default ('it').
  // An explicit non-it URL locale (e.g. /fr/trial) wins; otherwise fall back
  // to the browser language when it is one we support.
  const SUPPORTED_LANGS = ['it', 'en', 'de', 'nl', 'fr', 'es', 'pt', 'da', 'sv', 'nb', 'el', 'ru'];
  const detectLanguage = (): string => {
    if (locale && locale !== 'it') return locale;
    if (typeof navigator !== 'undefined') {
      const nav = (navigator.language || '').slice(0, 2).toLowerCase();
      if (SUPPORTED_LANGS.includes(nav)) return nav;
    }
    return locale || 'it';
  };

  // --- Funnel tracking ---
  const touchedFields = useRef<Set<string>>(new Set());
  const formStarted = useRef(false);
  const pageLoadTime = useRef(Date.now());
  // CTA d'origine: consumeTrialSource() svuota il sessionStorage alla prima
  // lettura (nel trial_page_view), quindi lo conserviamo qui per attribuire
  // anche gli stage successivi del funnel, fino a trial_form_success.
  const trialSource = useRef<string | null>(null);

  // Track page view with scroll depth + source attribution (CTA d'origine)
  useEffect(() => {
    const source = consumeTrialSource();
    trialSource.current = source;
    trackEvent('trial_page_view', {
      locale: locale || 'it',
      ...(source ? { cta_source: source } : {}),
    });

    let maxScroll = 0;
    const handleScroll = () => {
      const scrollPct = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
      if (scrollPct > maxScroll) {
        maxScroll = scrollPct;
        if (scrollPct >= 25 && maxScroll < 30) trackEvent('trial_scroll', { depth: '25' });
        if (scrollPct >= 50 && maxScroll < 55) trackEvent('trial_scroll', { depth: '50' });
        if (scrollPct >= 75 && maxScroll < 80) trackEvent('trial_scroll', { depth: '75' });
        if (scrollPct >= 95) trackEvent('trial_scroll', { depth: '100' });
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Track abandonment on page leave
    const handleBeforeUnload = () => {
      if (formStarted.current && !submitted && !iscritto.current) {
        const timeOnPage = Math.round((Date.now() - pageLoadTime.current) / 1000);
        const lastField = Array.from(touchedFields.current).pop() || 'none';
        trackEvent('trial_form_abandon', {
          fields_touched: touchedFields.current.size.toString(),
          last_field: lastField,
          time_on_page: timeOnPage.toString(),
          locale: locale || 'it',
        });
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [locale, submitted]);

  // --- Turnstile: il token e' MONOUSO e scade in 5 minuti ---
  //
  // Due difetti veri, misurati su `trial_signup_audit` il 03/09/2026 (25 tentativi in 90
  // giorni, 11 respinti dal captcha, tutti da persone reali):
  //
  //  1. `timeout-or-duplicate` — dopo un submit fallito il widget non veniva mai resettato,
  //     quindi ogni ritentativo rispediva lo stesso token gia' consumato e il server lo
  //     respingeva. Da quel momento la persona era chiusa fuori fino a un ricaricamento
  //     della pagina, che nessuno pensa di fare: il 25/08 un titolare ha riprovato otto
  //     volte in nove minuti, con due indirizzi diversi, senza mai riuscirci.
  //  2. `missing_token` — il submit leggeva l'input nascosto una volta sola. Se lo script
  //     di Cloudflare non aveva ancora finito (rete lenta, compilazione veloce, autofill)
  //     partiva con token vuoto e il server rispondeva `missing_token`. Tre iscrizioni
  //     perse cosi', da tre paesi diversi.
  //
  // Rigenerare il token dopo ogni fallimento. Fallisce in silenzio se il widget non e'
  // ancora montato: non c'e' niente da resettare ed e' lo stato giusto.
  const resetTurnstile = () => {
    try {
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    } catch {
      /* widget non montato: nessun token da rigenerare */
    }
  };

  // Aspetta che Turnstile abbia iniettato il suo input nascosto nel form invece di
  // mandare un token vuoto. Il bottone e' gia' in stato `loading` mentre si aspetta.
  const readTurnstileToken = async (formEl: HTMLFormElement): Promise<string> => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const token =
        (formEl.elements.namedItem('cf-turnstile-response') as HTMLInputElement | null)?.value || '';
      if (token) return token;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return '';
  };

  const trackFieldFocus = (fieldName: string) => {
    if (!formStarted.current) {
      formStarted.current = true;
      trackEvent('trial_form_start', { first_field: fieldName, cta_locale: locale || 'it', ...(trialSource.current ? { cta_source: trialSource.current } : {}) });
    }
    touchedFields.current.add(fieldName);
    trackEvent('trial_field_focus', { field: fieldName });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Il form va preso PRIMA di qualunque await: dopo, e.currentTarget e' gia' null.
    // Turnstile (rendering implicito) inietta da se' un input nascosto
    // `cf-turnstile-response` dentro il form: e' li' che vive il token.
    const formEl = e.currentTarget;
    setError(null);
    if (!settore) {
      setError((d as any).error_sector_required ?? 'Please choose your sector.');
      trackEvent('trial_form_error', { error: 'sector_missing', cta_locale: locale || 'it' });
      return;
    }
    if (!passwordValida(password)) {
      setError(d.error_weak_password);
      trackEvent('trial_form_error', { error: 'weak_password', cta_locale: locale || 'it' });
      return;
    }
    setLoading(true);
    const elapsedMs = Date.now() - pageLoadTime.current;
    const timeOnPage = Math.round(elapsedMs / 1000);
    // `trial_form_start` nasceva solo dal focus su un campo, ma chi compila con
    // l'autocompletamento del browser o un gestore di password non fa mai focus:
    // arrivava al submit senza aver mai "iniziato". Da qui i 7 submit contro 6
    // start visti dal 30/07, che per costruzione non possono esistere e
    // rendevano inutilizzabile il worst_step del funnel. Se non e' partito, lo
    // si emette adesso, cosi' start <= submit e' sempre vero.
    if (!formStarted.current) {
      formStarted.current = true;
      trackEvent('trial_form_start', {
        first_field: 'autofill',
        cta_locale: locale || 'it',
        ...(trialSource.current ? { cta_source: trialSource.current } : {}),
      });
    }
    trackEvent('trial_form_submit', {
      fields_touched: touchedFields.current.size.toString(),
      time_to_submit: timeOnPage.toString(),
      locale: locale || 'it',
      ...(trialSource.current ? { cta_source: trialSource.current } : {}),
    });
    // Il token si legge DOPO aver emesso il submit (cosi' l'evento resta fedele a cosa ha
    // fatto la persona) ma PRIMA della chiamata, aspettando che Turnstile sia pronto.
    const turnstileToken = TURNSTILE_SITE_KEY ? await readTurnstileToken(formEl) : '';
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      // Niente token e nessun reset: la sitekey e' in modalita' gestita, quindi a
      // volte Cloudflare mostra la casella "non sono un robot" e aspetta un clic.
      // Chi arriva qui, nove volte su dieci, ha premuto "Inizia" prima di averla
      // spuntata: azzerare il widget gli butterebbe via la verifica in corso e lo
      // rimanderebbe da capo. Gli si dice cosa manca e si lascia il widget dov'e'.
      setError(d.error_captcha_pending);
      setLoading(false);
      trackEvent('trial_form_error', { error: 'turnstile_no_token', cta_locale: locale || 'it' });
      return;
    }

    try {
      const saasUrl = process.env.NEXT_PUBLIC_SAAS_URL || 'https://crm.geotapp.com';
      const res = await fetch(`${saasUrl}/api/trial/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildTrialPayload(
            email,
            detectLanguage(),
            { hp, elapsedMs, turnstileToken },
            fascia,
            leggiOrigine(window.location.search, document.referrer, trialSource.current),
            settore,
            password,
          ),
          nonce: preparaSegretoIngresso(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Il server risponde con un `code` stabile piu' una frase di riserva in italiano,
        // che a un inglese o a un portoghese non dice niente (31/08/2026: tre tentativi da
        // Manchester su una pagina en-gb, tre volte "Indirizzo email non valido"). Qui il
        // codice diventa la frase della lingua della pagina. 403 su questa rotta = solo
        // Turnstile, e resta il caso a parte perche' il messaggio nostro e' piu' utile.
        const code = res.status === 403 ? 'captcha_failed' : (typeof data?.code === 'string' ? data.code : '');
        throw Object.assign(
          new Error(trialErrorMessage(code, d as unknown as Record<string, string>, data?.error)),
          { code },
        );
      }
      const destinazione = destinazioneDopoIscrizione(data);
      iscritto.current = true;
      trackEvent('trial_form_success', { cta_locale: locale || 'it', fascia_operatori: fascia || 'non_risposto', settore, ...(trialSource.current ? { cta_source: trialSource.current } : {}) });
      if (destinazione) {
        setEntrando(true);
        // Un attimo perche' l'evento qui sopra parta prima di cambiare pagina.
        setTimeout(() => window.location.assign(destinazione), 300);
        return;
      }
      setSubmittedEmail(email);
      setSubmitted(true);
    } catch (err: any) {
      // Qualunque sia il motivo del fallimento il token e' bruciato: senza questo reset il
      // prossimo tentativo torna indietro come `timeout-or-duplicate` e la persona resta
      // chiusa fuori.
      resetTurnstile();
      setError(err.message);
      // In GA4 va il CODICE, non il testo tradotto: con il messaggio a schermo lo stesso
      // guasto arriverebbe spezzato in undici lingue e non si potrebbe piu' contare.
      trackEvent('trial_form_error', {
        error: trialErrorForAnalytics(err?.code, err?.message),
        cta_locale: locale || 'it',
      });
    } finally {
      setLoading(false);
    }
  };

  const localePrefix = locale !== 'it' ? `/${locale}` : '/it';

  // Stesso modulo, stessi campi, stessi eventi del sito vero: cambia solo la veste (classi pp-* della v8).
  const trust = [
    (d as any).trust_gdpr ?? 'No continuous tracking',
    (d as any).trust_gps ?? 'Verified GPS tracking',
    (d as any).trust_offline ?? 'Offline verifier',
    (d as any).trust_no_card ?? 'No credit card required',
  ];

  return (
    <>
      <section className="pp-hero pp-hero--trial" data-hero="">
        <div className="wrap">
          <div className="pp-hero__top">
            <span>{kicker}</span>
            <span>GeoTapp · {issue}</span>
          </div>
          <div className="pp-trial__g">
            <div className="pp-hero__txt">{intro}</div>
            <div id="trial-form" className="pp-trial__form">
              {submitted ? (
                <div ref={confermaRef} tabIndex={-1} className="pp-card pp-form pp-done" role="status" style={{ outline: 'none', scrollMarginTop: 92 }}>
                  <h2>{d.success_title}</h2>
                  <p className="pp-txt">
                    {d.success_desc}<strong style={{ overflowWrap: 'anywhere' }}>{submittedEmail}</strong>
                  </p>
                  <p className="pp-txt">{d.success_desc2}</p>
                  <div className="pp-warn">
                    <p><b>{d.success_spam}</b></p>
                    <p>
                      {d.success_sender}
                      <br />
                      <code>no-reply@geotapp.com</code>
                    </p>
                  </div>

                  {/* I trenta-novanta secondi in cui aspetta la mail sono
                      l'unico momento in cui e' fermo, deciso e con gli occhi
                      addosso. Prima qui c'era solo l'avviso sullo spam. */}
                  <VideoTutorial
                    locale={locale}
                    className="mt-7 text-left"
                  />
                </div>
              ) : (
                <form className="pp-card pp-form" onSubmit={handleSubmit}>
                  <h2>{d.form_title}</h2>

                  <div className="pp-fld">
                    <label htmlFor="trial-email">
                      {d.form_email} *
                    </label>
                    <input
                      id="trial-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => trackFieldFocus('email')}
                      placeholder={d.form_email_placeholder}
                      className="pp-in"
                    />
                    <p className="pp-hint">{d.form_email_hint}</p>
                  </div>

                  <div className="pp-fld">
                    <label htmlFor="trial-password">
                      {d.form_password} *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="trial-password"
                        type={mostraPassword ? 'text' : 'password'}
                        required
                        minLength={PASSWORD_MIN}
                        maxLength={64}
                        autoComplete="new-password"
                        aria-describedby="trial-password-hint"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => trackFieldFocus('password')}
                        className="pp-in"
                        style={{ paddingRight: 96 }}
                      />
                      <button
                        type="button"
                        aria-controls="trial-password"
                        onClick={() => setMostraPassword((v) => !v)}
                        style={{ position: 'absolute', right: 0, top: 0, bottom: 0, minWidth: 44, padding: '0 14px', background: 'none', border: 0, font: 'inherit', fontSize: 14, textDecoration: 'underline', cursor: 'pointer', color: 'inherit' }}
                      >
                        {mostraPassword ? d.form_password_hide : d.form_password_show}
                      </button>
                    </div>
                    <p id="trial-password-hint" className="pp-hint">{d.form_password_hint}</p>
                  </div>

                  {/* Settore (14/11/2026): obbligatorio, accanto all'email. Una riga di
                      bottoni come la fascia operai; in base a questo si accendono solo
                      gli strumenti del suo mestiere. */}
                  <div className="pp-fld">
                    <label htmlFor="trial-settore">{(d as any).form_field_sector ?? 'What does your company do?'} *</label>
                    <div
                      id="trial-settore"
                      className="pp-fascia pp-fascia--sector"
                      role="radiogroup"
                      aria-required="true"
                      aria-label={(d as any).form_field_sector ?? 'What does your company do?'}
                    >
                      {SETTORI.map((s) => (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={settore === s}
                          aria-pressed={settore === s}
                          onClick={() => { trackFieldFocus('settore'); setSettore(s); setError(null); }}
                        >
                          {(d as any).form_sectors?.[s] ?? s}
                        </button>
                      ))}
                    </div>
                    <p className="pp-hint">{(d as any).form_field_sector_hint ?? 'It keeps only the tools for your kind of work.'}</p>
                    {(d as any).form_field_sector_why ? (
                      <details className="sector-why">
                        <summary>{(d as any).form_field_sector_why_title}</summary>
                        {String((d as any).form_field_sector_why).split('\n\n').map((par: string, i: number) => <p key={i}>{par}</p>)}
                      </details>
                    ) : null}
                  </div>

                  {/* A19: quanti operai stanno sul campo. Facoltativo e su una
                      riga sola: non allunga il modulo, ma senza non sappiamo
                      se scriviamo a chi ne ha tre o a chi ne ha sessanta. */}
                  <div className="pp-fld">
                    <label htmlFor="trial-fascia">{(d as any).form_field_employees ?? 'How many people work in the field?'}</label>
                    <div
                      id="trial-fascia"
                      className="pp-fascia"
                      role="group"
                      aria-label={(d as any).form_field_employees ?? 'How many people work in the field?'}
                    >
                      {FASCE_OPERATORI.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => { trackFieldFocus('fascia_operatori'); setFascia(fascia === f ? '' : f); }}
                          aria-pressed={fascia === f}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                    <p className="pp-hint">{(d as any).form_field_employees_hint ?? 'Optional. It helps us write to you about your case, not a generic one.'}</p>
                  </div>

                  {/* Honeypot: invisibile e fuori dal tab order per gli umani; i bot che
                      auto-riempiono i campi lo compilano e il server scarta il signup. */}
                  <input
                    type="text"
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={hp}
                    onChange={(e) => setHp(e.target.value)}
                    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                  />

                  {/* Cloudflare Turnstile: captcha invisibile. Con rendering implicito
                      inietta da se' l'input nascosto `cf-turnstile-response` dentro il
                      form, che leggiamo al submit. Reso solo se la sitekey e' configurata. */}
                  {TURNSTILE_SITE_KEY && (
                    <>
                      <Script
                        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                        strategy="afterInteractive"
                        async
                        defer
                      />
                      <div
                        className="cf-turnstile"
                        data-sitekey={TURNSTILE_SITE_KEY}
                        data-theme="light"
                        data-size="flexible"
                        data-refresh-expired="auto"
                        data-retry="auto"
                        data-retry-interval={2000}
                        style={{ marginTop: 18 }}
                      />
                    </>
                  )}

                  {error && (
                    <p className="pp-err text-red-700" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || entrando}
                    className="btn btn--terra"
                  >
                    {entrando ? d.form_entering : loading ? d.form_submitting : d.form_submit_simple}
                    {!loading && !entrando && ARROW}
                  </button>

                  <p className="pp-after">
                    {d.form_response_time}
                  </p>

                  <p className="pp-legal">
                    {d.form_privacy}{' '}
                    <Link href={`${localePrefix}/privacy/`}>
                      {d.form_privacy_link}
                    </Link>
                    .
                  </p>

                  {d.form_usage_note && (
                    <p className="pp-legal">
                      {d.form_usage_note}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Accanto al modulo, non dentro: chi sta gia' scrivendo l'email non va
                interrotto, ma chi sta ancora decidendo qui vede in due minuti che cosa
                sta per ricevere. Nel documento viene dopo il modulo, cosi' su telefono
                non lo spinge in basso; su computer la griglia lo mette sotto il titolo.
                Dopo l'invio lo stesso video e' gia' nella conferma: qui sparisce. */}
            {!submitted && (
              <figure className="pp-vid pp-trial__vid">
                <VideoTutorial locale={locale} className="" subito />
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="sec pp-sec">
        <div className="wrap">
          <V8Folio issue={issue} label={d.benefits_title} />
          <p className="pp-trial__plan" data-rv>{d.page_subtitle}</p>
          <ul className="pp-items" style={{ ['--c' as string]: 3 }}>
            {d.benefits.map((item: { title: string; desc: string }, i: number) => (
              <li key={i} className="pp-it" data-rv>
                <b className="pp-n">{String(i + 1).padStart(2, '0')}</b>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ul>

          <ul className="pp-trust">
            {trust.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </section>

    </>
  );
}

/** Domande frequenti del trial: dettagli apribili, con lo stesso evento trial_faq_click. */
export function TrialFaq({ issue }: { issue: string }) {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const d = getDictionary(locale).trial;
  const [qm, am] = qaMarks(locale || 'it');
  return (
    <>
      {/* ── domande frequenti vere, che si aprono con calma ── */}
      <section className="sec pp-sec pp-sec--paper2">
        <div className="wrap">
          <V8Folio issue={issue} label="FAQ" />
          <div className="qa">
            <div className="qa__head"><h2 className="h2" data-rv>FAQ</h2></div>
            <div className="qa__list">
              {d.faq.map((item: { q: string; a: string }, i: number) => (
                <details
                  key={i}
                  className="qa__i qa__d"
                  open={i === 0}
                  onToggle={() => trackEvent('trial_faq_click', { question: item.q.slice(0, 50), index: i.toString() })}
                >
                  <summary><h3 className="qa__q"><b>{qm}</b><span>{item.q}</span></h3></summary>
                  <div className="qa__a"><b>{am}</b><p>{item.a}</p></div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
