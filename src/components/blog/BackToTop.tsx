'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="bl-totop"
          aria-label={document.documentElement.lang?.toLowerCase().startsWith('fr') ? 'Retour en haut' : document.documentElement.lang?.toLowerCase().startsWith('es') ? 'Volver arriba' : document.documentElement.lang?.toLowerCase().startsWith('pt') ? 'Voltar ao topo' : document.documentElement.lang?.toLowerCase().startsWith('da') ? 'Tilbage til toppen' : document.documentElement.lang?.toLowerCase().startsWith('sv') ? 'Tillbaka till toppen' : document.documentElement.lang?.toLowerCase().startsWith('nb') ? 'Tilbake til toppen' : document.documentElement.lang?.toLowerCase().startsWith('el') ? 'Πίσω στην κορυφή' : document.documentElement.lang?.toLowerCase().startsWith('ru') ? 'Наверх' : 'Back to top'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6"/>
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
