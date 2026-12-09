'use client';

import { useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';

interface ArticleContentProps {
  html: string;
  newsletter?: React.ReactNode;
  /**
   * Blocco del lead magnet. Va IN ALTO, dopo i primi due paragrafi, non in coda:
   * su telefono il bottone di download stava a 12.000px, cioe' quattordici
   * schermate sotto, su un articolo il cui unico scopo e' far scaricare quel
   * documento (misurato il 09/08/2026 a 390x844). Quando c'e' questo, il blocco
   * newsletter generico non si mostra: il magnet contiene gia' l'iscrizione.
   */
  leadMagnet?: React.ReactNode;
  /**
   * Invito al sondaggio pubblico, in coda all'articolo. Ha la precedenza sul
   * blocco newsletter generico: raccoglie anche lui l'email, e per la durata
   * della campagna la risposta al sondaggio vale piu' di un'iscrizione.
   */
  survey?: React.ReactNode;
  locale?: string;
}

export const CTA_LABELS: Record<string, { title: string; desc: string; btn: string }> = {
  it: { title: 'Prova GeoTapp gratis per 14 giorni', desc: 'Nessuna carta di credito. Inizia in 2 minuti.', btn: 'Inizia la prova gratuita' },
  en: { title: 'Try GeoTapp free for 14 days', desc: 'No credit card required. Get started in 2 minutes.', btn: 'Start free trial' },
  de: { title: 'GeoTapp 14 Tage kostenlos testen', desc: 'Keine Kreditkarte erforderlich. In 2 Minuten starten.', btn: 'Kostenlos testen' },
  fr: { title: 'Essayez GeoTapp gratuitement 14 jours', desc: 'Sans carte bancaire. Démarrez en 2 minutes.', btn: 'Essai gratuit' },
  nl: { title: 'Probeer GeoTapp 14 dagen gratis', desc: 'Geen creditcard nodig. Begin in 2 minuten.', btn: 'Start de gratis proefperiode' },
  es: { title: 'Prueba GeoTapp gratis 14 días', desc: 'Sin tarjeta de crédito. Empieza en 2 minutos.', btn: 'Prueba gratis' },
  pt: { title: 'Experimente o GeoTapp grátis durante 14 dias', desc: 'Sem cartão de crédito. Comece em 2 minutos.', btn: 'Começar teste gratuito' },
  da: { title: 'Prøv GeoTapp gratis i 14 dage', desc: 'Intet kreditkort. Kom i gang på 2 minutter.', btn: 'Start gratis prøveperiode' },
  sv: { title: 'Prova GeoTapp gratis i 14 dagar', desc: 'Inget kreditkort. Kom igång på 2 minuter.', btn: 'Starta gratis provperiod' },
  nb: { title: 'Prøv GeoTapp gratis i 14 dager', desc: 'Ingen kredittkort. Kom i gang på 2 minutter.', btn: 'Start gratis prøveperiode' },
  el: { title: 'Δοκίμασε το GeoTapp δωρεάν για 14 ημέρες', desc: 'Χωρίς πιστωτική κάρτα. Ξεκίνα σε 2 λεπτά.', btn: 'Ξεκίνα τη δωρεάν δοκιμή' },
  ru: { title: 'Попробуйте GeoTapp бесплатно 14 дней', desc: 'Без банковской карты. Запуск за 2 минуты.', btn: 'Начать бесплатно' },
};

// Riquadro di meta' articolo: nella veste v8 e' il ".rd-aside" del prototipo (carta,
// filo d'inchiostro, un solo pulsante). L'evento di analytics e' quello di prima.
function MidArticleCta({ locale }: { locale: string }) {
  const labels = CTA_LABELS[locale] || CTA_LABELS.en;
  return (
    <aside className="rd-aside">
      <p>{labels.title}</p>
      <small>{labels.desc}</small>
      <Link
        href={`/${locale}/trial/`}
        onClick={() => trackEvent('trial_click', { cta_source: 'blog_article' })}
        className="rd-aside__a"
      >
        {labels.btn}{' '}
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
      </Link>
    </aside>
  );
}

export default function ArticleContent({ html, newsletter, leadMagnet, survey, locale = 'it' }: ArticleContentProps) {
  // Split content roughly in half at a paragraph boundary to insert mid-article CTA
  const [apertura, firstHalf, secondHalf] = useMemo(() => {
    // WP avvolge il contenuto in <article class="zenith-imported-content">...</article>,
    // ma il </article> NON è sempre in fondo: la pipeline appende CTA e paragrafi dopo
    // la chiusura, e un </article> orfano a metà contenuto fa chiudere al browser il
    // motion.article che avvolge tutto (con py-16 e article-content chiusi per
    // implicazione) → il widget newsletter risale a div.w → hydration mismatch #418.
    // Dentro il corpo un tag <article> non ha comunque motivo di esistere: si tolgono TUTTI.
    const clean = html.replace(/<\/?article\b[^>]*>/gi, '');
    const paragraphs = clean.split('</p>');
    if (paragraphs.length < 6) return ['', clean, ''];
    const midIndex = Math.floor(paragraphs.length / 2);
    const first = paragraphs.slice(0, midIndex).join('</p>') + '</p>';
    const second = paragraphs.slice(midIndex).join('</p>');
    // Con un lead magnet il corpo si apre con i primi due paragrafi: chi arriva
    // legge la scena, poi trova subito il documento. Senza, resta tutto com'era.
    if (!leadMagnet) return ['', first, second];
    const testa = paragraphs.slice(0, 2).join('</p>') + '</p>';
    const resto = paragraphs.slice(2, midIndex).join('</p>') + '</p>';
    return [testa, resto, second];
  }, [html, leadMagnet]);

  // Tracciamento download lead magnet via DELEGAZIONE: cattura il click su QUALSIASI
  // link a un PDF / cartella /downloads/ dentro l'articolo, sia quello grezzo nel
  // corpo WordPress sia quello del widget LeadMagnetInline (renderizzato qui come
  // `newsletter`) sia futuri. È l'unica fonte dell'evento `lead_magnet_download`
  // (il widget NON spara più l'onClick proprio, così non si conta due volte). Prima
  // del 2026-06-17 la conversione del contenuto più cliccato era invisibile: il link
  // più usato era quello grezzo WP, senza alcun evento.
  const articleRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = articleRef.current;
    if (!root) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (/\.pdf(\?|#|$)/i.test(href) || href.includes('/downloads/')) {
        trackEvent('lead_magnet_download', { locale, href });
        trackEvent('resource_download', { risorsa: 'lead-magnet', locale, href });
      }
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [locale]);

  return (
    <article ref={articleRef} className="rd-txt body" data-art>
      {apertura && (
        <div
          key="article-open"
          className="article-content"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: apertura }}
        />
      )}
      {leadMagnet}
      <div
        key="article-first"
        className="article-content"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: firstHalf }}
      />
      {secondHalf && <MidArticleCta key="article-cta" locale={locale} />}
      {secondHalf && (
        <div
          key="article-second"
          className="article-content"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: secondHalf }}
        />
      )}
      {survey}
      {!leadMagnet && !survey && newsletter}
    </article>
  );
}
