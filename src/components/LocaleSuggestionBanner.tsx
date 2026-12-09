'use client';

/**
 * Suggerisce la versione italiana a chi arriva su una pagina EN (generica o
 * regionale: en-us, en-gb, en-au, en-ie, en-ca) con il browser in italiano.
 * Copre il caso che il redirect geo del middleware non tocca di proposito:
 * un URL /en/ (o /en-us/, /en-gb/...) esplicito non viene mai rediretto
 * altrove, per non rompere hreflang/SEO. Qui la scelta resta dell'utente:
 * nessun redirect automatico, solo un suggerimento dismissibile.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import s from './modali/modali.module.css';

const SESSION_KEY = 'gtapp_locale_banner_dismissed';

export default function LocaleSuggestionBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      /* private mode, ignore */
    }
    const lang = navigator.language ?? '';
    if (lang.toLowerCase().startsWith('it')) {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* private mode, ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className={s.strip}>
      <span>Stai cercando GeoTapp in italiano?</span>
      <Link
        href="/it/"
        onClick={dismiss}
        className={s.stripLink}
      >
        Vai alla versione italiana →
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Chiudi"
        className={s.stripX}
      >
        ×
      </button>
    </div>
  );
}
