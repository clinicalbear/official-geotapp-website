'use client';

import { useState } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error';

const LABELS: Record<string, { title: string; desc: string; placeholder: string; btn: string; success: string; error: string }> = {
  it: { title: 'Ricevi articoli come questo nella tua inbox', desc: 'Spunti pratici su GPS tracking, gestione operativa e GDPR. Niente spam, solo contenuti utili.', placeholder: 'La tua email', btn: 'Iscriviti', success: 'Iscritto! Controlla la tua email.', error: 'Qualcosa non ha funzionato. Riprova.' },
  en: { title: 'Get articles like this in your inbox', desc: 'Practical insights on GPS tracking, field operations and GDPR. No spam, just useful content.', placeholder: 'Your email', btn: 'Subscribe', success: 'Subscribed! Check your email.', error: 'Something went wrong. Please try again.' },
  de: { title: 'Artikel wie diesen direkt in Ihr Postfach', desc: 'Praktische Einblicke zu GPS-Tracking, Betriebsmanagement und DSGVO. Kein Spam, nur nützliche Inhalte.', placeholder: 'Ihre E-Mail', btn: 'Abonnieren', success: 'Abonniert! Prüfen Sie Ihr Postfach.', error: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.' },
  fr: { title: 'Recevez des articles comme celui-ci', desc: 'Conseils pratiques sur le suivi GPS, la gestion terrain et le RGPD. Pas de spam, que du contenu utile.', placeholder: 'Votre e-mail', btn: "Je m’inscris", success: 'Inscription confirmée ! Vérifiez votre e-mail.', error: 'Une erreur est survenue. Veuillez réessayer.' },
  nl: { title: 'Ontvang artikelen zoals dit in uw inbox', desc: 'Praktische inzichten over gps-tracking, operationeel beheer en AVG. Geen spam, alleen nuttige inhoud.', placeholder: 'Uw e-mailadres', btn: 'Schrijf u in', success: 'Ingeschreven! Controleer uw e-mail.', error: 'Er ging iets mis. Probeer het opnieuw.' },
  es: { title: 'Recibe artículos como este en tu bandeja', desc: 'Ideas prácticas sobre seguimiento GPS, gestión de campo y RGPD. Sin spam, solo contenido útil.', placeholder: 'Tu email', btn: 'Suscríbete', success: '¡Suscrito! Revisa tu email.', error: 'Algo salió mal. Inténtalo de nuevo.' },
  pt: { title: 'Receba artigos como este na sua caixa de correio', desc: 'Sugestões práticas sobre GPS, gestão operacional e RGPD. Sem spam, só conteúdo útil.', placeholder: 'O seu email', btn: 'Subscrever', success: 'Subscrito! Verifique o seu email.', error: 'Algo correu mal. Tente de novo.' },
  da: { title: 'Få artikler som denne i din indbakke', desc: 'Praktiske indsigter om GPS-sporing, feltstyring og GDPR. Ingen spam, kun nyttigt indhold.', placeholder: 'Din e-mail', btn: 'Tilmeld', success: 'Tilmeldt! Tjek din e-mail.', error: 'Noget gik galt. Prøv igen.' },
  sv: { title: 'Få artiklar som denna i din inkorg', desc: 'Praktiska insikter om GPS i arbetet, fältarbete och GDPR. Ingen spam, bara matnyttigt innehåll.', placeholder: 'Din e-post', btn: 'Prenumerera', success: 'Anmäld! Kolla din e-post.', error: 'Något gick fel. Försök igen.' },
  nb: { title: 'Få artikler som denne i innboksen', desc: 'Praktiske innsikter om GPS-sporing, feltarbeid og GDPR. Ingen spam, bare nyttig innhold.', placeholder: 'Din e-post', btn: 'Abonner', success: 'Påmeldt! Sjekk e-posten din.', error: 'Noe gikk galt. Prøv igjen.' },
  el: { title: 'Πάρε άρθρα σαν αυτό στο email σου', desc: 'Πρακτικές πληροφορίες για το GPS, την εργασία πεδίου και τον ΓΚΠΔ. Χωρίς spam, μόνο χρήσιμο περιεχόμενο.', placeholder: 'Το email σου', btn: 'Εγγραφή', success: 'Η εγγραφή έγινε! Έλεγξε το email σου.', error: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.' },
  ru: { title: 'Получайте такие статьи на почту', desc: 'Практические материалы о GPS-трекинге, выездных работах и GDPR. Без спама, только польза.', placeholder: 'Ваш email', btn: 'Подписаться', success: 'Готово! Проверьте почту.', error: 'Что-то пошло не так. Попробуйте снова.' },
};

interface NewsletterInlineProps {
  locale: string;
  /** 'band': fascia a due colonne in fondo all'indice del blog; default: riquadro nel corpo dell'articolo. */
  variant?: 'inline' | 'band';
}

export default function NewsletterInline({ locale, variant = 'inline' }: NewsletterInlineProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const labels = LABELS[locale] || LABELS.en;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  const band = variant === 'band';
  const form = status === 'success' ? (
    <p className="rd-box__ok" role="status">{labels.success}</p>
  ) : (
    <form onSubmit={handleSubmit} className={band ? 'bl-news__f' : 'rd-box__f'}>
      <div className="bl-news__row">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          autoComplete="email"
          required
        />
        <button type="submit" disabled={status === 'loading'} className="btn btn--terra">
          {status === 'loading' ? '...' : labels.btn}
        </button>
      </div>
      {status === 'error' && <small className="rd-box__err" role="alert">{labels.error}</small>}
    </form>
  );

  if (band) {
    return (
      <div className="bl-news">
        <div className="bl-news__t">
          <h2 className="bl-h2s">{labels.title}</h2>
          <p>{labels.desc}</p>
        </div>
        {form}
      </div>
    );
  }
  return (
    <div className="rd-box rd-box--news">
      <p className="rd-box__t">{labels.title}</p>
      <p className="rd-box__d">{labels.desc}</p>
      {form}
    </div>
  );
}
