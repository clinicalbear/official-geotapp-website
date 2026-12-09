'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import NewsletterForm from './NewsletterForm';
import s from './modali/modali.module.css';
import { ePaginaDiCompito } from '@/lib/pagine-di-compito';

const STORAGE_KEY = 'gtapp_nl_modal_seen';

const HEADLINES: Record<string, string> = {
  it: 'Rimani nel loop sul futuro del lavoro',
  en: 'Stay ahead in field operations',
  de: 'Bleiben Sie auf dem neuesten Stand',
  fr: "Restez informé de l’avenir du travail",
  es: 'Mantente al día sobre el futuro del trabajo',
  pt: 'Fique a par do futuro do trabalho',
  nl: 'Blijf op de hoogte van de toekomst van het werk',
  ru: 'Будьте в курсе новостей отрасли',
  da: 'Følg med i fremtidens arbejdsliv',
  sv: 'Håll dig uppdaterad om framtidens arbetsliv',
  nb: 'Følg med på fremtidens arbeidsliv',
  el: 'Μείνε ενημερωμένος για το μέλλον της εργασίας',
};

export default function NewsletterModal({ locale }: { locale: string }) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // gtapp_modal_seen = flag condiviso: se la campagna sondaggio ha già mostrato
    // il suo modale in questa visita, la newsletter cede la precedenza (mai due insieme).
    if (localStorage.getItem(STORAGE_KEY) || localStorage.getItem('gtapp_modal_seen')) return;
    // Stessa regola del sondaggio: mai un modale sopra chi sta compilando.
    if (ePaginaDiCompito(location.pathname)) return;

    function handleScroll() {
      if (ePaginaDiCompito(location.pathname)) return;
      const scrollRatio =
        (window.scrollY + window.innerHeight) /
        document.documentElement.scrollHeight;
      if (scrollRatio >= 0.5) {
        if (localStorage.getItem('gtapp_modal_seen')) {
          window.removeEventListener('scroll', handleScroll);
          return;
        }
        localStorage.setItem('gtapp_modal_seen', '1');
        setVisible(true);
        window.removeEventListener('scroll', handleScroll);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible]);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
  }

  function handleSuccess() {
    localStorage.setItem(STORAGE_KEY, '1');
    timerRef.current = setTimeout(() => setVisible(false), 1500);
  }

  if (!visible) return null;

  const headline = HEADLINES[locale] ?? HEADLINES.en;

  return (
    <>
      {/* Backdrop */}
      <div onClick={dismiss} className={s.nlBack} />

      {/* Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nl-modal-title"
        className={`${s.panel} ${s.nlCard}`}
      >
        <div className={s.nlTop}>
          <span className={s.logoPill}>
            <Image src="/LogoGeoTapp.webp" alt="GeoTapp" width={140} height={48} />
          </span>
          <button
            onClick={dismiss}
            aria-label={locale === 'nl' ? 'Sluiten' : locale === 'fr' ? 'Fermer' : locale === 'es' ? 'Cerrar' : locale === 'pt' ? 'Fechar' : locale === 'da' ? 'Luk' : locale === 'sv' ? 'Stäng' : locale === 'nb' ? 'Lukk' : locale === 'el' ? 'Κλείσιμο' : locale === 'ru' ? 'Закрыть' : 'Close'}
            className={s.close}
          >
            ×
          </button>
        </div>
        <div className={s.nlBody}>
          <h2 id="nl-modal-title" className={s.title}>
            {headline}
          </h2>
          <NewsletterForm locale={locale} variant="compact" onSuccess={handleSuccess} />
        </div>
      </div>
    </>
  );
}
